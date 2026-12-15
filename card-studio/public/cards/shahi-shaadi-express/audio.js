/* Shahi Shaadi Express — Authentic Web Audio API Indian Heritage Steam Train Soundscape */
(function (global) {
  class ShahiExpressAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuf = null;

      // Velocity-driven steam train motion state
      this.chugAccum = 0;
      this.chugPhase = 0;
      this.jointAccum = 0;
      this.isRolling = false;
      this.rolledFor = 0;
      this.stoppedFor = 2.0;
      this.lastDepartAt = 0;
      this.lastBrakeAt = 0;

      // Continuous rolling rail rumble loop nodes
      this.rumbleReady = false;
      this.rumbleGain = null;
      this.rumbleFilter = null;
      this.droneGain = null;
      this.droneOsc = null;
    }

    ensureContext() {
      if (this.muted) return null;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.noiseBuf = this._createNoiseBuffer(this.ctx);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.rumbleReady && this.ctx && this.noiseBuf) {
        this._initRollingLoop(this.ctx);
      }
      return this.ctx;
    }

    unlock() {
      this.ensureContext();
    }

    _createNoiseBuffer(ctx) {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.14) * 0.48;
      }
      return buf;
    }

    _initRollingLoop(ctx) {
      try {
        // Continuous steel-wheel-on-rail rumble bed
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        src.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 180;
        lp.Q.value = 0.9;

        const gain = ctx.createGain();
        gain.gain.value = 0.0001;

        src.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        src.start();

        // Warm deep steam-chassis iron resonance drone
        const drone = ctx.createOscillator();
        drone.type = 'triangle';
        drone.frequency.value = 58;
        const droneLp = ctx.createBiquadFilter();
        droneLp.type = 'lowpass';
        droneLp.frequency.value = 135;
        const droneGain = ctx.createGain();
        droneGain.gain.value = 0.0001;
        drone.connect(droneLp);
        droneLp.connect(droneGain);
        droneGain.connect(ctx.destination);
        drone.start();

        this.rumbleFilter = lp;
        this.rumbleGain = gain;
        this.droneOsc = drone;
        this.droneGain = droneGain;
        this.rumbleReady = true;
      } catch {
        this.rumbleReady = false;
      }
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.muted && this.ctx && this.rumbleGain && this.droneGain) {
        const now = this.ctx.currentTime;
        this.rumbleGain.gain.setTargetAtTime(0.0001, now, 0.05);
        this.droneGain.gain.setTargetAtTime(0.0001, now, 0.05);
      }
      return this.muted;
    }

    silenceMotion() {
      if (this.ctx && this.rumbleGain && this.droneGain) {
        const now = this.ctx.currentTime;
        this.rumbleGain.gain.setTargetAtTime(0.0001, now, 0.06);
        this.droneGain.gain.setTargetAtTime(0.0001, now, 0.06);
      }
      this.isRolling = false;
      this.rolledFor = 0;
    }

    /* Crisp perforated cardstock tear sound */
    playTear() {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuf) return;
      const now = ctx.currentTime;

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, now);
      bp.frequency.exponentialRampToValueAtTime(3400, now + 0.18);
      bp.frequency.exponentialRampToValueAtTime(900, now + 0.34);
      bp.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.42, now + 0.03);
      gain.gain.setValueAtTime(0.28, now + 0.14);
      gain.gain.linearRampToValueAtTime(0.38, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.4);
    }

    /* Warm 3-chime vintage Maharaja Express brass steam whistle */
    playWhistle(shortBlast) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const duration = shortBlast ? 0.72 : 1.55;

      const freqs = [440, 554.37, 659.25];
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.linearRampToValueAtTime(0.16, now + 0.14);
      if (!shortBlast) {
        master.gain.setValueAtTime(0.15, now + 0.56);
        master.gain.linearRampToValueAtTime(0.04, now + 0.72);
        master.gain.linearRampToValueAtTime(0.17, now + 0.88);
        master.gain.setValueAtTime(0.15, now + 1.24);
      }
      master.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1850, now);
      lp.connect(master);
      master.connect(ctx.destination);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f * 0.96, now);
        osc.frequency.exponentialRampToValueAtTime(f, now + 0.16);
        osc.frequency.setValueAtTime(f, now + duration - 0.35);
        osc.frequency.exponentialRampToValueAtTime(f * 0.94, now + duration);

        const g = ctx.createGain();
        g.gain.value = idx === 0 ? 0.45 : idx === 1 ? 0.32 : 0.24;
        osc.connect(g);
        g.connect(lp);
        osc.start(now);
        osc.stop(now + duration + 0.04);
      });

      // Escaping steam breath layer
      if (this.noiseBuf) {
        const steam = ctx.createBufferSource();
        steam.buffer = this.noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(2200, now);
        hp.Q.value = 0.8;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.linearRampToValueAtTime(0.11, now + 0.12);
        sg.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.2);
        steam.connect(hp);
        hp.connect(sg);
        sg.connect(ctx.destination);
        steam.start(now);
        steam.stop(now + duration + 0.24);
      }
    }

    /* Pressurized steam cylinder release when departing a station */
    playDepartureChuff() {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuf) return;
      const now = ctx.currentTime;

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, now);
      bp.frequency.exponentialRampToValueAtTime(520, now + 0.42);
      bp.Q.value = 0.9;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.48);
    }

    /* Realistic steam air-brake hiss ("pssshhhhh") when halting at a wedding station */
    playBrakeHiss() {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuf) return;
      const now = ctx.currentTime;

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2900, now);
      bp.frequency.exponentialRampToValueAtTime(1050, now + 0.78);
      bp.Q.value = 1.4;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.08);
      g.gain.setValueAtTime(0.11, now + 0.34);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.84);

      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.88);
    }

    /* Velocity-driven continuous rail rumble + "chhuk-chhuk" steam chug + "dhak-dhak" rail joints */
    updateMotion(speedNorm, dt) {
      if (this.muted) return;
      const safeDt = Math.min(0.08, Math.max(0.004, dt || 0.016));
      const spd = Math.max(0, Math.min(1, Number(speedNorm) || 0));

      if (!this.ctx || this.ctx.state !== 'running') return;
      if (!this.rumbleReady) this._initRollingLoop(this.ctx);

      const now = this.ctx.currentTime;
      const perfNow = performance.now();

      // Smooth continuous steel-on-steel rail rumble & low iron chassis drone
      if (this.rumbleGain && this.rumbleFilter && this.droneGain && this.droneOsc) {
        const targetRumble = spd > 0.03 ? 0.025 + spd * 0.145 : 0.0001;
        const targetCutoff = 150 + spd * 420;
        const targetDrone = spd > 0.03 ? 0.012 + spd * 0.048 : 0.0001;
        const targetPitch = 52 + spd * 24;

        this.rumbleGain.gain.setTargetAtTime(targetRumble, now, 0.07);
        this.rumbleFilter.frequency.setTargetAtTime(targetCutoff, now, 0.08);
        this.droneGain.gain.setTargetAtTime(targetDrone, now, 0.08);
        this.droneOsc.frequency.setTargetAtTime(targetPitch, now, 0.1);
      }

      // Detect departure (stopped -> moving) and station arrival brake (moving -> stopped)
      if (spd > 0.08) {
        if (!this.isRolling) {
          this.isRolling = true;
          if (this.stoppedFor > 0.85 && perfNow - this.lastDepartAt > 1800) {
            this.lastDepartAt = perfNow;
            this.playDepartureChuff();
          }
          this.stoppedFor = 0;
        }
        this.rolledFor += safeDt;
      } else {
        if (this.isRolling) {
          this.isRolling = false;
          if (this.rolledFor > 0.5 && perfNow - this.lastBrakeAt > 1600) {
            this.lastBrakeAt = perfNow;
            this.playBrakeHiss();
          }
          this.rolledFor = 0;
        }
        this.stoppedFor += safeDt;
        return;
      }

      // 1. Authentic 4-beat Steam Locomotive "CHHUK-chhuk-CHHUK-chhuk" Piston Chug
      const chugRate = 2.6 + spd * 6.2; // 2.6 to 8.8 chugs/sec proportional to scroll velocity
      this.chugAccum += safeDt * chugRate;
      if (this.chugAccum >= 1) {
        this.chugAccum -= Math.floor(this.chugAccum);
        this._playSteamChug(0.35 + spd * 0.65, this.chugPhase % 4);
        this.chugPhase += 1;
      }

      // 2. Classic Indian Railway "Dhak-Dhak ... Dhak-Dhak" Bogie Rail-Joint Clatter
      const jointRate = 0.42 + spd * 0.78;
      this.jointAccum += safeDt * jointRate;
      if (this.jointAccum >= 1) {
        this.jointAccum -= 1;
        this._playRailJointClatter(0.35 + spd * 0.65, spd);
      }
    }

    _playSteamChug(intensity, step) {
      const ctx = this.ctx;
      if (!ctx || !this.noiseBuf) return;
      const now = ctx.currentTime;
      const accent = step === 0 ? 1.0 : step === 2 ? 0.82 : 0.56;

      // Crisp rhythmic steam cylinder puff ("chhuk!")
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const baseFreq = step === 0 ? 1020 : step === 2 ? 900 : 780;
      bp.frequency.setValueAtTime(baseFreq * (0.92 + intensity * 0.22), now);
      bp.frequency.exponentialRampToValueAtTime(420, now + 0.11);
      bp.Q.value = 1.15;

      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.145 * intensity * accent, now + 0.014);
      ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.125);

      src.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.14);

      // Warm low steam-piston chest thump
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(step === 0 ? 96 : 82, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.07);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.075 * intensity * accent, now);
      og.gain.exponentialRampToValueAtTime(0.0008, now + 0.08);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    _playRailJointClatter(intensity, spd) {
      const ctx = this.ctx;
      if (!ctx || !this.noiseBuf) return;
      const now = ctx.currentTime;
      // Iconic double-axle bogie crossing steel rail joint: "ta-dak ... ta-dak"
      const spacing = 0.085 + (1 - spd) * 0.05;
      const bogieGap = 0.24 + (1 - spd) * 0.12;
      const offsets = [0, spacing, bogieGap, bogieGap + spacing];

      offsets.forEach((off, idx) => {
        const t = now + off;
        const amp = (idx === 0 || idx === 2 ? 1.0 : 0.78) * intensity;

        // Metallic rail clack
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(idx % 2 === 0 ? 2200 : 1780, t);
        bp.Q.value = 3.2;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.11 * amp, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);

        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(t);
        src.stop(t + 0.065);

        // Wooden sleeper thud
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx % 2 === 0 ? 128 : 104, t);
        osc.frequency.exponentialRampToValueAtTime(48, t + 0.05);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.065 * amp, t);
        og.gain.exponentialRampToValueAtTime(0.0008, t + 0.058);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.065);
      });
    }

    /* Warm heritage platform brass bell chime on station arrival */
    playStationBell() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const partials = [
        { f: 784, g: 0.14, d: 1.3 },
        { f: 1568, g: 0.06, d: 0.9 },
        { f: 2349, g: 0.03, d: 0.6 },
      ];
      partials.forEach((p) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.f, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(p.g, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + p.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + p.d + 0.05);
      });
    }

    /* Warm celebratory shehnai melodic greeting phrase for Sangeet Bazaar arrival */
    playShehnaiPhrase() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [
        { f: 523.25, t: 0.0, d: 0.22 },
        { f: 587.33, t: 0.18, d: 0.2 },
        { f: 659.25, t: 0.35, d: 0.24 },
        { f: 783.99, t: 0.56, d: 0.42 },
      ];
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1700;
      lp.connect(ctx.destination);

      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(n.f * 0.985, now + n.t);
        osc.frequency.exponentialRampToValueAtTime(n.f, now + n.t + 0.05);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0008, now + n.t);
        g.gain.linearRampToValueAtTime(0.042, now + n.t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0008, now + n.t + n.d);
        osc.connect(g);
        g.connect(lp);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.04);
      });
    }

    /* Event-specific station arrival soundscape as the train pulls into each wedding stop */
    playStationArrival(stationIdx) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (stationIdx === 0) {
        this.playStationBell();
        global.setTimeout(() => this.playWhistle(true), 220);
      } else if (stationIdx === 1) {
        this.playStationBell();
        global.setTimeout(() => this.playPropChime('dholak'), 260);
      } else if (stationIdx === 2) {
        this.playStationBell();
        global.setTimeout(() => this.playShehnaiPhrase(), 240);
      } else if (stationIdx === 3) {
        this.playWhistle(true);
        global.setTimeout(() => this.playFireworkBurst(), 280);
        global.setTimeout(() => this.playFireworkBurst(), 640);
      } else {
        this.playStationBell();
        global.setTimeout(() => this.playWelcomeChime(), 250);
      }
    }

    /* Sky-rocket launch swoosh + warm starburst boom at Vivah Palace Terminal */
    playFireworkBurst() {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuf) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.26);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.13, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400, now);
      hp.frequency.exponentialRampToValueAtTime(750, now + 0.48);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.16, now + 0.02);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      src.connect(hp);
      hp.connect(ng);
      ng.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.55);
    }

    /* Auspicious Indian pentatonic chime for RSVP & Aashirwad */
    playWelcomeChime() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.085;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.08, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }

    /* Crisp handmade paper folio turn rustle */
    playPageTurn() {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuf) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(920, now);
      bp.frequency.exponentialRampToValueAtTime(2100, now + 0.22);
      bp.frequency.exponentialRampToValueAtTime(680, now + 0.44);
      bp.Q.value = 1.3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.48);
    }

    /* Tactile Indian classical chime when tapping 3D couple, dholak, elephant or lamps */
    playPropChime(touchType) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (touchType === 'dholak' || touchType === 'musician') {
        const now = ctx.currentTime;
        [0, 0.14, 0.28, 0.44].forEach((offset, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(idx % 2 === 1 ? 215 : 145, now + offset);
          osc.frequency.exponentialRampToValueAtTime(68, now + offset + 0.11);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.14, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.14);
        });
        return;
      }
      const now = ctx.currentTime;
      const noteMap = {
        bride: [659.25, 880],
        groom: [523.25, 659.25],
        elephant: [261.63, 392],
        mandap: [587.33, 880],
        urli: [783.99, 1046.5],
      };
      const freqs = noteMap[touchType] || [587.33, 783.99];
      freqs.forEach((f, idx) => {
        const t = now + idx * 0.07;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.075, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.48);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.52);
      });
    }
  }

  global.ShahiExpressAudio = ShahiExpressAudio;
})(window);
