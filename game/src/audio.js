// WebAudio sound: engine hum, countdown beeps, lap chime, crash thud.
// Everything is oscillator-based and only starts after a user interaction.
export function createAudio(settings) {
  let ctx = null;
  let engineOsc = null;
  let engineGain = null;
  let muted = !settings.sound;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
      engineOsc.start();
      return true;
    } catch {
      return false;
    }
  }

  function beep(freq, dur = 0.16, type = 'square', gain = 0.08, when = 0) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    ensure,
    get muted() { return muted; },
    setMuted(v) {
      muted = v;
      if (engineGain) engineGain.gain.value = 0;
    },
    countdown(final) { beep(final ? 880 : 440, final ? 0.45 : 0.18, 'square', 0.09); },
    lap() { beep(660, 0.14, 'sine', 0.1); beep(990, 0.22, 'sine', 0.1, 0.13); },
    checkpoint() { beep(780, 0.12, 'sine', 0.07); },
    click() { beep(520, 0.06, 'triangle', 0.05); },
    buy() { beep(740, 0.1, 'triangle', 0.08); beep(1108, 0.16, 'triangle', 0.08, 0.09); },
    crash() {
      if (muted || !ensure()) return;
      beep(72, 0.32, 'sine', 0.22);
      beep(48, 0.4, 'triangle', 0.18, 0.02);
    },
    fanfare() {
      [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.28, 'triangle', 0.1, i * 0.14));
    },
    engine(speedRatio, nitroOn, racing) {
      if (!ctx || !engineOsc) return;
      const target = muted || !racing ? 0 : 0.016 + speedRatio * 0.03;
      engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
      engineOsc.frequency.setTargetAtTime(55 + speedRatio * 190 + (nitroOn ? 45 : 0), ctx.currentTime, 0.06);
    },
  };
}
