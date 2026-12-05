/**
 * Lightweight procedural Web Audio synthesizer for cosy chimes, bike bell,
 * gentle winter ambience chords, and celebration sparkles.
 */
class CosyAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private loopTimer: number | null = null;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (next && this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    } else if (!next) {
      this.startAmbientLoop();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlockAndStart(): void {
    this.ensureContext();
    this.startAmbientLoop();
  }

  public startAmbientLoop(): void {
    if (this.muted || this.loopTimer !== null) return;
    // Soft winter music-box arpeggio in F major / D minor cosy progression
    const progression = [
      349.23, 440.0, 523.25, 659.25, // Fmaj7
      293.66, 349.23, 440.0, 523.25, // Dm7
      392.0, 493.88, 587.33, 698.46, // G7-ish warm
      349.23, 440.0, 523.25, 587.33, // F6
    ];
    this.loopTimer = window.setInterval(() => {
      if (this.muted) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const freq = progression[this.noteIndex % progression.length] ?? 440;
      this.noteIndex += 1;
      this.playTone(freq, 0.032, 0.9, 'sine', 0.02);
    }, 850);
  }

  private playTone(
    freq: number,
    peakGain: number,
    duration: number,
    type: OscillatorType = 'sine',
    attack = 0.012,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playBikeBell(): void {
    // Classic bright brass "ding-ding!"
    this.playTone(1567.98, 0.09, 0.45, 'sine', 0.004, 0);
    this.playTone(3135.96, 0.03, 0.25, 'triangle', 0.004, 0);
    this.playTone(1567.98, 0.085, 0.55, 'sine', 0.004, 0.13);
    this.playTone(3135.96, 0.025, 0.3, 'triangle', 0.004, 0.13);
  }

  public playClick(): void {
    this.playTone(660, 0.045, 0.12, 'triangle', 0.005);
  }

  public playChime(freq: number): void {
    this.playTone(freq, 0.085, 0.7, 'sine', 0.006);
    this.playTone(freq * 2, 0.025, 0.35, 'triangle', 0.006);
  }

  public playSoftNudge(): void {
    this.playTone(330, 0.05, 0.22, 'sine', 0.01, 0);
    this.playTone(293.66, 0.04, 0.25, 'sine', 0.01, 0.09);
  }

  public playSparkle(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.06, 0.38, 'triangle', 0.008, idx * 0.07);
    });
  }

  public playTaskComplete(): void {
    const notes = [349.23, 440.0, 523.25, 698.46];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.075, 0.55, 'sine', 0.01, idx * 0.09);
    });
  }

  public playFinale(): void {
    const chord = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      this.playTone(n, 0.07, 1.35, 'triangle', 0.02, idx * 0.11);
    });
  }
}

export const cosyAudio = new CosyAudio();
