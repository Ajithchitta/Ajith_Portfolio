// Little synthesized robot sounds (no audio files). Silent unless the visitor turns sound on.
import { pipState } from './bus.js';

let ctx = null;
function audio() {
  if (!pipState.sound) return null;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freqs, { dur = 0.12, type = 'square', vol = 0.05, gap = 0.07 } = {}) {
  const a = audio(); if (!a) return;
  freqs.forEach((f, i) => {
    const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + i * gap;
    o.type = type; o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  });
}

export const sfx = {
  chirp: () => tone([660 + Math.random() * 200, 880 + Math.random() * 200, 740], { type: 'square', vol: 0.03, dur: 0.08, gap: 0.06 }),
  step: () => tone([180 + Math.random() * 30], { type: 'triangle', vol: 0.025, dur: 0.05 }),
  pop: () => tone([420, 260], { type: 'sine', vol: 0.08, dur: 0.1, gap: 0.04 }),
  win: () => tone([523, 659, 784, 1046], { type: 'square', vol: 0.035, dur: 0.12, gap: 0.09 }),
  miss: () => tone([300, 220], { type: 'sawtooth', vol: 0.03, dur: 0.16, gap: 0.1 }),
  sparkle: () => tone([1320, 1760, 2093], { type: 'sine', vol: 0.04, dur: 0.1, gap: 0.05 }),
};

// Pal's voice (browser speech, only when the visitor turns voice on)
export function speak(text) {
  if (!pipState.voice || !('speechSynthesis' in window)) return;
  const clean = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✷✨]/gu, '').replace(/\*/g, '').trim();
  if (!clean) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.pitch = 1.7; u.rate = 1.08; u.volume = 0.9;
  const v = speechSynthesis.getVoices().find((x) => /en[-_](US|GB)/i.test(x.lang));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
