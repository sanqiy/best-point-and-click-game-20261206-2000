// audio.js — every sound is synthesised with WebAudio: no audio files.
// A soft sea-wash loop, clicks, chimes, the crank's clunk and the win chord.
export function createAudio() {
  return {
    ctx: null,
    muted: false,
    seaGain: null,
    seaStarted: false,
  };
}

function ensureCtx(audio) {
  if (audio.ctx) return audio.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audio.ctx = new AC();
  return audio.ctx;
}

/** Start the quiet sea wash. Called on the first user gesture. */
export function unlockAudio(audio) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.seaStarted) return;
  audio.seaStarted = true;
  // Filtered noise, slowly breathing — the sea outside the cottage.
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = audio.muted ? 0 : 0.045;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  lfo.start();
  audio.seaGain = gain;
}

function tone(audio, freq, dur, type, vol, when = 0, slideTo = null) {
  if (audio.muted) return;
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick(audio) {
  tone(audio, 660, 0.07, 'triangle', 0.12);
}
export function playPickup(audio) {
  tone(audio, 523, 0.12, 'sine', 0.16);
  tone(audio, 784, 0.18, 'sine', 0.16, 0.08);
}
export function playCombine(audio) {
  tone(audio, 392, 0.12, 'triangle', 0.14);
  tone(audio, 523, 0.12, 'triangle', 0.14, 0.09);
  tone(audio, 659, 0.22, 'triangle', 0.16, 0.18);
}
export function playUnlock(audio) {
  tone(audio, 220, 0.1, 'square', 0.08);
  tone(audio, 330, 0.16, 'square', 0.08, 0.1);
  tone(audio, 440, 0.24, 'square', 0.08, 0.2);
}
export function playCrank(audio, good) {
  if (good) {
    tone(audio, 180, 0.1, 'square', 0.1, 0, 260);
    tone(audio, 520, 0.14, 'sine', 0.12, 0.1);
  } else {
    tone(audio, 160, 0.18, 'sawtooth', 0.07, 0, 90);
  }
}
export function playTalk(audio) {
  tone(audio, 440, 0.06, 'sine', 0.07);
  tone(audio, 554, 0.06, 'sine', 0.06, 0.07);
}
export function playStep(audio) {
  tone(audio, 140, 0.05, 'triangle', 0.05);
}
export function playWin(audio) {
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((n, i) => tone(audio, n, 0.5, 'sine', 0.14, i * 0.14));
  tone(audio, 262, 1.2, 'triangle', 0.08, 0.1);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.seaGain) audio.seaGain.gain.value = audio.muted ? 0 : 0.045;
  return audio.muted;
}
