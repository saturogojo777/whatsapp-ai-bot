// Lightweight synthesized sound (no asset files): ambience, footsteps, doors, lock, stings.

class Sfx {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private buf!: AudioBuffer;
  private tvGain!: GainNode;
  enabled = true;

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
    } catch { return; }
    const c = this.ctx;
    this.master = c.createGain();
    this.master.gain.value = this.enabled ? 0.55 : 0;
    this.master.connect(c.destination);
    this.buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = this.buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // night wind
    const wind = c.createBufferSource(); wind.buffer = this.buf; wind.loop = true;
    const wf = c.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380;
    const wg = c.createGain(); wg.gain.value = 0.05;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.12;
    const lg = c.createGain(); lg.gain.value = 0.025;
    lfo.connect(lg); lg.connect(wg.gain); lfo.start();
    wind.connect(wf); wf.connect(wg); wg.connect(this.master); wind.start();
    // low room-tone drone
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 49;
    const og = c.createGain(); og.gain.value = 0.018;
    o.connect(og); og.connect(this.master); o.start();
    // TV murmur
    const tv = c.createBufferSource(); tv.buffer = this.buf; tv.loop = true; tv.playbackRate.value = 0.8;
    const tf = c.createBiquadFilter(); tf.type = 'bandpass'; tf.frequency.value = 850; tf.Q.value = 0.9;
    const tm = c.createGain(); tm.gain.value = 0.6;
    const tl = c.createOscillator(); tl.frequency.value = 3.1;
    const tlg = c.createGain(); tlg.gain.value = 0.4;
    tl.connect(tlg); tlg.connect(tm.gain); tl.start();
    this.tvGain = c.createGain(); this.tvGain.gain.value = 0;
    tv.connect(tf); tf.connect(tm); tm.connect(this.tvGain); this.tvGain.connect(this.master); tv.start();
  }
  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 0.55 : 0, this.ctx.currentTime, 0.05);
  }
  setTv(level: number) {
    if (this.ctx) this.tvGain.gain.setTargetAtTime(level * 0.09, this.ctx.currentTime, 0.2);
  }
  private noise(dur: number, freq: number, type: BiquadFilterType, vol: number, q = 1) {
    const c = this.ctx; if (!c || !this.enabled) return;
    const s = c.createBufferSource(); s.buffer = this.buf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); const t = c.currentTime;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  private tone(freq: number, dur: number, type: OscillatorType, vol: number, end?: number, delay = 0) {
    const c = this.ctx; if (!c || !this.enabled) return;
    const o = c.createOscillator(); o.type = type; const t = c.currentTime + delay;
    o.frequency.setValueAtTime(freq, t);
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  step(dash: boolean, heavy: boolean) {
    this.noise(dash ? 0.09 : 0.06, dash ? 1100 : 500, 'lowpass', (dash ? 0.16 : 0.05) * (heavy ? 1.4 : 1));
  }
  creak(loud = 1) {
    this.tone(150, 0.35, 'sawtooth', 0.025 * loud, 240);
    this.noise(0.3, 900, 'bandpass', 0.03 * loud, 4);
  }
  click() { this.noise(0.03, 3500, 'highpass', 0.09); this.tone(1800, 0.03, 'square', 0.015); }
  pickup() { this.tone(660, 0.12, 'triangle', 0.1); this.tone(990, 0.2, 'triangle', 0.08, undefined, 0.07); }
  radio() { [0, 1, 2, 3].forEach((i) => this.tone(520 + (i % 2) * 120, 0.22, 'square', 0.04, undefined, i * 0.2)); }
  alert() { this.tone(300, 0.25, 'sawtooth', 0.06, 520); }
  caught() { this.tone(140, 0.7, 'sawtooth', 0.12, 50); this.noise(0.5, 300, 'lowpass', 0.2); }
  success() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.09, undefined, i * 0.13)); }
  thud() { this.tone(90, 0.18, 'sine', 0.2, 50); }
}
export const sfx = new Sfx();
