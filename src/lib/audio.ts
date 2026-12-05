/**
 * Every sound in Orbit is synthesised with the Web Audio API. No audio files.
 *
 *   master ─ compressor ─ destination
 *     ├─ dry bus ──────────────┐
 *     └─ reverb (generated IR) ┘
 *
 * - Ambient pad: four detuned oscillators on a Dm(add9) voicing through a slowly
 *   breathing low-pass filter.
 * - Solar wind: looped white noise through a wandering band-pass.
 * - Engine: sawtooth + sub sine; pitch, filter and level follow ship speed.
 * - UI cues: short enveloped tones and filtered noise sweeps.
 *
 * Browsers only allow audio after a user gesture, so `start()` is called from
 * the intro's "Engage" button. Cues fired before that are silently ignored.
 */

type Cue = "hover" | "select" | "land" | "leave" | "engage" | "achievement" | "warp" | "open" | "close";

class OrbitAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private dry: GainNode | null = null;
  private wet: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineOsc: OscillatorNode[] = [];
  private noise: AudioBuffer | null = null;
  private muted = false;

  get ready() {
    return this.ctx !== null;
  }

  start(muted: boolean) {
    this.muted = muted;
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 4;
    compressor.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(compressor);
    this.master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, ctx.currentTime + 3);

    this.dry = ctx.createGain();
    this.dry.connect(this.master);
    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(4.5, 2.6);
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.55;
    this.wet.connect(reverb);
    reverb.connect(this.master);

    this.noise = this.whiteNoise(2);
    this.startPad();
    this.startWind();
    this.startEngine();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(muted ? 0 : 0.9, now, 0.25);
  }

  /** Called every frame with speed in 0..1 and throttle in 0..1. */
  updateEngine(speed: number, throttle: number) {
    if (!this.ctx || !this.engineGain || !this.engineFilter) return;
    const now = this.ctx.currentTime;
    this.engineGain.gain.setTargetAtTime(0.015 + throttle * 0.07 + speed * 0.03, now, 0.15);
    this.engineFilter.frequency.setTargetAtTime(140 + speed * 900 + throttle * 300, now, 0.2);
    const base = 38 + speed * 26;
    this.engineOsc[0]?.frequency.setTargetAtTime(base, now, 0.3);
    this.engineOsc[1]?.frequency.setTargetAtTime(base * 0.5, now, 0.3);
  }

  cue(name: Cue) {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    switch (name) {
      case "hover":
        this.tone(1320, t, 0.05, 0.025, "sine");
        break;
      case "select":
      case "open":
        this.tone(660, t, 0.09, 0.05, "triangle");
        this.tone(990, t + 0.06, 0.12, 0.04, "triangle");
        break;
      case "close":
        this.tone(880, t, 0.08, 0.04, "triangle");
        this.tone(587, t + 0.05, 0.12, 0.035, "triangle");
        break;
      case "engage":
        this.tone(440, t, 0.1, 0.04, "sine");
        this.tone(660, t + 0.08, 0.1, 0.04, "sine");
        this.tone(880, t + 0.16, 0.18, 0.04, "sine");
        break;
      case "land":
        this.sweep(t, 2.2, 2400, 220, 0.09);
        this.tone(220, t + 1.6, 1.4, 0.05, "sine");
        break;
      case "leave":
        this.sweep(t, 1.6, 260, 2200, 0.07);
        break;
      case "warp":
        this.sweep(t, 3.2, 120, 5200, 0.16);
        this.tone(55, t, 3.4, 0.08, "sawtooth", 220);
        break;
      case "achievement":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.tone(f, t + i * 0.09, 0.5, 0.045, "triangle"),
        );
        break;
    }
  }

  // ── building blocks ──────────────────────────────────────────────────────

  private tone(
    freq: number,
    at: number,
    length: number,
    level: number,
    type: OscillatorType,
    glideTo?: number,
  ) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, at + length);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain);
    gain.connect(this.dry!);
    gain.connect(this.wet!);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }

  /** Filtered noise whose band-pass glides from one frequency to another: a whoosh. */
  private sweep(at: number, length: number, from: number, to: number, level: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + length * 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.dry!);
    gain.connect(this.wet!);
    src.start(at);
    src.stop(at + length + 0.1);
  }

  private startPad() {
    const ctx = this.ctx!;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;
    filter.Q.value = 0.7;
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.value = 0.045;
    lfoDepth.gain.value = 260;
    lfo.connect(lfoDepth).connect(filter.frequency);
    lfo.start();

    const pad = ctx.createGain();
    pad.gain.value = 0.045;
    filter.connect(pad);
    pad.connect(this.dry!);
    pad.connect(this.wet!);

    // D2, A2, E3, F3: an open, slightly unresolved chord.
    [73.42, 110, 164.81, 174.61].forEach((freq, i) => {
      for (const detune of [-7, 6]) {
        const osc = ctx.createOscillator();
        osc.type = i < 2 ? "sawtooth" : "triangle";
        osc.frequency.value = freq;
        osc.detune.value = detune;
        const g = ctx.createGain();
        g.gain.value = i < 2 ? 0.35 : 0.5;
        osc.connect(g).connect(filter);
        osc.start();
      }
    });
  }

  private startWind() {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 500;
    band.Q.value = 0.8;
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 0.07;
    depth.gain.value = 300;
    lfo.connect(depth).connect(band.frequency);
    lfo.start();
    const gain = ctx.createGain();
    gain.gain.value = 0.018;
    src.connect(band).connect(gain);
    gain.connect(this.wet!);
    src.start();
  }

  private startEngine() {
    const ctx = this.ctx!;
    this.engineFilter = ctx.createBiquadFilter();
    this.engineFilter.type = "lowpass";
    this.engineFilter.frequency.value = 160;
    this.engineFilter.Q.value = 2;
    this.engineGain = ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.dry!);
    const saw = ctx.createOscillator();
    saw.type = "sawtooth";
    saw.frequency.value = 40;
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.value = 20;
    saw.connect(this.engineFilter);
    sub.connect(this.engineFilter);
    saw.start();
    sub.start();
    this.engineOsc = [saw, sub];
  }

  private whiteNoise(seconds: number) {
    const ctx = this.ctx!;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /** Reverb impulse: stereo noise with an exponential decay tail. */
  private impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
    return buffer;
  }
}

export const audio = new OrbitAudio();
