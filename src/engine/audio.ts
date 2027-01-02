/**
 * Lightweight procedural cozy SFX + Lo-Fi pentatonic BGM using Web Audio API
 * (no external audio files required, 100% offline-ready).
 */
class CozyAudio {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public bgmEnabled = false;
  private bgmTimer: number | null = null;
  private chordIdx = 0;

  // Warm cozy jazz/lo-fi progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
  ];

  private ensureContext(allowWhenSfxMuted = false): AudioContext | null {
    if (!allowWhenSfxMuted && !this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setBgmEnabled(on: boolean): void {
    this.bgmEnabled = on;
    if (on) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
  }

  public startBgm(): void {
    if (!this.bgmEnabled) return;
    if (this.bgmTimer !== null) return;
    const playBar = () => {
      if (!this.bgmEnabled) {
        this.stopBgm();
        return;
      }
      const ctx = this.ensureContext(true);
      if (!ctx) return;

      const chord = this.chords[this.chordIdx % this.chords.length];
      this.chordIdx += 1;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(880, ctx.currentTime);
      filter.connect(ctx.destination);

      const now = ctx.currentTime;
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.0001, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(i === 0 ? 0.024 : 0.014, now + i * 0.08 + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.65);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(now + i * 0.08);
        osc.stop(now + 2.75);
      });

      // Gentle pentatonic melody sparkle on beat 2
      const melodyPool = [523.25, 587.33, 659.25, 783.99, 880.0];
      const note = melodyPool[(this.chordIdx * 2) % melodyPool.length];
      const mOsc = ctx.createOscillator();
      const mGain = ctx.createGain();
      mOsc.type = 'sine';
      mOsc.frequency.setValueAtTime(note, now + 1.15);
      mGain.gain.setValueAtTime(0.0001, now + 1.15);
      mGain.gain.linearRampToValueAtTime(0.012, now + 1.24);
      mGain.gain.exponentialRampToValueAtTime(0.0006, now + 2.35);
      mOsc.connect(mGain);
      mGain.connect(filter);
      mOsc.start(now + 1.15);
      mOsc.stop(now + 2.4);
    };

    playBar();
    this.bgmTimer = window.setInterval(playBar, 2800);
  }

  public stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public playTap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(210, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  }

  public playStep(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140 + Math.random() * 25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.045, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  }

  public playSuccess(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  public playAwkward(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(185, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.19);
  }

  /**
   * Speaks Japanese text aloud using the browser's native Web Speech API (ja-JP).
   * Falls back safely without throwing if unsupported in headless/offline browsers.
   */
  public speakJapanese(rawText: string): boolean {
    if (!this.enabled) return false;
    const clean = rawText
      .replace(/[「」『』（）()[\]💡🔊✨🔥]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return false;
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        this.playTap();
        return false;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'ja-JP';
      utter.rate = 0.88;
      utter.pitch = 1.02;
      const voices = synth.getVoices?.() ?? [];
      const jpVoice =
        voices.find((v) => v.lang.toLowerCase() === 'ja-jp') ??
        voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
      if (jpVoice) utter.voice = jpVoice;
      synth.speak(utter);
      return true;
    } catch {
      this.playTap();
      return false;
    }
  }
}

export const cozyAudio = new CozyAudio();
