"use client";

/**
 * Placeholder music and sound, made in the browser until there are recordings: two sound worlds
 * that cross-fade with the lamp. Above, the river and an unhurried zither; under the horn the
 * crowd and water fall away and single close notes are left. Both keep to one pentatonic scale;
 * the horn's motif has the one note that doesn't belong to it.
 */

const ROOT = 146.83; // D3
const SCALE = [0, 2, 5, 7, 9, 12, 14, 17, 19];
const hertz = (semitones: number) => ROOT * 2 ** (semitones / 12);

type Cue = "horn" | "settled" | "silent" | "brush" | "ending";

class Soundscape {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private surface: GainNode | null = null;
  private under: GainNode | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private lit = false;
  private step = 0;

  /** Browsers only allow sound after the player has pressed something. */
  start(muted: boolean): void {
    if (this.context) {
      void this.context.resume();
      this.setMuted(muted);
      return;
    }
    const context = new AudioContext();
    this.context = context;
    this.master = context.createGain();
    this.master.gain.value = muted ? 0 : 0.5;
    this.master.connect(context.destination);
    this.surface = context.createGain();
    this.under = context.createGain();
    this.under.gain.value = 0;
    this.surface.connect(this.master);
    this.under.connect(this.master);
    this.river(this.surface);
    this.hum(this.under);
    this.play();
  }

  setMuted(muted: boolean): void {
    this.fade(this.master, muted ? 0 : 0.5, 0.4);
  }

  setLit(lit: boolean): void {
    if (lit === this.lit) {
      return;
    }
    this.lit = lit;
    this.fade(this.surface, lit ? 0.04 : 1, 1.4);
    this.fade(this.under, lit ? 1 : 0, 1.4);
    if (lit) {
      this.cue("horn");
    }
  }

  cue(cue: Cue): void {
    if (!this.master) {
      return;
    }
    switch (cue) {
      case "horn":
        // The fourth note is the stranger.
        [12, 9, 7, 6, 2].forEach((note, i) => this.flute(note, i * 0.42, i === 4 ? 1.9 : 0.5, 0.07));
        break;
      case "settled":
        this.block(0);
        [0, 7, 12, 14, 19].forEach((note, i) => this.pluck(note, 0.9 + i * 0.34, 0.3, this.master));
        break;
      case "silent":
        this.pluck(-12, 0, 0.16, this.master);
        break;
      case "brush":
        this.brush();
        break;
      case "ending":
        [-12, 0, 7].forEach((note, i) => this.bell(note, i * 1.6));
        break;
    }
  }

  private fade(gain: GainNode | null, to: number, seconds: number): void {
    if (gain && this.context) {
      gain.gain.cancelScheduledValues(this.context.currentTime);
      gain.gain.setTargetAtTime(to, this.context.currentTime, seconds / 3);
    }
  }

