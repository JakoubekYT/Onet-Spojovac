/**
 * Studio-grade procedural Web Audio API sound engine for Onet Páry.
 * Features a master dynamics compressor, subtle sparkle feedback delay bus,
 * tactile wooden-mahjong clacks, electric-arc match sweeps, climbing Lydian/pentatonic
 * crystal chimes, combo milestone fanfares, tile-riffle shuffles, gravity whooshes,
 * coin clinks, urgent timer heartbeat, and celebratory victory chords.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private shimmerSend: GainNode | null = null;
  private muted = false;
  private volume = 0.85;
  private unlocked = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Master bus: DynamicsCompressor -> MasterGain -> Destination
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.14;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : this.volume;

      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Subtle glossy shimmer delay tail for bells, hints, coins, and fanfares
      const delay = ctx.createDelay(0.4);
      delay.delayTime.value = 0.115;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.24;
      const shimmerFilter = ctx.createBiquadFilter();
      shimmerFilter.type = 'highpass';
      shimmerFilter.frequency.value = 900;
      const shimmerSend = ctx.createGain();
      shimmerSend.gain.value = 0.26;

      shimmerSend.connect(delay);
      delay.connect(shimmerFilter);
      shimmerFilter.connect(feedback);
      feedback.connect(delay);
      shimmerFilter.connect(compressor);

      this.compressor = compressor;
      this.masterGain = masterGain;
      this.shimmerSend = shimmerSend;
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
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.015);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.015);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  private playTone(opts: {
    freq: number;
    duration: number;
    type?: OscillatorType;
    gainPeak?: number;
    delay?: number;
    slideToFreq?: number;
    attack?: number;
    shimmer?: boolean;
    lowpassHz?: number;
  }): void {
    if (this.muted || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }

    const {
      freq,
      duration,
      type = 'sine',
      gainPeak = 0.14,
      delay = 0,
      slideToFreq,
      attack = 0.008,
      shimmer = false,
      lowpassHz,
    } = opts;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (lowpassHz) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = lowpassHz;
      osc.connect(lp);
      lp.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.compressor);
    if (shimmer && this.shimmerSend) {
      gain.connect(this.shimmerSend);
    }

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playFilteredNoise(opts: {
    duration: number;
    gainPeak: number;
    delay?: number;
    filterType?: BiquadFilterType;
    freqStart: number;
    freqEnd?: number;
    q?: number;
  }): void {
    if (this.muted || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

    const {
      duration,
      gainPeak,
      delay = 0,
      filterType = 'bandpass',
      freqStart,
      freqEnd,
      q = 1.8,
    } = opts;

    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 1.4);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    const now = ctx.currentTime + delay;
    filter.frequency.setValueAtTime(freqStart, now);
    if (freqEnd) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, freqEnd), now + duration);
    }
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.compressor);
    source.start(now);
  }

  /** Crisp ivory-mahjong wooden tile clack */
  public playTap(): void {
    const jitter = 0.96 + Math.random() * 0.08;
    this.playFilteredNoise({
      duration: 0.022,
      gainPeak: 0.075,
      freqStart: 2200 * jitter,
      q: 2.2,
    });
    this.playTone({
      freq: 620 * jitter,
      slideToFreq: 860 * jitter,
      duration: 0.052,
      type: 'triangle',
      gainPeak: 0.14,
      attack: 0.004,
    });
    this.playTone({
      freq: 1420 * jitter,
      duration: 0.032,
      type: 'sine',
      gainPeak: 0.055,
      delay: 0.003,
    });
  }

  /** Gentle UI button click */
  public playUiClick(): void {
    this.playTone({
      freq: 520,
      slideToFreq: 690,
      duration: 0.045,
      type: 'sine',
      gainPeak: 0.1,
      attack: 0.004,
    });
  }

  public playDeselect(): void {
    this.playTone({
      freq: 410,
      slideToFreq: 270,
      duration: 0.065,
      type: 'triangle',
      gainPeak: 0.09,
    });
  }

  /**
   * 4-layer juicy match feedback:
   * 1. Crisp electric connector zap
   * 2. Tactile tile bubble-pop
   * 3. Climbing major-pentatonic crystal marimba bell (shimmered)
   * 4. Combo sub-punch & high sparkle harmonics on streaks
   */
  public playMatch(combo: number): void {
    const scale = [
      523.25, // C5
      587.33, // D5
      659.25, // E5
      783.99, // G5
      880.0,  // A5
      1046.5, // C6
      1174.66,// D6
      1318.51,// E6
      1567.98,// G6
    ];
    const idx = Math.min(scale.length - 1, Math.max(0, combo - 1));
    const base = scale[idx];

    // 1. Electric connector arc spark
    this.playFilteredNoise({
      duration: 0.06,
      gainPeak: 0.065,
      freqStart: 1800,
      freqEnd: 4600,
      q: 2.0,
    });

    // 2. Juicy bubble-pop body
    this.playTone({
      freq: base * 0.66,
      slideToFreq: base * 1.12,
      duration: 0.075,
      type: 'sine',
      gainPeak: 0.16,
      attack: 0.005,
    });

    // 3. Crystal marimba primary + fifth sparkle with delay shimmer
    this.playTone({
      freq: base,
      slideToFreq: base * 1.02,
      duration: 0.19,
      type: 'triangle',
      gainPeak: 0.17,
      delay: 0.015,
      shimmer: true,
    });
    this.playTone({
      freq: base * 1.5,
      duration: 0.22,
      type: 'sine',
      gainPeak: 0.11,
      delay: 0.048,
      shimmer: true,
    });

    // 4. Combo excitement layers
    if (combo >= 3) {
      this.playTone({
        freq: base * 2,
        duration: 0.26,
        type: 'sine',
        gainPeak: 0.095,
        delay: 0.085,
        shimmer: true,
      });
      this.playTone({
        freq: 145,
        slideToFreq: 72,
        duration: 0.11,
        type: 'sine',
        gainPeak: 0.15,
        attack: 0.004,
      });
    }
    if (combo >= 5) {
      this.playTone({
        freq: base * 2.5,
        duration: 0.28,
        type: 'sine',
        gainPeak: 0.08,
        delay: 0.125,
        shimmer: true,
      });
    }
  }

  /** Uplifting micro-fanfare on 3x / 5x / 8x streak milestones */
  public playComboMilestone(): void {
    const notes = [1046.5, 1318.51, 1567.98, 2093.0];
    notes.forEach((freq, i) => {
      this.playTone({
        freq,
        duration: 0.2,
        type: 'sine',
        gainPeak: 0.07,
        delay: 0.08 + i * 0.04,
        shimmer: true,
      });
    });
  }

  /** Soft hollow double-woodblock rejection (tactile, never harsh) */
  public playError(): void {
    this.playTone({
      freq: 225,
      slideToFreq: 165,
      duration: 0.095,
      type: 'triangle',
      gainPeak: 0.15,
      lowpassHz: 750,
    });
    this.playTone({
      freq: 175,
      slideToFreq: 125,
      duration: 0.12,
      type: 'triangle',
      gainPeak: 0.14,
      delay: 0.07,
      lowpassHz: 650,
    });
  }

  /** Magical fairy-harp 4-note glissando */
  public playHint(): void {
    const notes = [659.25, 880.0, 1174.66, 1567.98];
    notes.forEach((freq, i) => {
      this.playTone({
        freq,
        duration: 0.24,
        type: 'sine',
        gainPeak: 0.1,
        delay: i * 0.045,
        shimmer: true,
      });
    });
  }

  /** Authentic cascading mahjong tile-riffle shuffle */
  public playShuffle(): void {
    const clicks = 8;
    for (let i = 0; i < clicks; i++) {
      const f = 320 + i * 85;
      this.playTone({
        freq: f,
        slideToFreq: f * 1.14,
        duration: 0.055,
        type: 'triangle',
        gainPeak: 0.085,
        delay: i * 0.026,
      });
      this.playFilteredNoise({
        duration: 0.028,
        gainPeak: 0.04,
        delay: i * 0.026,
        freqStart: 1400 + i * 260,
        q: 2.5,
      });
    }
  }

  /** Subtle kinetic slide sound when gravity compacts tiles */
  public playGravityShift(): void {
    this.playFilteredNoise({
      duration: 0.09,
      gainPeak: 0.045,
      filterType: 'lowpass',
      freqStart: 780,
      freqEnd: 260,
      q: 1.0,
    });
  }

  /** Bright metallic coin clink */
  public playCoin(): void {
    this.playTone({
      freq: 987.77, // B5
      duration: 0.09,
      type: 'sine',
      gainPeak: 0.12,
      shimmer: true,
    });
    this.playTone({
      freq: 1318.51, // E6
      duration: 0.22,
      type: 'sine',
      gainPeak: 0.13,
      delay: 0.065,
      shimmer: true,
    });
  }

  /** Subtle wooden clock tick when under 10 seconds left */
  public playUrgentTick(): void {
    this.playTone({
      freq: 880,
      slideToFreq: 660,
      duration: 0.035,
      type: 'triangle',
      gainPeak: 0.075,
      attack: 0.003,
    });
  }

  /** Treasure chest reward sparkle swell */
  public playChestReward(): void {
    const arpeggio = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
    arpeggio.forEach((freq, i) => {
      this.playTone({
        freq,
        duration: 0.32,
        type: 'sine',
        gainPeak: 0.115,
        delay: i * 0.055,
        shimmer: true,
      });
      this.playTone({
        freq: freq * 0.5,
        duration: 0.24,
        type: 'triangle',
        gainPeak: 0.06,
        delay: i * 0.055,
      });
    });
  }

  /** Rich level-clear victory fanfare with rising star chimes */
  public playWin(stars = 3): void {
    const melody = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    melody.forEach((freq, i) => {
      const dur = i === melody.length - 1 ? 0.55 : 0.17;
      this.playTone({
        freq,
        duration: dur,
        type: 'triangle',
        gainPeak: 0.15,
        delay: i * 0.08,
        shimmer: true,
      });
      this.playTone({
        freq: freq * 0.5,
        duration: dur,
        type: 'sine',
        gainPeak: 0.08,
        delay: i * 0.08,
      });
    });
    // Star sparkle pings matching stars earned
    const starFreqs = [1046.5, 1318.51, 1567.98];
    for (let s = 0; s < Math.min(3, stars); s++) {
      this.playTone({
        freq: starFreqs[s],
        duration: 0.38,
        type: 'sine',
        gainPeak: 0.1,
        delay: 0.34 + s * 0.11,
        shimmer: true,
      });
    }
  }

  /** Crystalline frost shimmer when Time Freeze booster activates */
  public playFreeze(): void {
    const iceNotes = [1318.51, 1567.98, 2093.0, 2637.02, 3135.96];
    iceNotes.forEach((freq, i) => {
      this.playTone({
        freq,
        duration: 0.34,
        type: 'sine',
        gainPeak: 0.095,
        delay: i * 0.038,
        shimmer: true,
      });
    });
    this.playFilteredNoise({
      duration: 0.22,
      gainPeak: 0.05,
      filterType: 'highpass',
      freqStart: 3200,
      freqEnd: 6400,
      q: 1.5,
    });
  }

  /** Soft wooden marimba cascade when a new board deals in */
  public playBoardDeal(): void {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, i) => {
      this.playTone({
        freq,
        duration: 0.12,
        type: 'triangle',
        gainPeak: 0.075,
        delay: i * 0.032,
        shimmer: true,
      });
    });
  }

  /** Joyful jackpot fanfare when claiming a Daily Reward */
  public playDailyReward(): void {
    const fanfare = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];
    fanfare.forEach((freq, i) => {
      this.playTone({
        freq,
        duration: 0.36,
        type: 'triangle',
        gainPeak: 0.12,
        delay: i * 0.052,
        shimmer: true,
      });
    });
  }

  /** Sympathetic descending cadence on time-out */
  public playGameOver(): void {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((freq, i) => {
      this.playTone({
        freq,
        slideToFreq: freq * 0.94,
        duration: 0.28,
        type: 'triangle',
        gainPeak: 0.125,
        delay: i * 0.14,
        lowpassHz: 1400,
      });
    });
  }
}

export const soundEngine = new SoundEngine();
