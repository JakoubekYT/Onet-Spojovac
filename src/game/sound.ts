/**
 * Rich procedural Web Audio API arcade synthesizer with iOS Safari unlock support.
 * Layered marimba/bell tones, sparkle overtones, filtered spark noise, reward chimes, and fanfares.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private unlocked = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }

    if (!this.unlocked) {
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
        this.unlocked = true;
      } catch {
        // Safe no-op on restricted browsers
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delay = 0,
    slideToFreq?: number
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  /**
   * Short crisp filtered noise burst for tactile pop/sparkle snap.
   */
  private playSparkNoise(duration = 0.055, gainPeak = 0.05, delay = 0): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600;
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  /** Tactile mahogany/ivory tile clack */
  public playTap(): void {
    const jitter = 0.95 + Math.random() * 0.1;
    this.playTone(540 * jitter, 0.055, 'triangle', 0.13, 0, 720 * jitter);
    this.playTone(1080 * jitter, 0.035, 'sine', 0.05, 0.005);
  }

  public playDeselect(): void {
    this.playTone(380, 0.06, 'sine', 0.08, 0, 260);
  }

  /**
   * Layered glossy arcade pop + rising pentatonic crystal chime scaled by combo.
   */
  public playMatch(combo: number): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];
    const idx = Math.min(scale.length - 1, Math.max(0, combo - 1));
    const base = scale[idx];

    // Bubble-pop attack + crisp spark snap
    this.playSparkNoise(0.05, 0.045, 0);
    this.playTone(base * 0.75, 0.07, 'sine', 0.14, 0, base * 1.15);
    // Primary bright bell tone
    this.playTone(base, 0.16, 'triangle', 0.16, 0.015, base * 1.04);
    // Shimmer fifth
    this.playTone(base * 1.5, 0.18, 'sine', 0.11, 0.05, base * 1.54);

    if (combo >= 3) {
      // High-combo sparkle octave + warm punch
      this.playTone(base * 2, 0.22, 'sine', 0.09, 0.085);
      this.playTone(base * 0.5, 0.12, 'triangle', 0.11, 0);
    }
    if (combo >= 5) {
      this.playTone(base * 2.5, 0.24, 'sine', 0.07, 0.12);
    }
  }

  public playError(): void {
    this.playTone(215, 0.11, 'sawtooth', 0.085, 0, 155);
    this.playTone(165, 0.13, 'triangle', 0.1, 0.065, 120);
  }

  public playHint(): void {
    const notes = [783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      this.playTone(f, 0.16, 'sine', 0.095, i * 0.055);
    });
  }

  public playShuffle(): void {
    const freqs = [330, 415, 523.25, 659.25, 783.99];
    freqs.forEach((f, i) => {
      this.playTone(f, 0.065, 'triangle', 0.09, i * 0.036, f * 1.08);
    });
    this.playSparkNoise(0.09, 0.035, 0.04);
  }

  /** Treasure chest reward sparkle chime */
  public playChestReward(): void {
    const arpeggio = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    arpeggio.forEach((f, i) => {
      this.playTone(f, 0.26, 'sine', 0.12, i * 0.06);
      this.playTone(f * 1.5, 0.18, 'triangle', 0.05, i * 0.06 + 0.02);
    });
  }

  /** Rich level-clear victory chord & ascending fanfare */
  public playWin(): void {
    const melody = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    melody.forEach((n, i) => {
      const dur = i === melody.length - 1 ? 0.5 : 0.16;
      this.playTone(n, dur, 'triangle', 0.15, i * 0.085);
      this.playTone(n * 0.5, dur, 'sine', 0.07, i * 0.085);
    });
    // Final sparkle chord
    this.playTone(1046.5, 0.45, 'sine', 0.09, 0.36);
    this.playTone(1567.98, 0.48, 'sine', 0.08, 0.4);
  }

  public playGameOver(): void {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'triangle', 0.12, i * 0.145, n * 0.94);
    });
  }
}

export const soundEngine = new SoundEngine();
