// Tiny generated sound: stone rumble, collision clack, sweep swish, end bell. No audio files.
let ctx = null;
function audioContext() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, seconds, type, gainValue, slideTo) {
  const ac = audioContext(); if (!ac) return;
  const osc = ac.createOscillator(), gain = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + seconds);
  gain.gain.setValueAtTime(gainValue, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination); osc.start(); osc.stop(ac.currentTime + seconds);
}
export function playLaunchSound() { tone(120, 0.5, 'triangle', 0.12, 55); }
export function playCollisionClack(strength) { tone(900 + strength * 500, 0.09, 'square', 0.08); tone(2100, 0.05, 'sine', 0.05); }
export function playSweepSwish() { tone(520, 0.16, 'sawtooth', 0.025, 900); }
export function playEndBell() { tone(880, 0.7, 'sine', 0.12); setTimeout(() => tone(1174, 0.8, 'sine', 0.1), 160); }
export function playVictoryFanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.55, 'triangle', 0.12), i * 150)); }