  private noise(seconds: number): AudioBuffer | null {
    const { context } = this;
    if (!context) {
      return null;
    }
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = last * 0.97 + (Math.random() * 2 - 1) * 0.03;
      data[i] = last * 6;
    }
    return buffer;
  }

  private river(out: GainNode): void {
    const { context } = this;
    if (!context) {
      return;
    }
    const water = context.createBufferSource();
    water.buffer = this.noise(6);
    water.loop = true;
    const band = context.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 520;
    band.Q.value = 0.4;
    const level = context.createGain();
    level.gain.value = 0.16;
    const swell = context.createOscillator();
    swell.frequency.value = 0.09;
    const depth = context.createGain();
    depth.gain.value = 0.05;
    swell.connect(depth).connect(level.gain);
    water.connect(band).connect(level).connect(out);
    water.start();
    swell.start();
  }

  private hum(out: GainNode): void {
    const { context } = this;
    if (!context) {
      return;
    }
    for (const [note, level] of [
      [-24, 0.05],
      [-16.95, 0.018],
    ] as const) {
      const tone = context.createOscillator();
      tone.type = "sine";
      tone.frequency.value = hertz(note);
      const gain = context.createGain();
      gain.gain.value = level;
      tone.connect(gain).connect(out);
      tone.start();
    }
  }

  /** The next phrase: a few notes, then room to think. */
  private play(): void {
    const random = Math.random;
    if (this.lit) {
      const note = SCALE[Math.floor(random() * 5)] ?? 0;
      this.pluck(note + 12, 0, 0.11, this.under);
      if (random() < 0.35) {
        this.drip(0.9 + random());
      }
    } else {
      const length = 2 + Math.floor(random() * 4);
      for (let i = 0; i < length; i++) {
        this.step = Math.min(SCALE.length - 1, Math.max(0, this.step + Math.floor(random() * 5) - 2));
        this.pluck(SCALE[this.step] ?? 0, i * (0.5 + random() * 0.25), 0.17, this.surface);
      }
      if (random() < 0.3) {
        this.flute(SCALE[5 + Math.floor(random() * 3)] ?? 12, 1.4, 2.4, 0.03);
      }
    }
    this.timer = setTimeout(() => this.play(), this.lit ? 4200 + random() * 3600 : 3600 + random() * 3000);
  }

  private envelope(out: AudioNode | null, at: number, peak: number, attack: number, decay: number): GainNode | null {
    const { context } = this;
    if (!context || !out) {
      return null;
    }
    const gain = context.createGain();
    const start = context.currentTime + at;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
    gain.connect(out);
    return gain;
  }

  private tone(out: GainNode | null, type: OscillatorType, frequency: number, at: number, seconds: number): void {
    const { context } = this;
    if (!context || !out) {
      return;
    }
    const tone = context.createOscillator();
    tone.type = type;
    tone.frequency.value = frequency;
    tone.connect(out);
    tone.start(context.currentTime + at);
    tone.stop(context.currentTime + at + seconds);
  }

  private pluck(note: number, at: number, peak: number, out: GainNode | null): void {
    [1, 2.003, 3.01].forEach((partial, i) => {
      const gain = this.envelope(out, at, peak / (1 + i * 2.4), 0.008, 2.6 / (1 + i));
      this.tone(gain, "triangle", hertz(note) * partial, at, 3);
    });
  }

  private flute(note: number, at: number, seconds: number, peak: number): void {
    const gain = this.envelope(this.master, at, peak, 0.16, seconds);
    this.tone(gain, "sine", hertz(note + 12), at, seconds + 0.4);
    const breath = this.envelope(this.master, at, peak * 0.25, 0.1, seconds);
    this.tone(breath, "triangle", hertz(note + 24) * 1.002, at, seconds + 0.4);
  }

  private bell(note: number, at: number): void {
    [1, 2.76, 5.4].forEach((partial, i) => {
      this.tone(
        this.envelope(this.master, at, 0.2 / (1 + i * 2), 0.01, 6 / (1 + i)),
        "sine",
        hertz(note) * partial,
        at,
        7,
      );
    });
  }

  private drip(at: number): void {
    this.tone(this.envelope(this.under, at, 0.06, 0.004, 0.16), "sine", 1150 + Math.random() * 500, at, 0.3);
  }

  private block(at: number): void {
    this.tone(this.envelope(this.master, at, 0.5, 0.002, 0.09), "square", 740, at, 0.15);
    this.tone(this.envelope(this.master, at, 0.35, 0.002, 0.14), "sine", 410, at, 0.2);
  }

  private brush(): void {
    const { context } = this;
    if (!context) {
      return;
    }
    const hair = context.createBufferSource();
    hair.buffer = this.noise(0.4);
    const high = context.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 1800;
    const gain = this.envelope(this.master, 0, 0.5, 0.05, 0.28);
    if (gain) {
      hair.connect(high).connect(gain);
      hair.start();
    }
  }

  /** Silence while the page is in the background. */
  pause(hidden: boolean): void {
    if (!this.context) {
      return;
    }
    clearTimeout(this.timer);
    if (hidden) {
      void this.context.suspend();
    } else {
      void this.context.resume();
      this.play();
    }
  }
}

export const soundscape = new Soundscape();
