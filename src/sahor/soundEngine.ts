// Procedural Web Audio Soundscape & Tactile UI Micro-Synth (Zero external audio files)

type Listener = (enabled: boolean) => void;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private padNodes: AudioNode[] = [];
  private oscList: OscillatorNode[] = [];
  private enabled = false;
  private lastTickAt = 0;
  private listeners = new Set<Listener>();
  private visibilityBound = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    for (const fn of this.listeners) {
      fn(this.enabled);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => undefined);
    }
    if (!this.visibilityBound) {
      this.visibilityBound = true;
      document.addEventListener("visibilitychange", this.handleVisibility);
    }
    return this.ctx;
  }

  private handleVisibility = () => {
    if (!this.ctx || !this.padGain) return;
    const now = this.ctx.currentTime;
    if (document.hidden) {
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setTargetAtTime(0.0001, now, 0.25);
    } else if (this.enabled) {
      this.ctx.resume().catch(() => undefined);
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setTargetAtTime(0.036, now, 0.6);
    }
  };

  private startPad(ctx: AudioContext) {
    if (this.padGain || !this.masterGain) return;

    const now = ctx.currentTime;
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.exponentialRampToValueAtTime(0.036, now + 1.4);

    // Warm low-pass filter modulated by an ultra-slow LFO ("breathing" horizon)
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(0.85, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.085, now); // ~11.7s cycle
    lfoGain.gain.setValueAtTime(165, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    // Subtle stereo spatial delay
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.28, now);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.26, now);
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.32, now);

    filter.connect(padGain);
    filter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(padGain);
    padGain.connect(this.masterGain);

    // Lush warm A-major9 / F#m11 voicing matching the deep cobalt cosmic portrait
    const voices: Array<{ freq: number; detune: number; type: OscillatorType; amp: number }> = [
      { freq: 110.0, detune: -4, type: "sine", amp: 0.42 },     // A2 fundamental
      { freq: 164.81, detune: 5, type: "sine", amp: 0.28 },     // E3 fifth
      { freq: 220.0, detune: -6, type: "triangle", amp: 0.2 },  // A3 octave
      { freq: 277.18, detune: 7, type: "sine", amp: 0.16 },     // C#4 major third
      { freq: 329.63, detune: -5, type: "sine", amp: 0.14 },    // E4
      { freq: 493.88, detune: 8, type: "sine", amp: 0.08 },     // B4 ninth shimmer
    ];

    const oscs: OscillatorNode[] = [lfo];
    const nodes: AudioNode[] = [padGain, filter, lfoGain, delay, feedback, wet];

    for (const v of voices) {
      const osc = ctx.createOscillator();
      const vGain = ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, now);
      osc.detune.setValueAtTime(v.detune, now);
      vGain.gain.setValueAtTime(v.amp, now);
      osc.connect(vGain);
      vGain.connect(filter);
      osc.start(now);
      oscs.push(osc);
      nodes.push(vGain);
    }

    this.padGain = padGain;
    this.oscList = oscs;
    this.padNodes = nodes;
  }

  private stopPad() {
    if (!this.ctx || !this.padGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const gainToClose = this.padGain;
    const oscsToStop = [...this.oscList];
    const nodesToDisconnect = [...this.padNodes];

    this.padGain = null;
    this.oscList = [];
    this.padNodes = [];

    gainToClose.gain.cancelScheduledValues(now);
    gainToClose.gain.setTargetAtTime(0.0001, now, 0.16);

    window.setTimeout(() => {
      for (const o of oscsToStop) {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // Already stopped.
        }
      }
      for (const n of nodesToDisconnect) {
        try {
          n.disconnect();
        } catch {
          // Ignore.
        }
      }
    }, 650);
  }

  toggle(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.enabled = !this.enabled;
    if (this.enabled) {
      this.startPad(ctx);
      this.playClick(true);
    } else {
      this.playClick(false);
      this.stopPad();
    }
    this.emit();
    return this.enabled;
  }

  playHoverTick() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const perfNow = performance.now();
    if (perfNow - this.lastTickAt < 58) return;
    this.lastTickAt = perfNow;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1720, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.016);

    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1500, now);
    bp.Q.setValueAtTime(2.2, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.022, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.024);
  }

  playClick(rising = true) {
    if (!this.ctx || !this.masterGain) return;
    if (!this.enabled && rising) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(rising ? 660 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(rising ? 1120 : 520, now + 0.028);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    osc.connect(g);
    g.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.04);
  }
}

export const soundEngine = new SoundEngine();

export function useSoundEnabled(): [boolean, () => void] {
  const { useState: reactUseState, useEffect: reactUseEffect } = ReactHooks;
  const [on, setOn] = reactUseState(() => soundEngine.isEnabled());
  reactUseEffect(() => soundEngine.subscribe(setOn), []);
  return [on, () => soundEngine.toggle()];
}

import * as ReactHooks from "react";
