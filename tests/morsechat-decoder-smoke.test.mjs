import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const core = await readFile(new URL('../public/decoder-core.js', import.meta.url), 'utf8');
const sandbox = { window: {}, Math, Number, Object, String, Float32Array };
vm.runInNewContext(core, sandbox, { filename: 'decoder-core.js' });
const D = sandbox.window.FogSignalDecoder;
assert.ok(D, 'decoder API is exposed');

function morseEvents(text, wpm=12) {
  const map = { S:'...', O:'---' };
  const unit = 1.2 / wpm;
  let t = 0; const events = [];
  const words = text.split(' ');
  for (let wi=0; wi<words.length; wi++) {
    const letters = words[wi].split('');
    for (let li=0; li<letters.length; li++) {
      const pattern = map[letters[li]];
      for (let si=0; si<pattern.length; si++) {
        const dur = pattern[si] === '.' ? unit : 3*unit;
        events.push({active:true,t}); t += dur;
        events.push({active:false,t});
        if (si < pattern.length-1) t += unit;
      }
      if (li < letters.length-1) t += 3*unit;
    }
    if (wi < words.length-1) t += 7*unit;
  }
  return events;
}
assert.equal(D.eventsToMorse(morseEvents('SOS'), 12), '... --- ...');
assert.equal(D.eventsToMorse(morseEvents('SOS SOS'), 12), '... --- ... / ... --- ...');
assert.equal(D.eventsToMorse([...morseEvents('SOS')].reverse(), 12), '... --- ...', 'out-of-order input events are normalized');
const n=1024,sr=48000,f=650;
const tone=Float32Array.from({length:n},(_,i)=>0.6*Math.sin(2*Math.PI*f*i/sr));
const toneResult=D.toneMetrics(tone,f,sr);
assert.ok(toneResult.level > 0.4, 'tone level detected');
assert.ok(toneResult.ratio > 0.9, 'target-tone dominance measured');
assert.ok(Math.abs(toneResult.detectedFrequency - f) < 1, 'detected tone is close to target');
const reusableAnalyzer=D.createToneAnalyzer(f,sr);
const reusableResult=reusableAnalyzer(tone);
assert.ok(Math.abs(reusableResult.level-toneResult.level)<1e-6, 'reusable analyzer matches standalone tone metrics');
assert.ok(Math.abs(reusableResult.ratio-toneResult.ratio)<1e-6, 'reusable analyzer matches standalone tone ratio');
const detuned = Float32Array.from({length:512},(_,i)=>0.4*Math.sin(2*Math.PI*690*i/48000));
const detunedResult = D.toneMetrics(detuned,650,48000);
assert.ok(detunedResult.ratio > 0.9, 'a slightly detuned tone remains detectable');
assert.ok(D.isTone(detunedResult,55,false), 'detuned Morse tone passes detection gate');
const quietTone = Float32Array.from({length:512},(_,i)=>0.0004*Math.sin(2*Math.PI*650*i/48000));
assert.ok(D.isTone(D.toneMetrics(quietTone,650,48000),55,false), 'quiet line-level Morse tone remains detectable');
const silence=D.toneMetrics(new Float32Array(n),f,sr);
assert.equal(silence.level, 0, 'silence is quiet');
assert.equal(silence.ratio, 0, 'silence has no target tone');
assert.equal(D.decodeMorse('... --- ...', {S:'...', O:'---'}), 'SOS');

function timedMorseEvents(text, actualWpm) {
  const map={S:'...',O:'---'};const unit=1.2/actualWpm;let t=0;const events=[];
  for(let wi=0;wi<text.split(' ').length;wi++){
    const word=text.split(' ')[wi];
    for(let li=0;li<word.length;li++){
      const pattern=map[word[li]];
      for(let si=0;si<pattern.length;si++){
        events.push({active:true,t});t+=(pattern[si]==='.'?unit:3*unit);events.push({active:false,t});
        if(si<pattern.length-1)t+=unit;
      }
      if(li<word.length-1)t+=3*unit;
    }
    if(wi<text.split(' ').length-1)t+=7*unit;
  }
  return events;
}
assert.equal(D.eventsToMorse(timedMorseEvents('SOS SOS',16),12),'... --- ... / ... --- ...','timing calibration tolerates a moderately different sender speed');

// End-to-end synthetic audio test through the same block detector used for file decoding.
const sampleRate2=48000, dotUnit=0.1, toneFreq=650, samples=[];
function segment(on, duration) {
  const count=Math.round(sampleRate2*duration);
  const base=samples.length;
  for(let i=0;i<count;i++) samples.push(on ? 0.48*Math.sin(2*Math.PI*toneFreq*(base+i)/sampleRate2) : 0);
}
const words=['SOS'];
for(let wi=0;wi<words.length;wi++) {
  const letters=words[wi].split('');
  for(let li=0;li<letters.length;li++) {
    const code=letters[li]==='S'?'...':'---';
    for(let si=0;si<code.length;si++) {
      segment(true, code[si]==='.'?dotUnit:3*dotUnit);
      if(si<code.length-1) segment(false,dotUnit);
    }
    if(li<letters.length-1) segment(false,3*dotUnit);
  }
}
const pcm=Float32Array.from(samples), block=1024;
let state=false; const events=[];
for(let off=0;off<pcm.length;off+=block) {
  const b=new Float32Array(block); b.set(pcm.subarray(off,Math.min(off+block,pcm.length)));
  const m=D.toneMetrics(b,toneFreq,sampleRate2);
  const next=D.isTone(m,55,state);
  const t=(off+Math.min(block,pcm.length-off)/2)/sampleRate2;
  if(next!==state){events.push({active:next,t});state=next;}
}
if(state)events.push({active:false,t:pcm.length/sampleRate2});
assert.equal(D.eventsToMorse(events,12), '... --- ...', 'synthesized 650Hz SOS audio decodes');

function synthAndDetect(wpm, blockSize=512) {
  const rate=48000, dot=1.2/wpm, toneHz=650, source=[];
  function add(on,duration){const count=Math.round(rate*duration),base=source.length;for(let i=0;i<count;i++)source.push(on?0.48*Math.sin(2*Math.PI*toneHz*(base+i)/rate):0)}
  const chars=['...','---','...'];
  chars.forEach((pattern,ci)=>{[...pattern].forEach((symbol,si)=>{add(true,symbol==='.'?dot:3*dot);if(si<pattern.length-1)add(false,dot)});if(ci<chars.length-1)add(false,3*dot)});
  const pcm=Float32Array.from(source);let on=false;const edges=[];
  for(let off=0;off<pcm.length;off+=blockSize){const frame=new Float32Array(blockSize);frame.set(pcm.subarray(off,Math.min(off+blockSize,pcm.length)));const m=D.toneMetrics(frame,toneHz,rate);const next=D.isTone(m,55,on);const time=(off+Math.min(blockSize,pcm.length-off)/2)/rate;if(next!==on){edges.push({active:next,t:time});on=next}}
  if(on)edges.push({active:false,t:pcm.length/rate});
  return D.eventsToMorse(edges,wpm);
}
for (const wpm of [5,12,25,35,40]) {
  assert.equal(synthAndDetect(wpm), '... --- ...', `synthetic audio decodes at ${wpm} WPM`);
}
console.log('FogSignal decoder smoke tests passed');
