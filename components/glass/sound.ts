/**
 * Arcade blips synthesised with the Web Audio API: no audio files, nothing
 * fetched. The context is created on the first sound, which always follows
 * a click or a key press, so browsers allow it.
 */

let ctx: AudioContext | null = null;
let muted = false;

try {
  muted = typeof localStorage !== "undefined" && localStorage.getItem("muted") === "1";
} catch {}

export const isMuted = () => muted;

export function setMuted(next: boolean) {
  muted = next;
  try {
    localStorage.setItem("muted", next ? "1" : "0");
  } catch {}
}

function audio() {
  if (muted || typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** One square-wave note with a quick decay. `slide` bends the pitch to that frequency. */
export function tone(freq: number, dur = 0.08, type: OscillatorType = "square", gain = 0.035, delay = 0, slide?: number) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const amp = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  click: () => tone(660, 0.05),
  on: () => [523, 659, 784].forEach((f, i) => tone(f, 0.07, "square", 0.03, i * 0.06)),
  off: () => [784, 523].forEach((f, i) => tone(f, 0.07, "square", 0.03, i * 0.06)),
  achievement: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.1, "square", 0.035, i * 0.08)),
  throw: () => tone(900, 0.12, "triangle", 0.03, 0, 300),
  slash: () => tone(1400, 0.09, "sawtooth", 0.02, 0, 500),
  hit: () => tone(220, 0.12, "square", 0.04, 0, 70),
  unlock: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.09, "triangle", 0.04, i * 0.07)),
  hurt: () => tone(160, 0.25, "sawtooth", 0.04, 0, 60),
  over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.18, "square", 0.035, i * 0.15)),
};
