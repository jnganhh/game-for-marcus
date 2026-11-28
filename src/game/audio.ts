// Lightweight procedural Web Audio synthesizer for crisp comic RPG feedback

const MUTE_KEY = 'toronto_416_rpg_muted';

class ComicAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, String(this.muted));
    } catch {
      // ignore storage failure
    }
    if (!this.muted) {
      this.playSelect();
    }
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume: number = 0.14,
    delay: number = 0,
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect(): void {
    this.playTone(520, 0.07, 'triangle', 0.1, 0, 680);
  }

  playHint(): void {
    this.playTone(587.33, 0.1, 'sine', 0.11, 0);
    this.playTone(880, 0.16, 'sine', 0.1, 0.08);
  }

  playHit(): void {
    // Punchy comic impact + bright confirm chime
    this.playTone(180, 0.14, 'sawtooth', 0.13, 0, 65);
    this.playTone(523.25, 0.12, 'triangle', 0.12, 0.04, 659.25);
  }

  playCrit(): void {
    this.playTone(210, 0.16, 'sawtooth', 0.15, 0, 70);
    this.playTone(523.25, 0.11, 'triangle', 0.13, 0.03);
    this.playTone(659.25, 0.11, 'triangle', 0.13, 0.09);
    this.playTone(1046.5, 0.22, 'triangle', 0.14, 0.16);
  }

  playShield(): void {
    this.playTone(392, 0.12, 'square', 0.08, 0, 523.25);
    this.playTone(784, 0.18, 'sine', 0.1, 0.07);
  }

  playHeal(): void {
    this.playTone(440, 0.12, 'sine', 0.11, 0);
    this.playTone(554.37, 0.12, 'sine', 0.11, 0.09);
    this.playTone(659.25, 0.2, 'sine', 0.12, 0.18);
  }

  playEnemyHit(): void {
    this.playTone(150, 0.18, 'sawtooth', 0.14, 0, 52);
    this.playTone(110, 0.14, 'square', 0.08, 0.05, 60);
  }

  playMiss(): void {
    this.playTone(280, 0.15, 'sawtooth', 0.09, 0, 195);
    this.playTone(190, 0.22, 'triangle', 0.09, 0.13, 140);
  }

  playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === 3 ? 0.36 : 0.13, 'triangle', 0.13, idx * 0.11);
    });
  }

  playMeterFull(): void {
    this.playTone(587.33, 0.09, 'triangle', 0.12, 0);
    this.playTone(880, 0.09, 'triangle', 0.12, 0.07);
    this.playTone(1174.66, 0.22, 'sine', 0.13, 0.14);
  }

  playFinisher(): void {
    // Deep comic impact + triumphant rising triad chord
    this.playTone(160, 0.24, 'sawtooth', 0.16, 0, 48);
    this.playTone(261.63, 0.14, 'triangle', 0.14, 0.04);
    this.playTone(392.0, 0.14, 'triangle', 0.14, 0.1);
    this.playTone(523.25, 0.16, 'triangle', 0.15, 0.16);
    this.playTone(1046.5, 0.38, 'triangle', 0.16, 0.22);
  }

  playLevelUp(): void {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === 4 ? 0.42 : 0.11, 'triangle', 0.13, idx * 0.09);
    });
  }
}

export const soundFx = new ComicAudioEngine();
