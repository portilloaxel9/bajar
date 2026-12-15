/** Sonidos generados en el momento: sin archivos, sin red. Siempre entran despacio. */
import { rainChannels } from "./rain";

export type Sound = "lluvia" | "mar" | "marron" | "silencio";

export class Ambience {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private src: AudioBufferSourceNode | null = null;
  private lfo: OscillatorNode | null = null;
  private volume = 0.35;
  private fadeTimer: number | undefined;
  private rain: AudioBuffer | null = null;

  private ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.gain = this.ctx.createGain();
      this.gain.connect(this.ctx.destination);
    }
    return { ctx: this.ctx, gain: this.gain! };
  }

  private noise(ctx: AudioContext, kind: "brown") {
    const len = ctx.sampleRate * 6;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2;
      }
    }
    return buf;
  }

  /** La lluvia se arma una sola vez: colchón lejano y gotas cercanas. */
  private rainBuffer(ctx: AudioContext) {
    if (!this.rain) {
      const [l, r] = rainChannels(ctx.sampleRate);
      this.rain = ctx.createBuffer(2, l.length, ctx.sampleRate);
      this.rain.copyToChannel(l, 0);
      this.rain.copyToChannel(r, 1);
    }
    return this.rain;
  }

  stop() {
    try { this.src?.stop(); } catch { /* ya detenido */ }
    try { this.lfo?.stop(); } catch { /* ya detenido */ }
    this.src = null;
    this.lfo = null;
  }

  play(sound: Sound) {
    // Si había un apagado gradual en curso, no tiene que cortar el sonido nuevo.
    window.clearTimeout(this.fadeTimer);
    this.stop();
    if (sound === "silencio") return;
    const { ctx, gain } = this.ensure();
    void ctx.resume();
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(this.volume, ctx.currentTime + 3);

    const src = ctx.createBufferSource();
    src.buffer = sound === "lluvia" ? this.rainBuffer(ctx) : this.noise(ctx, "brown");
    src.loop = true;
    let node: AudioNode = src;

    if (sound === "mar") {
      const swell = ctx.createGain(); swell.gain.value = 0.55;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
      const depth = ctx.createGain(); depth.gain.value = 0.45;
      lfo.connect(depth); depth.connect(swell.gain); lfo.start();
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
      node.connect(f); f.connect(swell); node = swell;
      this.lfo = lfo;
    }
    node.connect(gain);
    src.start();
    this.src = src;
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.ctx && this.gain) {
      this.gain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.gain.gain.value = v;
    }
  }

  /** Apagado gradual al terminar una sesión. */
  fadeOut(seconds = 30) {
    if (!this.ctx || !this.gain) return;
    const g = this.gain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + seconds);
    window.clearTimeout(this.fadeTimer);
    this.fadeTimer = window.setTimeout(() => this.stop(), seconds * 1000 + 200);
  }
}
