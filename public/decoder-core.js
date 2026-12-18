(function (root) {
  'use strict';

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  // Goertzel amplitude estimate. The coefficient is independent of the input
  // block, so reusable analyzers calculate it once instead of calling cos() for
  // every 1024-sample block in a long recording.
  function goertzelWithCoefficient(samples, coeff) {
    const n = samples.length;
    if (!n) return 0;
    let q0 = 0, q1 = 0, q2 = 0;
    for (let i = 0; i < n; i++) {
      q0 = (samples[i] || 0) + coeff * q1 - q2;
      q2 = q1;
      q1 = q0;
    }
    const power = Math.max(0, q1 * q1 + q2 * q2 - coeff * q1 * q2);
    return 2 * Math.sqrt(power) / n;
  }

  function goertzelAmplitude(samples, frequency, sampleRate) {
    const f = clamp(Number(frequency) || 1, 1, sampleRate / 2 - 1);
    return goertzelWithCoefficient(samples, 2 * Math.cos(2 * Math.PI * f / sampleRate));
  }

  function createToneAnalyzer(frequency, sampleRate, options) {
    const target = clamp(Number(frequency) || 650, 250, sampleRate / 2 - 1);
    const scan = !options || options.scan !== false;
    const tolerance = Math.min(sampleRate * 0.08, Math.max(24, target * 0.06));
    const frequencies = scan ? [target - tolerance, target, target + tolerance] : [target];
    const bins = frequencies
      .filter(f => f >= 250 && f < sampleRate / 2)
      .map(f => ({ frequency: f, coefficient: 2 * Math.cos(2 * Math.PI * f / sampleRate) }));
    // Reusable function: no per-block candidate arrays and no repeated trig.
    return function analyzeTone(samples) {
      const n = samples.length;
      if (!n || !Number.isFinite(sampleRate) || sampleRate <= 0) {
        return { ratio: 0, level: 0, rms: 0, detectedFrequency: target };
      }
      let sum = 0;
      for (let i = 0; i < n; i++) { const x = samples[i] || 0; sum += x * x; }
      const rms = Math.sqrt(sum / n);
      let bestAmp = 0, detectedFrequency = target;
      for (let i = 0; i < bins.length; i++) {
        const bin = bins[i];
        const amp = goertzelWithCoefficient(samples, bin.coefficient);
        if (amp > bestAmp) { bestAmp = amp; detectedFrequency = bin.frequency; }
      }
      return { ratio: bestAmp / (rms + 0.000001), level: Math.min(1, bestAmp), rms, detectedFrequency };
    };
  }

  // Search a small band around the requested tone. This makes the receiver
  // less brittle when a radio/line input is a little off-frequency.
  function toneMetrics(samples, frequency, sampleRate, options) {
    const n = samples.length;
    if (!n || !Number.isFinite(sampleRate) || sampleRate <= 0) return { ratio: 0, level: 0, rms: 0, detectedFrequency: Number(frequency) || 0 };
    const target = clamp(Number(frequency) || 650, 250, sampleRate / 2 - 1);
    let sum = 0;
    for (let i = 0; i < n; i++) { const x = samples[i] || 0; sum += x * x; }
    const rms = Math.sqrt(sum / n);
    const scan = !options || options.scan !== false;
    let bestAmp = 0, detectedFrequency = target;
    if (scan) {
      const tolerance = Math.min(sampleRate * 0.08, Math.max(24, target * 0.06));
      const candidates = [target - tolerance, target, target + tolerance];
      for (const f of candidates) {
        if (f < 250 || f >= sampleRate / 2) continue;
        const amp = goertzelAmplitude(samples, f, sampleRate);
        if (amp > bestAmp) { bestAmp = amp; detectedFrequency = f; }
      }
    } else {
      bestAmp = goertzelAmplitude(samples, target, sampleRate);
    }
    return { ratio: bestAmp / (rms + 0.000001), level: Math.min(1, bestAmp), rms, detectedFrequency };
  }

  function thresholdForSensitivity(value) {
    const sensitivity = clamp(Number(value) || 50, 0, 100);
    return Math.max(0.075, 0.74 - sensitivity * 0.0065);
  }

  // Shared decision thresholds for both file decoding and the live receiver.
  // Low absolute floors help quiet line-outs; ratio + hysteresis reject much
  // of the broadband background noise.
  function isTone(metrics, sensitivity, active) {
    if (!metrics) return false;
    const threshold = thresholdForSensitivity(sensitivity);
    const rmsFloor = active ? 0.00010 : 0.00016;
    const ampFloor = active ? 0.00010 : 0.00016;
    return active
      ? metrics.rms > rmsFloor && metrics.level > ampFloor && metrics.ratio > threshold * 0.64
      : metrics.rms > rmsFloor && metrics.level > ampFloor && metrics.ratio > threshold;
  }

  // Converts chronological pulse edges to grouped International Morse symbols.
  // Pulse timing is calibrated gently toward the chosen WPM, which helps if the
  // sender's actual speed differs a little from the UI setting.
  function eventsToMorse(events, wpm) {
    if (!Array.isArray(events) || !events.length) return '';
    const expectedUnit = 1.2 / clamp(Number(wpm) || 12, 5, 40);
    // Live edges already arrive in order. Avoid a full sort on every update;
    // sanitize/sort only if a caller supplies malformed or out-of-order events.
    let sorted = events;
    let previousTime = -Infinity, needsNormalization = false;
    for (const edge of events) {
      const time = edge && Number(edge.t);
      if (!edge || !Number.isFinite(time) || typeof edge.active !== 'boolean' || time < previousTime) {
        needsNormalization = true;
        break;
      }
      previousTime = time;
    }
    if (needsNormalization) {
      sorted = events
        .filter(e => e && Number.isFinite(Number(e.t)) && typeof e.active === 'boolean')
        .map(e => ({ active: e.active, t: Number(e.t) }))
        .sort((a, b) => a.t - b.t);
    }
    if (!sorted.length) return '';

    const pulses = [];
    let isOn = false, rise = null;
    for (const edge of sorted) {
      if (edge.active === isOn) continue;
      isOn = edge.active;
      if (isOn) rise = edge.t;
      else if (rise !== null && edge.t > rise) {
        const duration = edge.t - rise;
        if (duration >= expectedUnit * 0.25 && duration <= expectedUnit * 5.5) pulses.push({ start: rise, end: edge.t, duration });
        rise = null;
      }
    }

    // Estimate the dot duration from short pulses (or from dash/3 if only
    // long pulses exist), then limit drift so a bad/noisy pulse cannot dominate.
    const shortDurations = pulses.map(p => p.duration).filter(d => d >= expectedUnit * 0.28 && d <= expectedUnit * 1.8).sort((a, b) => a - b);
    let unit = expectedUnit;
    if (shortDurations.length) {
      const mid = Math.floor(shortDurations.length / 2);
      const median = shortDurations.length % 2 ? shortDurations[mid] : (shortDurations[mid - 1] + shortDurations[mid]) / 2;
      unit = clamp(median, expectedUnit * 0.65, expectedUnit * 1.5);
    } else {
      const possibleDots = pulses.map(p => p.duration / 3).filter(d => d >= expectedUnit * 0.65 && d <= expectedUnit * 1.5);
      if (possibleDots.length) unit = possibleDots.reduce((a, b) => a + b, 0) / possibleDots.length;
    }

    const out = [];
    let current = '';
    let previousEnd = null;
    for (const pulse of pulses) {
      if (previousEnd !== null) {
        const gap = pulse.start - previousEnd;
        if (gap >= unit * 4.3) {
          if (current) out.push(current);
          current = '';
          if (out.length && out[out.length - 1] !== '/') out.push('/');
        } else if (gap >= unit * 1.75) {
          if (current) out.push(current);
          current = '';
        }
      }
      current += pulse.duration >= unit * 2.05 ? '-' : '.';
      previousEnd = pulse.end;
    }
    if (current) out.push(current);
    while (out[0] === '/') out.shift();
    while (out[out.length - 1] === '/') out.pop();
    return out.join(' ').replace(/\s*\/\s*/g, ' / ');
  }

  function decodeMorse(code, morseMap) {
    const reverse = Object.create(null);
    Object.keys(morseMap || {}).forEach(k => { reverse[String(morseMap[k]).trim()] = k; });
    return String(code || '').trim().split(/\s*\/\s*/).map(word =>
      word.trim().split(/\s+/).filter(Boolean).map(symbols => reverse[symbols] || '�').join('')
    ).join(' ');
  }

  root.FogSignalDecoder = { toneMetrics, createToneAnalyzer, thresholdForSensitivity, isTone, eventsToMorse, decodeMorse };
})(window);
