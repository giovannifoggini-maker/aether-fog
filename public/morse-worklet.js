class MorseToneDetector extends AudioWorkletProcessor {
  constructor() {
    super();
    this.size = 512;
    this.buffer = new Float32Array(this.size);
    this.cursor = 0;
    this.frames = 0;
    this.active = false;
    this.frequency = 650;
    this.sensitivity = 50;
    this.windowCounter = 0;
    this.lastLevel = 0;
    this.lastRatio = 0;
    this.bins = [];
    this.rebuildBins();
    this.port.onmessage = event => {
      const data = event.data || {};
      if (data.type === 'config') {
        const nextFrequency = Number.isFinite(data.frequency)
          ? Math.max(250, Math.min(1800, data.frequency)) : this.frequency;
        if (nextFrequency !== this.frequency) {
          this.frequency = nextFrequency;
          this.rebuildBins();
        }
        if (Number.isFinite(data.sensitivity)) this.sensitivity = Math.max(0, Math.min(100, data.sensitivity));
      }
    };
  }
  rebuildBins() {
    const tolerance = Math.min(sampleRate * 0.08, Math.max(24, this.frequency * 0.06));
    this.bins = [this.frequency - tolerance, this.frequency, this.frequency + tolerance]
      .filter(f => f >= 250 && f < sampleRate / 2)
      .map(f => ({ frequency: f, coefficient: 2 * Math.cos(2 * Math.PI * f / sampleRate) }));
  }
  amplitudeAt(coeff) {
    const n = this.size;
    let q0 = 0, q1 = 0, q2 = 0;
    for (let i = 0; i < n; i++) {
      q0 = this.buffer[i] + coeff * q1 - q2;
      q2 = q1;
      q1 = q0;
    }
    return 2 * Math.sqrt(Math.max(0, q1 * q1 + q2 * q2 - coeff * q1 * q2)) / n;
  }
  analyze() {
    const n = this.size;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += this.buffer[i] * this.buffer[i];
    const rms = Math.sqrt(sum / n);
    let amp = 0;
    for (let i = 0; i < this.bins.length; i++) {
      amp = Math.max(amp, this.amplitudeAt(this.bins[i].coefficient));
    }
    const ratio = amp / (rms + 0.000001);
    const threshold = Math.max(0.09, 0.74 - this.sensitivity * 0.0065);
    // Hysteresis keeps the signal edge from flickering at the threshold.
    const next = this.active
      ? (rms > 0.00010 && amp > 0.00010 && ratio > threshold * 0.64)
      : (rms > 0.00016 && amp > 0.00016 && ratio > threshold);
    const t = this.frames / sampleRate;
    if (next !== this.active) {
      this.active = next;
      this.port.postMessage({ type: 'edge', active: next, t, level: Math.min(1, amp), ratio });
    }
    // Smooth only the meter readout. Decoding edges remain low-latency.
    const factor = amp > this.lastLevel ? 0.58 : 0.22;
    this.lastLevel += (amp - this.lastLevel) * factor;
    this.lastRatio += (ratio - this.lastRatio) * (ratio > this.lastRatio ? 0.58 : 0.22);
    this.windowCounter++;
    if (this.windowCounter % 8 === 0) {
      this.port.postMessage({ type: 'level', active: this.active, level: Math.min(1, this.lastLevel), ratio: this.lastRatio, rms });
    }
  }
  process(inputs, outputs) {
    const input = inputs[0];
    const output = outputs[0];
    if (output && output[0]) output[0].fill(0);
    if (!input || !input.length || !input[0] || !input[0].length) return true;
    const samples = input[0];
    for (let i = 0; i < samples.length; i++) {
      this.buffer[this.cursor++] = samples[i];
      this.frames++;
      if (this.cursor === this.size) {
        this.analyze();
        this.cursor = 0;
      }
    }
    return true;
  }
}
registerProcessor('morse-tone-detector', MorseToneDetector);
