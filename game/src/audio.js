// Synthesised WebAudio: water, cast, bite, reel strain, catch chime.
// No audio files; the context starts on the first user gesture.

export function makeAudio(state) {
  let ctx = null;
  let master = null;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    // gentle water wash: filtered noise, slowly breathing
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 420;
    const wash = ctx.createGain(); wash.gain.value = 0.16;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.07;
    lfo.connect(lfoGain); lfoGain.connect(wash.gain);
    src.connect(filter); filter.connect(wash); wash.connect(master);
    src.start(); lfo.start();
  }
  function tone(freq, dur, type = "sine", vol = 0.22, slideTo = null, delay = 0) {
    if (!ctx || state.muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  return {
    ensure,
    cast() { tone(520, 0.32, "sine", 0.12, 180); },
    splash() { tone(300, 0.22, "triangle", 0.16, 120); tone(720, 0.14, "sine", 0.07, 420, 0.03); },
    bite() { tone(880, 0.14, "square", 0.08); tone(1174, 0.18, "square", 0.08, null, 0.12); },
    hook() { tone(392, 0.16, "triangle", 0.2, 587); },
    caught(gilt) {
      const notes = gilt ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
      notes.forEach((n, i) => tone(n, 0.34, "triangle", 0.2, null, i * 0.11));
    },
    lost() { tone(330, 0.4, "sawtooth", 0.06, 165); },
    buy() { tone(988, 0.16, "triangle", 0.18); tone(1318, 0.22, "triangle", 0.16, null, 0.09); },
    dayEnd(met) {
      (met ? [440, 554, 659] : [440, 415, 349]).forEach((n, i) => tone(n, 0.4, "sine", 0.18, null, i * 0.16));
    },
  };
}
