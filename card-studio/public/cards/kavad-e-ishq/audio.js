/* Kavad-e-Ishq — Sound-Effects-Only Engine (No Background Music)
 * All Sound Effects are 100% Mixkit Free License (Commercial Use Permitted, No Attribution Required):
 *  - sfx_latch.mp3 : Brass peacock latch click
 *  - sfx_door.mp3  : Carved wooden Kavad door creak
 *  - sfx_bell.mp3  : Temple mandap bell chime
 *  - sfx_drum.mp3  : Hand drum / dholak beat
 *  - sfx_flute.mp3 : Short Indian flute welcome note (Mixkit SFX 2312)
 */
(function (global) {
  const AUDIO_BASE = 'https://kavad44.wedding-media-3ks.pages.dev/assets/audio/';
  const AUDIO_VER = '?v=67';

  const SFX_FILES = {
    latch: 'sfx_latch.mp3',
    door: 'sfx_door.mp3',
    bell: 'sfx_bell.mp3',
    drum: 'sfx_drum.mp3',
    flute: 'sfx_flute.mp3',
  };

  let ctx = null;
  let masterGain = null;
  let unlocked = false;
  let muted = false;
  let currentStage = 0;

  const rawBuffers = {};
  const sfxBuffers = {};
  const decodingKeys = {};
  const pendingPlays = {};
  let prefetchStarted = false;
  let lastCreakAt = 0;
  let lastFluteWelcomeAt = 0;
  let lastStageCueAt = 0;

  function prefetchRawSfx() {
    if (prefetchStarted) return;
    prefetchStarted = true;
    Object.entries(SFX_FILES).forEach(([key, file]) => {
      fetch(AUDIO_BASE + file + AUDIO_VER)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((ab) => {
          if (!ab) return;
          rawBuffers[key] = ab;
          if (ctx) decodeSfxKey(key);
        })
        .catch(() => {});
    });
  }

  function decodeSfxKey(key) {
    if (sfxBuffers[key] || decodingKeys[key] || !rawBuffers[key]) return;
    const c = ensureContext();
    if (!c) return;
    decodingKeys[key] = true;
    const abCopy = rawBuffers[key].slice(0);
    c.decodeAudioData(abCopy)
      .then((decoded) => {
        if (!decoded) return;
        sfxBuffers[key] = decoded;
        const queued = pendingPlays[key];
        if (queued && performance.now() - queued.ts < 950) {
          delete pendingPlays[key];
          playDecodedBuffer(key, decoded, queued.opts);
        }
      })
      .catch(() => {})
      .finally(() => {
        delete decodingKeys[key];
      });
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 1.0;
    masterGain.connect(ctx.destination);
    return ctx;
  }

  function preloadSfxBuffers() {
    prefetchRawSfx();
    const c = ensureContext();
    if (!c) return;
    Object.keys(SFX_FILES).forEach((key) => {
      if (rawBuffers[key] && !sfxBuffers[key]) {
        decodeSfxKey(key);
      }
    });
  }

  function playDecodedBuffer(key, buf, opts = {}) {
    if (muted || !unlocked || !buf) return;
    const c = ensureContext();
    if (!c || !masterGain) return;
    try {
      if (c.state === 'suspended') {
        c.resume().catch(() => {});
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      if (opts.rate) src.playbackRate.value = opts.rate;
      const g = c.createGain();
      g.gain.value = opts.vol !== undefined ? opts.vol : 0.8;
      src.connect(g);
      g.connect(masterGain);
      const offset = opts.offset || 0;
      if (opts.dur) {
        src.start(c.currentTime, offset, opts.dur);
      } else {
        src.start(c.currentTime, offset);
      }
    } catch (_) {}
  }

  function playSfx(key, opts = {}) {
    if (muted) return;
    unlock();
    const buf = sfxBuffers[key];
    if (!buf) {
      pendingPlays[key] = { opts, ts: performance.now() };
      if (rawBuffers[key]) decodeSfxKey(key);
      return;
    }
    playDecodedBuffer(key, buf, opts);
  }

  function clampRate(v) {
    return Math.max(0.65, Math.min(1.35, v));
  }

  function unlock() {
    const c = ensureContext();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    unlocked = true;
    preloadSfxBuffers();
    return true;
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 1.0, ctx.currentTime, 0.04);
    }
  }

  function startAmbient() {
    preloadSfxBuffers();
  }

  function stopAmbient() {
    // No background music or ambient loops in SFX-only mode
  }

  function scheduleStageAmbience(stageIdx) {
    currentStage = stageIdx;
    if (muted || !unlocked) return;
    const now = performance.now();
    if (now - lastStageCueAt < 380) return;
    lastStageCueAt = now;
    if (stageIdx === 0) {
      if (now - lastFluteWelcomeAt > 5000) {
        lastFluteWelcomeAt = now;
        playSfx('flute', { vol: 0.42, rate: 0.98, dur: 1.9 });
      }
    } else if (stageIdx === 1) {
      playSfx('bell', { vol: 0.62, rate: 1.04 });
    } else if (stageIdx === 2) {
      playSfx('flute', { vol: 0.44, rate: 1.02, dur: 1.8 });
    } else if (stageIdx === 3) {
      playSfx('drum', { vol: 0.78, rate: 0.98 });
    } else if (stageIdx === 4) {
      playSfx('bell', { vol: 0.78, rate: 0.9 });
    }
  }

  function playBrassLatch() {
    playSfx('latch', { vol: 0.9, rate: 0.96 });
    setTimeout(() => playSfx('door', { vol: 0.66, rate: 0.92, dur: 1.8 }), 140);
  }

  function playWoodCreak(direction = 1, layerIdx = 0) {
    const rate = clampRate((direction > 0 ? 0.92 : 0.8) + layerIdx * 0.04);
    playSfx('door', { vol: 0.64, rate, dur: 1.5 });
  }

  function updateHingeMotion(doorSpeed, activeLayer) {
    if (muted || !unlocked || doorSpeed < 0.14) return;
    const now = performance.now();
    if (now - lastCreakAt > 1100) {
      lastCreakAt = now;
      playSfx('door', {
        vol: Math.min(0.36, doorSpeed * 0.42),
        rate: clampRate(0.95 + activeLayer * 0.03),
        offset: 0.2,
        dur: 0.7,
      });
    }
  }

  function playMandapBell() {
    playSfx('bell', { vol: 0.78, rate: 0.92 });
  }

  function playDholakBeat() {
    playSfx('drum', { vol: 0.86, rate: 1.0 + (Math.random() - 0.5) * 0.08 });
  }

  function playKhartal() {
    playSfx('drum', { vol: 0.5, rate: 1.28, dur: 0.45 });
  }

  function playRavanhathaNote() {
    playSfx('flute', { vol: 0.48, rate: 0.9 + Math.random() * 0.2, dur: 1.8 });
  }

  function playRavanhathaPhrase(layerIdx = 0) {
    currentStage = layerIdx;
    if (layerIdx === 1 || layerIdx === 2) {
      playSfx('flute', { vol: 0.44, rate: layerIdx === 1 ? 1.04 : 0.96, dur: 2.0 });
    } else if (layerIdx === 3) {
      playSfx('drum', { vol: 0.72, rate: 1.0 });
    } else if (layerIdx === 4) {
      playSfx('bell', { vol: 0.68, rate: 0.9 });
    }
  }

  // Eagerly fetch raw MP3 bytes so the very first user tap has instant SFX
  prefetchRawSfx();

  function playSanctumReveal() {
    playMandapBell();
  }

  function playPropChime(kind) {
    if (muted || !unlocked) return;
    if (kind === 'latch') return playBrassLatch();
    if (kind === 'door') return playWoodCreak(1, currentStage);
    if (kind === 'dholak') return playDholakBeat();
    if (kind === 'ravanhatha') return playRavanhathaNote();
    if (kind === 'bell' || kind === 'havan' || kind === 'mandap') return playMandapBell();
    playSfx('flute', { vol: 0.3, rate: 1.0 + (Math.random() - 0.5) * 0.12, dur: 1.4 });
  }

  global.KavadAudio = {
    unlock,
    setMuted,
    startAmbient,
    stopAmbient,
    updateHingeMotion,
    playWoodCreak,
    playBrassLatch,
    playRavanhathaNote,
    playRavanhathaPhrase,
    playKhartal,
    playDholakBeat,
    playMandapBell,
    playSanctumReveal,
    playPropChime,
    scheduleStageAmbience,
  };
})(window);
