// Tiny synthesized sound effects: no audio files, everything is a
// WebAudio oscillator with a short envelope. Created lazily on the
// first user gesture so browsers never block it.

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type = "sine", volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

export function playFound(combo = 1) {
  const base = 660 + Math.min(combo - 1, 6) * 60;
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.15);
}

export function playWrong() {
  tone(180, 0, 0.24, "triangle", 0.14);
  tone(140, 0.05, 0.26, "triangle", 0.1);
}

export function playHint() {
  tone(990, 0, 0.16, "sine", 0.1);
  tone(1320, 0.1, 0.22, "sine", 0.09);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.13, 0.42, "sine", 0.16));
}

export function playLose() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.17, 0.4, "triangle", 0.13));
}
