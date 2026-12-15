/* ==========================================================================
   KANSO AUDIO ENGINE — Zero-Dependency Web Audio API Soundscapes & Chimes
   Smooth gain ramping, warm procedural textures, and harmonic chimes
   ========================================================================== */

(function (global) {
  'use strict';

  class KansoAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.activeNodes = [];
      this.currentSound = 'none';
      this.volume = 0.45;
      this.enabled = false; // Master switch: all audio stays completely off until enabled by user
      this.uiSounds = true; // Button click sounds (only active when master sound is enabled)
      this.noiseCache = {};
      this._suspendTimer = null;
    }

    setEnabled(on) {
      const next = Boolean(on);
      if (this._suspendTimer) {
        clearTimeout(this._suspendTimer);
        this._suspendTimer = null;
      }

      this.enabled = next;
      if (!this.enabled) {
        this.stopAmbient(0.18);
        if (this.ctx && this.ctx.state === 'running') {
          this._suspendTimer = setTimeout(() => {
            this._suspendTimer = null;
            if (!this.enabled && this.ctx && this.ctx.state === 'running') {
              this.ctx.suspend().catch(() => {});
            }
          }, 260);
        }
      } else {
        this.ensureContext();
        if (this.currentSound && this.currentSound !== 'none') {
          this.setAmbient(this.currentSound);
        }
      }
    }

    setUiSounds(on) {
      this.uiSounds = Boolean(on);
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 1;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    createNoiseBuffer(type = 'pink', durationSec = 3) {
      const ctx = this.ctx;
      const key = type + '_' + durationSec;
      if (this.noiseCache[key]) return this.noiseCache[key];
      const sampleRate = ctx.sampleRate;
      const length = Math.floor(sampleRate * durationSec);
      const buffer = ctx.createBuffer(2, length, sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        if (type === 'brown') {
          let lastOut = 0;
          for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            lastOut = (lastOut + 0.02 * white) / 1.02;
            data[i] = lastOut * 3.2;
          }
        } else {
          // Pink noise (Paul Kellet's refined method)
          let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
          for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
            b6 = white * 0.115926;
          }
        }
      }
      this.noiseCache[key] = buffer;
      return buffer;
    }

    stopAmbient(fadeSec = 0.45) {
      if (!this.ctx || !this.ambientGain) {
        this.activeNodes = [];
        return;
      }
      const now = this.ctx.currentTime;
      const oldGain = this.ambientGain;
      const oldNodes = this.activeNodes;
      this.ambientGain = null;
      this.activeNodes = [];

      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(Math.max(oldGain.gain.value, 0.0001), now);
        oldGain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      } catch (_) {}

      setTimeout(() => {
        oldNodes.forEach((node) => {
          try { if (typeof node.stop === 'function') node.stop(); } catch (_) {}
          try { node.disconnect(); } catch (_) {}
        });
        try { oldGain.disconnect(); } catch (_) {}
      }, Math.ceil(fadeSec * 1000) + 80);
    }

    setAmbient(soundType) {
      this.currentSound = soundType;
      this.stopAmbient(0.35);

      if (soundType === 'none' || !this.enabled) return;

      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(this.volume * 0.42, 0.001), now + 0.75);
      gain.connect(this.masterGain);

      this.ambientGain = gain;
      const nodes = [];

      if (soundType === 'rain') {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer('pink', 3);
        src.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1150;
        bp.Q.value = 0.55;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3400;

        // Subtle wind modulation
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 260;
        lfo.connect(lfoGain);
        lfoGain.connect(bp.frequency);

        src.connect(bp);
        bp.connect(lp);
        lp.connect(gain);

        src.start();
        lfo.start();
        nodes.push(src, lfo, lfoGain, bp, lp);
      } else if (soundType === 'brown') {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer('brown', 3);
        src.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 420;

        src.connect(lp);
        lp.connect(gain);
        src.start();
        nodes.push(src, lp);
      } else if (soundType === 'cafe') {
        // Warm low murmur + soft room air
        const src1 = ctx.createBufferSource();
        src1.buffer = this.createNoiseBuffer('brown', 3);
        src1.loop = true;

        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.value = 340;
        bp1.Q.value = 0.9;

        const src2 = ctx.createBufferSource();
        src2.buffer = this.createNoiseBuffer('pink', 3);
        src2.loop = true;

        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = 920;
        bp2.Q.value = 1.4;

        const subGain = ctx.createGain();
        subGain.gain.value = 0.35;

        src1.connect(bp1);
        bp1.connect(gain);

        src2.connect(bp2);
        bp2.connect(subGain);
        subGain.connect(gain);

        src1.start();
        src2.start();
        nodes.push(src1, src2, bp1, bp2, subGain);
      } else if (soundType === 'drone') {
        // Warm meditative Cmaj9 ambient pad
        const freqs = [130.81, 196.0, 246.94, 293.66];
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 540;

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.08;
        lfoGain.gain.value = 180;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        nodes.push(lfo, lfoGain, filter);

        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          osc.detune.value = (idx - 1.5) * 4;

          const oGain = ctx.createGain();
          oGain.gain.value = 0.14 / freqs.length;

          osc.connect(oGain);
          oGain.connect(filter);
          osc.start();
          nodes.push(osc, oGain);
        });

        filter.connect(gain);
      } else if (soundType === 'binaural') {
        // Gentle Alpha wave (10Hz beat: 200Hz L, 210Hz R)
        const merger = ctx.createChannelMerger(2);
        const oscL = ctx.createOscillator();
        const oscR = ctx.createOscillator();
        const gL = ctx.createGain();
        const gR = ctx.createGain();

        oscL.type = 'sine';
        oscR.type = 'sine';
        oscL.frequency.value = 200;
        oscR.frequency.value = 210;
        gL.gain.value = 0.16;
        gR.gain.value = 0.16;

        oscL.connect(gL);
        oscR.connect(gR);
        gL.connect(merger, 0, 0);
        gR.connect(merger, 0, 1);
        merger.connect(gain);

        oscL.start();
        oscR.start();
        nodes.push(oscL, oscR, gL, gR, merger);
      }

      this.activeNodes = nodes;
    }

    setVolume(val01) {
      this.volume = Math.max(0, Math.min(1, val01));
      if (this.ctx && this.ambientGain) {
        const now = this.ctx.currentTime;
        this.ambientGain.gain.setTargetAtTime(Math.max(this.volume * 0.42, 0.0001), now, 0.08);
      }
    }

    playTick() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(860, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.018);

      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.026);
    }

    playClick(pitch = 520) {
      if (!this.enabled || !this.uiSounds) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, now + 0.04);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.05);
    }

    playChime() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Serene singing-bowl / electric piano major 7th arpeggio
      const notes = [523.25, 659.25, 783.99, 987.77]; // C5, E5, G5, B5
      notes.forEach((freq, i) => {
        const start = now + i * 0.14;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        const overGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 2, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.65);

        overGain.gain.setValueAtTime(0.0001, start);
        overGain.gain.linearRampToValueAtTime(0.03, start + 0.02);
        overGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(this.masterGain);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 1.75);
        overtone.stop(start + 0.8);
      });
    }
  }

  global.KansoAudio = new KansoAudio();
})(window);
