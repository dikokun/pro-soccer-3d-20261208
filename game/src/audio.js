/* Tiny WebAudio synth: whistle, kick thump, crowd swell. No audio files,
   everything is oscillators + filtered noise made on the spot. */
'use strict';

const AUDIO = { ctx: null, muted: false };

function audioUnlock() {
  if (!AUDIO.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) AUDIO.ctx = new AC();
  }
  if (AUDIO.ctx && AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume();
}

function tone(freq, t0, dur, type, gain) {
  if (!AUDIO.ctx || AUDIO.muted) return;
  const c = AUDIO.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur);
}

function noiseBurst(t0, dur, gain, freq) {
  if (!AUDIO.ctx || AUDIO.muted) return;
  const c = AUDIO.ctx;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(c.currentTime + t0);
}

function whistle(times) {
  for (let i = 0; i < times; i++) {
    tone(2350, i * .28, .22, 'square', .05);
    noiseBurst(i * .28, .2, .05, 2400);
  }
}
function kickSound() { tone(120, 0, .09, 'sine', .25); noiseBurst(0, .05, .1, 900); }
function crowdSwell() {
  noiseBurst(0, 1.6, .22, 700);
  noiseBurst(.15, 1.4, .16, 1100);
  tone(392, .1, .5, 'triangle', .05); tone(523, .22, .5, 'triangle', .05);
}
