let audioCtx = null;

function getContext() {
  if (!audioCtx && typeof window !== "undefined") {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine", gainValue = 0.08) {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playScan() {
  playTone(520, 0.14, "triangle", 0.06);
}

export function playCollect() {
  playTone(660, 0.12, "sine", 0.09);
  setTimeout(() => playTone(880, 0.16, "sine", 0.08), 70);
}

export function playPortal() {
  playTone(440, 0.15, "sine", 0.08);
  setTimeout(() => playTone(660, 0.18, "sine", 0.08), 90);
  setTimeout(() => playTone(990, 0.25, "sine", 0.08), 180);
}

export function playDamage() {
  playTone(180, 0.16, "sawtooth", 0.08);
}

export function playGameOver() {
  playTone(220, 0.18, "sawtooth", 0.08);
  setTimeout(() => playTone(150, 0.28, "sawtooth", 0.08), 140);
}
