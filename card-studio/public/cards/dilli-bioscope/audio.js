/* Commercial-safe SFX-only Web Audio engine for Dilli Bioscope — no BGM loops */
(function () {
  'use strict';

  var SFX_FILES = {
    bell: 'https://dilli45.wedding-media-3ks.pages.dev/assets/audio/sfx_bell.mp3',
    door: 'https://dilli45.wedding-media-3ks.pages.dev/assets/audio/sfx_door.mp3',
    drum: 'https://dilli45.wedding-media-3ks.pages.dev/assets/audio/sfx_drum.mp3',
    flute: 'https://dilli45.wedding-media-3ks.pages.dev/assets/audio/sfx_flute.mp3',
    latch: 'https://dilli45.wedding-media-3ks.pages.dev/assets/audio/sfx_latch.mp3',
  };

  var ctx = null;
  var masterGain = null;
  var rawBuffers = {};
  var decodedBuffers = {};
  var pendingDecode = [];
  var muted = false;
  var prefetchStarted = false;
  var lastCrankTime = 0;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended' && ctx.resume) {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.85;
      masterGain.connect(ctx.destination);
      flushPendingDecode();
    } catch (e) {
      return null;
    }
    return ctx;
  }

  function decodeKey(key) {
    if (!ctx || !rawBuffers[key] || decodedBuffers[key]) return;
    var copy = rawBuffers[key].slice(0);
    ctx.decodeAudioData(
      copy,
      function (buf) {
        decodedBuffers[key] = buf;
      },
      function () {}
    );
  }

  function flushPendingDecode() {
    while (pendingDecode.length) {
      decodeKey(pendingDecode.shift());
    }
    Object.keys(rawBuffers).forEach(function (k) {
      if (!decodedBuffers[k]) decodeKey(k);
    });
  }

  function prefetchAll() {
    if (prefetchStarted || !window.fetch) return;
    prefetchStarted = true;
    Object.keys(SFX_FILES).forEach(function (key) {
      fetch(SFX_FILES[key])
        .then(function (r) {
          return r.ok ? r.arrayBuffer() : null;
        })
        .then(function (ab) {
          if (!ab) return;
          rawBuffers[key] = ab;
          if (ctx) {
            decodeKey(key);
          } else {
            pendingDecode.push(key);
          }
        })
        .catch(function () {});
    });
  }

  function playSample(key, volume, rate) {
    if (muted) return false;
    var c = ensureContext();
    if (!c || !masterGain) return false;
    var buf = decodedBuffers[key];
    if (!buf) {
      if (rawBuffers[key]) decodeKey(key);
      return false;
    }
    try {
      var src = c.createBufferSource();
      src.buffer = buf;
      if (rate) src.playbackRate.value = rate;
      var g = c.createGain();
      g.gain.value = typeof volume === 'number' ? volume : 0.65;
      src.connect(g);
      g.connect(masterGain);
      src.start(0);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* Procedural wooden gear crank ratchet "khurr-khurr" */
  function playCrankClick(intensity) {
    if (muted) return;
    var c = ensureContext();
    if (!c || !masterGain) return;
    var now = c.currentTime;
    if (now - lastCrankTime < 0.042) return;
    lastCrankTime = now;

    var amp = Math.min(1, Math.max(0.25, intensity || 0.7)) * 0.24;

    /* Filtered short wood click impulse */
    try {
      var len = Math.floor(c.sampleRate * 0.022);
      var buffer = c.createBuffer(1, len, c.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
      }
      var noise = c.createBufferSource();
      noise.buffer = buffer;

      var bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(760 + Math.random() * 220, now);
      bp.Q.value = 3.6;

      var ng = c.createGain();
      ng.gain.setValueAtTime(amp, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

      noise.connect(bp);
      bp.connect(ng);
      ng.connect(masterGain);
      noise.start(now);

      /* Subtle brass pawl tick */
      var osc = c.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210 + Math.random() * 45, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.026);

      var og = c.createGain();
      og.gain.setValueAtTime(amp * 0.65, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

      osc.connect(og);
      og.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch (e) {}
  }

  /* Soft metallic brass detent lock when a reel frame snaps into place */
  function playFrameSnap() {
    if (muted) return;
    if (!playSample('latch', 0.48, 1.05)) {
      var c = ensureContext();
      if (!c || !masterGain) return;
      try {
        var now = c.currentTime;
        var osc = c.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.075);
        var g = c.createGain();
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.09);
      } catch (e) {}
    }
  }

  /* Event-specific cue when landing on a reel */
  function playReelCue(index) {
    if (muted) return;
    ensureContext();
    playFrameSnap();
    var cues = [
      function () { playSample('flute', 0.34, 1.04); },
      function () { playSample('flute', 0.36, 0.96); },
      function () { playSample('drum', 0.44, 1.0); },
      function () { playSample('bell', 0.42, 0.98); },
      function () { playSample('bell', 0.32, 1.12); },
    ];
    if (cues[index]) {
      setTimeout(function () {
        if (!muted) cues[index]();
      }, 95);
    }
  }

  function playPeekOpen() {
    if (muted) return;
    ensureContext();
    playSample('door', 0.48, 1.0);
    setTimeout(function () {
      if (!muted) playSample('latch', 0.42, 1.0);
    }, 180);
  }

  function playTicketCue() {
    if (muted) return;
    ensureContext();
    playSample('latch', 0.46, 1.12);
  }

  function playTestSfx() {
    ensureContext();
    if (muted) {
      muted = false;
      if (masterGain) masterGain.gain.value = 0.85;
    }
    var count = 0;
    var timer = setInterval(function () {
      playCrankClick(0.95);
      count++;
      if (count >= 4) {
        clearInterval(timer);
        setTimeout(function () {
          playSample('bell', 0.5, 1.0);
        }, 90);
      }
    }, 70);
  }

  function setMuted(val) {
    muted = !!val;
    if (masterGain && ctx) {
      try {
        masterGain.gain.setValueAtTime(muted ? 0 : 0.85, ctx.currentTime);
      } catch (e) {
        masterGain.gain.value = muted ? 0 : 0.85;
      }
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function isMuted() {
    return muted;
  }

  prefetchAll();

  window.BioscopeAudio = {
    unlock: ensureContext,
    prefetch: prefetchAll,
    playCrankClick: playCrankClick,
    playFrameSnap: playFrameSnap,
    playReelCue: playReelCue,
    playPeekOpen: playPeekOpen,
    playTicketCue: playTicketCue,
    playTestSfx: playTestSfx,
    setMuted: setMuted,
    toggleMute: toggleMute,
    isMuted: isMuted,
  };
})();
