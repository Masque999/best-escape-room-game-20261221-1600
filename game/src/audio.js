// Small WebAudio foley for The Night Archivist: paper, wood, brass, a safe's
// beep and a door's creak. Everything is synthesised; no audio files.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain, lowpass) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  paper() { noise(0.16, 0.12, 3200); },
  wood() { tone(140, 0.12, "triangle", 0.18, 90); noise(0.06, 0.06, 700); },
  book() { noise(0.1, 0.1, 1400); tone(220, 0.08, "sine", 0.05); },
  clink() { tone(2093, 0.22, "sine", 0.08); tone(3136, 0.16, "sine", 0.05); },
  unlock() { tone(660, 0.1, "square", 0.04); setTimeout(() => tone(990, 0.16, "square", 0.04), 90); },
  beep() { tone(1175, 0.07, "sine", 0.07); },
  denied() { tone(196, 0.22, "sawtooth", 0.05, 147); },
  thunk() { tone(82, 0.2, "sine", 0.22, 55); noise(0.08, 0.08, 400); },
  creak() { tone(90, 0.9, "sawtooth", 0.035, 210); noise(0.7, 0.03, 500); },
  chime() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.5, "sine", 0.07), i * 130)); },
};
