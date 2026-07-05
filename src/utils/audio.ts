/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private timerId: any = null;
  private currentSeverity: 'normal' | 'warning' | 'critical' = 'normal';

  constructor() {
    // Lazy initialize inside user gesture if needed
  }

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play a quick notification beep
  public playNotification(freq: number = 880, durationMs: number = 150) {
    try {
      this.initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + durationMs / 1000);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + durationMs / 1000);
    } catch (e) {
      console.warn('Audio playback failed', e);
    }
  }

  // Trigger continuous safety alarm pulse
  public setAlarm(severity: 'normal' | 'warning' | 'critical') {
    if (this.currentSeverity === severity) return;
    this.currentSeverity = severity;

    // Clear existing interval
    this.stopAlarmLoop();

    if (severity === 'normal') {
      return;
    }

    try {
      this.initContext();
      if (!this.ctx) return;

      // Warning pulse rate is slower, critical pulse rate is very fast and annoying
      const pulseInterval = severity === 'critical' ? 220 : 600;
      const freq = severity === 'critical' ? 2200 : 1200; // higher frequency for critical emergency

      this.timerId = setInterval(() => {
        this.playPulse(freq, severity === 'critical' ? 120 : 300, severity === 'critical' ? 0.25 : 0.12);
      }, pulseInterval);

    } catch (e) {
      console.warn('Set alarm failed', e);
    }
  }

  private playPulse(frequency: number, durationMs: number, maxVolume: number) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth'; // piercing buzzer sound
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);

      // Low pass filter to make it sound like a real cabin alarm
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(frequency * 1.5, this.ctx.currentTime);

      gain.gain.setValueAtTime(maxVolume, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + durationMs / 1000);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + durationMs / 1000);
    } catch (e) {
      // Ignore audio scheduling exceptions
    }
  }

  private stopAlarmLoop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public clear() {
    this.stopAlarmLoop();
    this.currentSeverity = 'normal';
    if (this.ctx && this.ctx.state !== 'closed') {
      // Do not close so it can be reused, but suspend
      this.ctx.suspend();
    }
  }
}

export const driverAudio = new AudioSynthesizer();
