// Tiny WebAudio synth: no audio files, everything is oscillator notes.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sfx = {
  found(streak) {
    const base = 523 * Math.pow(1.059, Math.min(streak, 8));
    tone(base, 0, 0.16, "sine", 0.14);
    tone(base * 1.5, 0.07, 0.2, "sine", 0.12);
    tone(base * 2, 0.14, 0.26, "triangle", 0.1);
  },
  wrong() { tone(160, 0, 0.22, "sawtooth", 0.06); tone(120, 0.08, 0.26, "sawtooth", 0.05); },
  hint() { tone(880, 0, 0.14, "triangle", 0.1); tone(1174, 0.1, 0.2, "triangle", 0.09); },
  levelClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, "triangle", 0.13)); },
  meow() {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(620, ac.currentTime);
    osc.frequency.linearRampToValueAtTime(880, ac.currentTime + 0.12);
    osc.frequency.linearRampToValueAtTime(520, ac.currentTime + 0.3);
    g.gain.setValueAtTime(0.09, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.34);
    osc.connect(g).connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + 0.38);
  },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
