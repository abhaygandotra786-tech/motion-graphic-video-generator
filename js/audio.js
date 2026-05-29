/* ============================================================
   Swishly — Web Audio Engine
   Synthesized SFX + ambient music. No external files, no licensing.
   ============================================================ */
(function (global) {
  'use strict';

  var ctx = null;
  var enabled = false;
  var masterGain = null;
  var musicGain = null;
  var sfxGain = null;
  var activeMusicNodes = [];

  function init() {
    if (ctx) return ctx;
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.7;
    masterGain.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.25;
    musicGain.connect(masterGain);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.5;
    sfxGain.connect(masterGain);
    return ctx;
  }

  function ensureRunning() {
    init();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  // ---- Single SFX synth utility ----
  function playTone(opts) {
    if (!enabled) return;
    ensureRunning();
    if (!ctx) return;
    var t = ctx.currentTime;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freqStart || 440, t);
    if (opts.freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + (opts.duration || 0.2));
    }
    var dur = opts.duration || 0.2;
    var attack = opts.attack || 0.005;
    var peak = opts.volume || 0.4;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // ---- White noise for whooshes/swooshes ----
  function playNoise(opts) {
    if (!enabled) return;
    ensureRunning();
    if (!ctx) return;
    var t = ctx.currentTime;
    var dur = opts.duration || 0.3;
    var bufSize = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var filter = ctx.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.frequency.setValueAtTime(opts.filterFreq || 1000, t);
    if (opts.filterEnd) {
      filter.frequency.exponentialRampToValueAtTime(opts.filterEnd, t + dur);
    }
    var gain = ctx.createGain();
    var peak = opts.volume || 0.3;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxGain);
    src.start(t);
    src.stop(t + dur);
  }

  // ---- Preset SFX library ----
  var SFX = {
    whoosh: function () {
      playNoise({ duration: 0.35, filterType: 'bandpass', filterFreq: 2400, filterEnd: 400, volume: 0.4 });
    },
    impact: function () {
      playTone({ type: 'sine', freqStart: 80, freqEnd: 30, duration: 0.4, volume: 0.6 });
      playNoise({ duration: 0.15, filterType: 'lowpass', filterFreq: 200, volume: 0.3 });
    },
    pop: function () {
      playTone({ type: 'sine', freqStart: 600, freqEnd: 300, duration: 0.12, volume: 0.4 });
    },
    tick: function () {
      playTone({ type: 'square', freqStart: 1800, duration: 0.04, volume: 0.15 });
    },
    chime: function () {
      playTone({ type: 'sine', freqStart: 1320, duration: 0.6, volume: 0.3 });
      setTimeout(function () { playTone({ type: 'sine', freqStart: 1760, duration: 0.5, volume: 0.25 }); }, 80);
    },
    success: function () {
      playTone({ type: 'sine', freqStart: 880, duration: 0.15, volume: 0.35 });
      setTimeout(function () { playTone({ type: 'sine', freqStart: 1175, duration: 0.15, volume: 0.35 }); }, 120);
      setTimeout(function () { playTone({ type: 'sine', freqStart: 1480, duration: 0.4, volume: 0.4 }); }, 240);
    },
    glitch: function () {
      for (var i = 0; i < 5; i++) {
        setTimeout(function () {
          playTone({ type: 'square', freqStart: 200 + Math.random() * 800, duration: 0.05, volume: 0.2 });
        }, i * 50);
      }
    },
    type: function () {
      playTone({ type: 'square', freqStart: 1400 + Math.random() * 200, duration: 0.025, volume: 0.08 });
    },
    swoosh: function () {
      playNoise({ duration: 0.5, filterType: 'highpass', filterFreq: 200, filterEnd: 4000, volume: 0.3 });
    },
    sparkle: function () {
      for (var i = 0; i < 4; i++) {
        setTimeout(function () {
          playTone({ type: 'sine', freqStart: 2000 + Math.random() * 1500, duration: 0.15, volume: 0.15 });
        }, i * 60);
      }
    }
  };

  // ---- Ambient background music (procedural pad) ----
  function startMusic(mood) {
    if (!enabled) return;
    stopMusic();
    ensureRunning();
    if (!ctx) return;

    // Mood-specific chord progressions (root note + 7th + 9th)
    var MOODS = {
      cinematic: { root: 110, type: 'sine', filter: 800 },
      tech:      { root: 130, type: 'triangle', filter: 1200 },
      uplifting: { root: 165, type: 'sine', filter: 1500 },
      dark:      { root: 87,  type: 'sawtooth', filter: 400 },
      calm:      { root: 196, type: 'sine', filter: 1000 }
    };
    var m = MOODS[mood] || MOODS.cinematic;

    // Build 3-oscillator pad
    var freqs = [m.root, m.root * 1.5, m.root * 2.25]; // root, fifth, ninth
    var t = ctx.currentTime;
    freqs.forEach(function (f, i) {
      var osc = ctx.createOscillator();
      osc.type = m.type;
      osc.frequency.value = f;
      // Slight detune for richness
      osc.detune.value = (i - 1) * 8;
      var oscGain = ctx.createGain();
      oscGain.gain.value = 0;
      oscGain.gain.linearRampToValueAtTime(0.15, t + 2);

      // Slow LFO on volume for breathing
      var lfo = ctx.createOscillator();
      lfo.frequency.value = 0.15 + i * 0.05;
      var lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.04;
      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain);

      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = m.filter;
      filter.Q.value = 0.7;

      osc.connect(filter);
      filter.connect(oscGain);
      oscGain.connect(musicGain);
      osc.start(t);
      lfo.start(t);
      activeMusicNodes.push(osc, lfo);
    });

    // Soft kick pulse every 2 seconds (heartbeat feel)
    if (mood !== 'calm') {
      var kickInterval = setInterval(function () {
        if (!enabled || !ctx) { clearInterval(kickInterval); return; }
        playKick();
      }, 2000);
      activeMusicNodes.push({ stop: function () { clearInterval(kickInterval); } });
    }
  }

  function playKick() {
    if (!ctx) return;
    var t = ctx.currentTime;
    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(80, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.2);
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  function stopMusic() {
    activeMusicNodes.forEach(function (n) {
      try { n.stop(); } catch (e) {}
    });
    activeMusicNodes = [];
  }

  // ---- Custom SFX (loaded from /assets/sounds/) ----
  var customSfx = {}; // name → AudioBuffer

  async function registerCustom(name, url) {
    if (!ctx) init();
    if (!ctx) return;
    try {
      var resp = await fetch(url);
      var buf = await resp.arrayBuffer();
      ctx.decodeAudioData(buf, function (decoded) {
        customSfx[name] = decoded;
        console.log('[Sound] custom SFX registered:', name);
      });
    } catch (e) { console.warn('[Sound] failed to load', url, e); }
  }

  function playCustom(name) {
    if (!enabled || !ctx || !customSfx[name]) return false;
    var src = ctx.createBufferSource();
    src.buffer = customSfx[name];
    src.connect(sfxGain);
    src.start(ctx.currentTime);
    return true;
  }

  // ---- Public ----
  global.SwishlySound = {
    enable: function () { enabled = true; ensureRunning(); },
    disable: function () { enabled = false; stopMusic(); },
    isEnabled: function () { return enabled; },
    sfx: function (name) {
      // Try custom first, fall back to synthesized
      if (playCustom(name)) return;
      if (SFX[name]) SFX[name]();
    },
    registerCustom: registerCustom,
    startMusic: startMusic,
    stopMusic: stopMusic,
    setMasterVolume: function (v) { if (masterGain) masterGain.gain.value = v; },
    setMusicVolume: function (v) { if (musicGain) musicGain.gain.value = v; },
    setSfxVolume: function (v) { if (sfxGain) sfxGain.gain.value = v; },
    list: Object.keys(SFX)
  };
})(window);
