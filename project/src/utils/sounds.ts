class SoundManager {
  private audioContext: AudioContext | null = null;

  private getAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  private playTone(frequency: number, duration: number, volume: number = 0.3) {
    const ctx = this.getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  }

  playMove() {
    this.playTone(440, 0.1, 0.2);
  }

  playCapture() {
    this.playTone(330, 0.15, 0.25);
  }

  playCorrect() {
    const ctx = this.getAudioContext();
    this.playTone(523, 0.1, 0.3);
    setTimeout(() => this.playTone(659, 0.15, 0.3), 100);
  }

  playWrong() {
    this.playTone(200, 0.3, 0.3);
  }

  playComplete() {
    const ctx = this.getAudioContext();
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.2, 0.25), i * 150);
    });
  }
}

export const soundManager = new SoundManager();
