(function () {
  'use strict';

  var HANGOVER = (window.HANGOVER = window.HANGOVER || {});

  var state = {
    ctx: null,
    unlocked: false,
    musicEnabled: true,
    sfxEnabled: true,
    mood: null,
    stepIdx: 0,
    nextNoteTime: 0,
    timerId: null,
    masterGain: null,
    musicGain: null,
    musicFilter: null,
    sfxFilter: null,
    sfxGain: null,
    noiseBuffer: null
  };

  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function hasWebAudio() {
    return typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  }

  function ensureContext() {
    if (!hasWebAudio()) return null;
    if (state.ctx) return state.ctx;

    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx = new AC();

    var master = ctx.createGain();
    master.gain.value = 0.85;
    master.connect(ctx.destination);

    // Warm Amiga Paula DAC reconstruction filter (~4.8 kHz)
    var musicFilter = ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 4800;
    musicFilter.Q.value = 0.7;

    var musicGain = ctx.createGain();
    musicGain.gain.value = state.musicEnabled ? 0.22 : 0;

    musicFilter.connect(musicGain);
    musicGain.connect(master);

    var sfxFilter = ctx.createBiquadFilter();
    sfxFilter.type = 'lowpass';
    sfxFilter.frequency.value = 5400;
    var sfxGain = ctx.createGain();
    sfxGain.gain.value = state.sfxEnabled ? 0.32 : 0;
    sfxFilter.connect(sfxGain);
    sfxGain.connect(master);

    // 1-second noise buffer for 16-bit drums & sfx
    var bufLen = Math.floor(ctx.sampleRate * 1.0);
    var noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    var data = noiseBuf.getChannelData(0);
    for (var i = 0; i < bufLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    state.ctx = ctx;
    state.masterGain = master;
    state.musicFilter = musicFilter;
    state.musicGain = musicGain;
    state.sfxFilter = sfxFilter;
    state.sfxGain = sfxGain;
    state.noiseBuffer = noiseBuf;
    return ctx;
  }

  function unlock() {
    var ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    if (!state.unlocked) {
      state.unlocked = true;
      if (state.mood && state.musicEnabled && !state.timerId) {
        startScheduler();
      }
    }
  }

  // 32-step (2-bar) 4-channel tracker patterns
  // null = rest, 0 in drums = rest, 1 = kick, 2 = snare, 3 = closed hat, 4 = open hat
  var TRACKS = {
    title: {
      bpm: 96,
      // Moody, mysterious 1988 Amiga Corruption-inspired intro theme in A minor
      bass: [
        33, null, null, 33, 40, null, 36, null, 33, null, null, 33, 38, null, 40, null,
        29, null, null, 29, 36, null, 33, null, 28, null, null, 28, 35, null, 40, null
      ],
      arp: [
        57, null, 60, null, 64, null, 60, null, 57, null, 60, null, 64, 67, 64, null,
        53, null, 57, null, 60, null, 57, null, 52, null, 56, null, 59, null, 64, null
      ],
      lead: [
        69, null, null, null, null, 72, null, 71, 69, null, null, null, 67, null, 64, null,
        65, null, null, null, null, 69, null, 67, 64, null, null, 59, 64, null, null, null
      ],
      drums: [
        1, 0, 3, 0, 0, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 4,
        1, 0, 3, 0, 0, 0, 3, 0, 2, 0, 3, 1, 2, 0, 4, 0
      ]
    },
    hangover: {
      bpm: 88,
      // Moody Amiga noir detective groove in D minor
      bass: [
        38, null, null, 38, null, 41, null, 45, 38, null, null, 38, null, 36, null, 33,
        34, null, null, 34, null, 38, null, 41, 33, null, null, 33, null, 36, null, 33
      ],
      arp: [
        50, 53, 57, 53, 50, 53, 57, 53, 50, 53, 57, 53, 48, 52, 55, 52,
        46, 50, 53, 50, 46, 50, 53, 50, 45, 49, 52, 49, 45, 48, 52, 48
      ],
      lead: [
        62, null, null, null, 65, null, 64, null, 62, null, null, 60, 57, null, null, null,
        58, null, null, null, 60, null, 58, null, 57, null, 55, null, 57, null, null, null
      ],
      drums: [
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 1, 2, 0, 3, 3,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 3, 1, 0, 2, 0, 4, 0
      ]
    },
    hq_chaos: {
      bpm: 116,
      // Lively Amiga funk-rock / flatshare energy in E minor
      bass: [
        40, null, 40, null, 43, null, 40, null, 45, null, 47, null, 43, null, 40, null,
        36, null, 36, null, 38, null, 40, null, 35, null, 35, 38, 35, null, 47, null
      ],
      arp: [
        52, 55, 59, 55, 52, 55, 59, 55, 57, 60, 64, 60, 55, 59, 62, 59,
        48, 52, 55, 52, 50, 54, 57, 54, 47, 51, 54, 51, 47, 54, 59, 54
      ],
      lead: [
        64, null, 67, 64, null, 62, 64, null, 69, null, 67, null, 64, 62, 59, null,
        60, null, 64, 60, null, 62, 60, 59, 59, null, 62, null, 66, null, 62, null
      ],
      drums: [
        1, 3, 3, 1, 2, 3, 1, 3, 1, 3, 3, 1, 2, 3, 4, 3,
        1, 3, 3, 1, 2, 3, 1, 3, 1, 3, 2, 3, 1, 2, 2, 4
      ]
    },
    street: {
      bpm: 104,
      // Wistful Sunday-morning Midlands high street in G major / E minor
      bass: [
        43, null, 43, null, 50, null, 43, null, 40, null, 40, null, 47, null, 40, null,
        36, null, 36, null, 43, null, 36, null, 38, null, 38, null, 45, null, 38, null
      ],
      arp: [
        55, 59, 62, 59, 55, 59, 62, 59, 52, 55, 59, 55, 52, 55, 59, 55,
        48, 52, 55, 52, 48, 52, 55, 52, 50, 54, 57, 54, 50, 54, 57, 54
      ],
      lead: [
        67, null, 66, null, 62, null, null, null, 64, null, 62, null, 59, null, null, null,
        60, null, 64, null, 67, null, 64, null, 62, null, null, 60, 62, null, null, null
      ],
      drums: [
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 1, 2, 0, 3, 0,
        1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 3, 4, 0
      ]
    },
    tension: {
      bpm: 128,
      // Eerie pulsing minor bass + tight hats (Toilet / Slug / Pig Warning)
      bass: [
        33, 33, null, 33, 34, 33, null, 33, 33, 33, null, 33, 36, 34, 33, null,
        33, 33, null, 33, 34, 33, null, 33, 38, null, 36, null, 34, null, 33, null
      ],
      arp: [
        57, null, 58, null, 60, null, 58, null, 57, null, 58, null, 64, null, 60, null,
        57, null, 58, null, 60, null, 64, null, 65, null, 64, null, 60, null, 58, null
      ],
      lead: [
        null, null, null, null, 69, null, null, null, null, null, null, null, 70, null, 69, null,
        null, null, null, null, 64, null, null, null, 65, null, 64, null, 60, null, null, null
      ],
      drums: [
        1, 3, 3, 3, 1, 3, 3, 3, 1, 3, 2, 3, 1, 3, 3, 4,
        1, 3, 3, 3, 1, 3, 3, 3, 1, 3, 2, 3, 1, 2, 3, 4
      ]
    },
    nearly_cured: {
      bpm: 120,
      // Uplifting Gladiator-tinged heroic 16-bit march in C major / A minor
      bass: [
        36, null, 36, 43, 36, null, 43, null, 33, null, 33, 40, 33, null, 40, null,
        41, null, 41, 48, 41, null, 48, null, 43, null, 43, 50, 43, null, 38, 43
      ],
      arp: [
        48, 52, 55, 60, 55, 52, 48, 55, 45, 48, 52, 57, 52, 48, 45, 52,
        53, 57, 60, 65, 60, 57, 53, 60, 55, 59, 62, 67, 62, 59, 55, 59
      ],
      lead: [
        60, null, 64, null, 67, null, null, 64, 69, null, 67, null, 64, null, null, null,
        65, null, 69, null, 72, null, 69, null, 67, null, 64, null, 62, null, 67, null
      ],
      drums: [
        1, 0, 3, 1, 2, 0, 3, 0, 1, 3, 1, 0, 2, 0, 3, 3,
        1, 0, 3, 1, 2, 0, 3, 0, 1, 3, 2, 1, 2, 2, 4, 0
      ]
    },
    death: {
      bpm: 76,
      // Slow graveyard drone after funeral cadence
      bass: [
        36, null, null, null, null, null, null, null, 31, null, null, null, null, null, null, null,
        32, null, null, null, null, null, null, null, 31, null, null, null, null, null, null, null
      ],
      arp: [
        48, null, null, null, 51, null, null, null, 43, null, null, null, 47, null, null, null,
        44, null, null, null, 48, null, null, null, 43, null, null, null, null, null, null, null
      ],
      lead: [
        60, null, null, null, 60, null, 60, null, 60, null, null, null, 63, null, 62, null,
        62, null, 60, null, 60, null, 59, null, 60, null, null, null, null, null, null, null
      ],
      drums: [
        1, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0,
        1, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0
      ]
    },
    victory: {
      bpm: 124,
      // Triumphant 16-bit major fanfare + shimmering arpeggios in G major
      bass: [
        43, null, 43, 50, 43, null, 50, null, 40, null, 40, 47, 40, null, 47, null,
        48, null, 48, 55, 48, null, 55, null, 50, null, 50, 57, 50, 47, 45, 50
      ],
      arp: [
        55, 59, 62, 67, 62, 59, 55, 62, 52, 55, 59, 64, 59, 55, 52, 59,
        60, 64, 67, 72, 67, 64, 60, 67, 62, 66, 69, 74, 69, 66, 62, 69
      ],
      lead: [
        67, null, 71, null, 74, null, 79, null, 76, null, 74, null, 71, null, null, null,
        72, null, 76, null, 79, null, 76, null, 74, null, 71, null, 74, null, null, null
      ],
      drums: [
        1, 3, 3, 1, 2, 3, 1, 3, 1, 3, 3, 1, 2, 3, 4, 3,
        1, 3, 3, 1, 2, 3, 1, 3, 1, 3, 2, 3, 1, 2, 4, 3
      ]
    }
  };

  function connectPanned(ctx, node, panVal, dest) {
    if (typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = panVal;
      node.connect(p);
      p.connect(dest);
    } else {
      node.connect(dest);
    }
  }

  function triggerChannelNote(ctx, time, freq, dur, wave, vol, pan, useVibrato) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);

    if (useVibrato) {
      var lfo = ctx.createOscillator();
      var lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(5.5, time);
      lfoGain.gain.setValueAtTime(freq * 0.008, time);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(time);
      lfo.stop(time + dur + 0.02);
    }

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(gain);
    connectPanned(ctx, gain, pan, state.musicFilter);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  function triggerDrum(ctx, time, kind) {
    if (!kind || !state.noiseBuffer) return;

    if (kind === 1) {
      // 16-bit Paula Kick
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(135, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
      g.gain.setValueAtTime(0.55, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      osc.connect(g);
      connectPanned(ctx, g, 0, state.musicFilter);
      osc.start(time);
      osc.stop(time + 0.13);
    } else if (kind === 2) {
      // 16-bit Snare (noise + body)
      var src = ctx.createBufferSource();
      src.buffer = state.noiseBuffer;
      var hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1800;
      var sg = ctx.createGain();
      sg.gain.setValueAtTime(0.28, time);
      sg.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
      src.connect(hp);
      hp.connect(sg);
      connectPanned(ctx, sg, -0.15, state.musicFilter);
      src.start(time);
      src.stop(time + 0.12);

      var bOsc = ctx.createOscillator();
      var bg = ctx.createGain();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(190, time);
      bOsc.frequency.exponentialRampToValueAtTime(95, time + 0.06);
      bg.gain.setValueAtTime(0.22, time);
      bg.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
      bOsc.connect(bg);
      connectPanned(ctx, bg, -0.15, state.musicFilter);
      bOsc.start(time);
      bOsc.stop(time + 0.08);
    } else {
      // Closed (3) or Open (4) Hi-Hat
      var hSrc = ctx.createBufferSource();
      hSrc.buffer = state.noiseBuffer;
      var bhp = ctx.createBiquadFilter();
      bhp.type = 'highpass';
      bhp.frequency.value = 5000;
      var hg = ctx.createGain();
      var dur = kind === 4 ? 0.14 : 0.04;
      hg.gain.setValueAtTime(kind === 4 ? 0.16 : 0.11, time);
      hg.gain.exponentialRampToValueAtTime(0.001, time + dur);
      hSrc.connect(bhp);
      bhp.connect(hg);
      connectPanned(ctx, hg, 0.35, state.musicFilter);
      hSrc.start(time);
      hSrc.stop(time + dur + 0.01);
    }
  }

  function scheduleStep(stepTime) {
    var ctx = state.ctx;
    var track = TRACKS[state.mood || 'hangover'] || TRACKS.hangover;
    var idx = state.stepIdx % 32;
    var stepDur = 60 / track.bpm / 4;

    var bassNote = track.bass[idx];
    if (bassNote !== null && bassNote !== undefined) {
      triggerChannelNote(ctx, stepTime, midiToHz(bassNote), stepDur * 1.7, 'sawtooth', 0.30, -0.45, false);
    }

    var arpNote = track.arp[idx];
    if (arpNote !== null && arpNote !== undefined) {
      triggerChannelNote(ctx, stepTime, midiToHz(arpNote), stepDur * 0.85, 'triangle', 0.24, 0.35, false);
    }

    var leadNote = track.lead[idx];
    if (leadNote !== null && leadNote !== undefined) {
      triggerChannelNote(ctx, stepTime, midiToHz(leadNote), stepDur * 2.4, 'square', 0.14, 0.65, true);
    }

    var drumKind = track.drums[idx];
    if (drumKind) {
      triggerDrum(ctx, stepTime, drumKind);
    }

    state.stepIdx = (state.stepIdx + 1) % 32;
  }

  function schedulerTick() {
    if (!state.ctx || !state.musicEnabled || !state.unlocked) return;
    var track = TRACKS[state.mood || 'hangover'] || TRACKS.hangover;
    var stepDur = 60 / track.bpm / 4;
    while (state.nextNoteTime < state.ctx.currentTime + 0.12) {
      scheduleStep(state.nextNoteTime);
      state.nextNoteTime += stepDur;
    }
  }

  function startScheduler() {
    if (!state.ctx || state.timerId) return;
    state.nextNoteTime = state.ctx.currentTime + 0.05;
    state.timerId = setInterval(schedulerTick, 40);
  }

  function stopScheduler() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function setMood(mood) {
    if (!TRACKS[mood]) mood = 'hangover';
    if (state.mood === mood) return;
    state.mood = mood;
    state.stepIdx = 0;
    if (state.ctx && state.unlocked && state.musicEnabled) {
      state.nextNoteTime = state.ctx.currentTime + 0.05;
      if (!state.timerId) startScheduler();
    }
  }

  function sfxTone(ctx, time, freqStart, freqEnd, dur, wave, vol) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = wave || 'square';
    osc.frequency.setValueAtTime(freqStart, time);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), time + dur);
    }
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol || 0.25, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g);
    g.connect(state.sfxFilter);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  function playSfx(name) {
    if (!state.sfxEnabled) return;
    var ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    var now = ctx.currentTime + 0.005;

    if (name === 'step') {
      sfxTone(ctx, now, 140, 55, 0.065, 'triangle', 0.25);
    } else if (name === 'picture') {
      sfxTone(ctx, now, 300, 300, 0.03, 'square', 0.12);
      sfxTone(ctx, now + 0.045, 420, 420, 0.03, 'square', 0.12);
      sfxTone(ctx, now + 0.09, 560, 560, 0.03, 'square', 0.12);
      sfxTone(ctx, now + 0.135, 740, 740, 0.04, 'square', 0.14);
    } else if (name === 'pickup') {
      sfxTone(ctx, now, 659.25, 659.25, 0.07, 'triangle', 0.28);
      sfxTone(ctx, now + 0.075, 880.0, 880.0, 0.12, 'triangle', 0.30);
    } else if (name === 'score') {
      sfxTone(ctx, now, 523.25, 523.25, 0.07, 'square', 0.18);
      sfxTone(ctx, now + 0.07, 659.25, 659.25, 0.07, 'square', 0.18);
      sfxTone(ctx, now + 0.14, 783.99, 783.99, 0.07, 'square', 0.18);
      sfxTone(ctx, now + 0.21, 1046.5, 1046.5, 0.18, 'square', 0.22);
    } else if (name === 'sms') {
      // Mid-2000s Nokia double-beep
      sfxTone(ctx, now, 987.77, 987.77, 0.065, 'square', 0.20);
      sfxTone(ctx, now + 0.08, 1174.66, 1174.66, 0.065, 'square', 0.20);
      sfxTone(ctx, now + 0.22, 987.77, 987.77, 0.065, 'square', 0.20);
      sfxTone(ctx, now + 0.30, 1174.66, 1174.66, 0.10, 'square', 0.20);
    } else if (name === 'talk') {
      sfxTone(ctx, now, 240, 290, 0.045, 'triangle', 0.18);
    } else if (name === 'menu') {
      sfxTone(ctx, now, 1100, 900, 0.022, 'square', 0.10);
    } else if (name === 'error') {
      sfxTone(ctx, now, 115, 85, 0.12, 'sawtooth', 0.20);
    } else if (name === 'oink_death') {
      // Pig snort bend + crunch
      sfxTone(ctx, now, 220, 340, 0.11, 'sawtooth', 0.30);
      sfxTone(ctx, now + 0.13, 280, 110, 0.18, 'sawtooth', 0.32);
      if (state.noiseBuffer) {
        var nSrc = ctx.createBufferSource();
        nSrc.buffer = state.noiseBuffer;
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1200;
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.28, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        nSrc.connect(lp);
        lp.connect(ng);
        ng.connect(state.sfxFilter);
        nSrc.start(now);
        nSrc.stop(now + 0.25);
      }
    } else if (name === 'cook') {
      if (state.noiseBuffer) {
        var cSrc = ctx.createBufferSource();
        cSrc.buffer = state.noiseBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2600;
        var cg = ctx.createGain();
        cg.gain.setValueAtTime(0.20, now);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        cSrc.connect(bp);
        bp.connect(cg);
        cg.connect(state.sfxFilter);
        cSrc.start(now);
        cSrc.stop(now + 0.26);
      }
      sfxTone(ctx, now + 0.25, 783.99, 783.99, 0.16, 'triangle', 0.30);
    } else if (name === 'shave') {
      sfxTone(ctx, now, 105, 98, 0.22, 'sawtooth', 0.24);
      sfxTone(ctx, now, 210, 196, 0.22, 'square', 0.12);
    } else if (name === 'cash') {
      sfxTone(ctx, now, 180, 110, 0.04, 'triangle', 0.22);
      sfxTone(ctx, now + 0.055, 1318.5, 1318.5, 0.10, 'triangle', 0.26);
      sfxTone(ctx, now + 0.13, 1975.5, 1975.5, 0.22, 'triangle', 0.28);
    } else if (name === 'hurt') {
      // Punchy 16-bit impact crunch + downward buzz so HP loss is unmistakable
      sfxTone(ctx, now, 340, 92, 0.16, 'square', 0.48);
      sfxTone(ctx, now, 210, 52, 0.22, 'sawtooth', 0.52);
      sfxTone(ctx, now + 0.05, 155, 48, 0.18, 'square', 0.34);
      if (state.noiseBuffer) {
        var hrtSrc = ctx.createBufferSource();
        hrtSrc.buffer = state.noiseBuffer;
        var hlp = ctx.createBiquadFilter();
        hlp.type = 'bandpass';
        hlp.frequency.value = 1350;
        hlp.Q.value = 0.8;
        var hrtG = ctx.createGain();
        hrtG.gain.setValueAtTime(0.46, now);
        hrtG.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        hrtSrc.connect(hlp);
        hlp.connect(hrtG);
        hrtG.connect(state.sfxFilter);
        hrtSrc.start(now);
        hrtSrc.stop(now + 0.18);
      }
    } else if (name === 'heal') {
      // Bright, happy rising 16-bit Amiga recovery chime (C5 -> E5 -> G5 -> C6 -> E6)
      sfxTone(ctx, now, 523.25, 523.25, 0.075, 'triangle', 0.46);
      sfxTone(ctx, now, 1046.5, 1046.5, 0.06, 'square', 0.18);
      sfxTone(ctx, now + 0.07, 659.25, 659.25, 0.075, 'triangle', 0.46);
      sfxTone(ctx, now + 0.07, 1318.51, 1318.51, 0.06, 'square', 0.18);
      sfxTone(ctx, now + 0.14, 783.99, 783.99, 0.08, 'triangle', 0.48);
      sfxTone(ctx, now + 0.14, 1567.98, 1567.98, 0.065, 'square', 0.18);
      sfxTone(ctx, now + 0.21, 1046.5, 1046.5, 0.11, 'triangle', 0.50);
      sfxTone(ctx, now + 0.21, 1318.51, 1318.51, 0.20, 'square', 0.24);
      sfxTone(ctx, now + 0.28, 1318.51, 1318.51, 0.22, 'triangle', 0.46);
    }
  }

  function toggleMusic() {
    state.musicEnabled = !state.musicEnabled;
    if (state.musicGain && state.ctx) {
      state.musicGain.gain.setValueAtTime(state.musicEnabled ? 0.22 : 0, state.ctx.currentTime);
    }
    if (state.musicEnabled) {
      unlock();
      if (state.mood && !state.timerId) startScheduler();
    } else {
      stopScheduler();
    }
    return state.musicEnabled;
  }

  function toggleSfx() {
    state.sfxEnabled = !state.sfxEnabled;
    if (state.sfxGain && state.ctx) {
      state.sfxGain.gain.setValueAtTime(state.sfxEnabled ? 0.32 : 0, state.ctx.currentTime);
    }
    return state.sfxEnabled;
  }

  function toggleMute() {
    var anyOn = state.musicEnabled || state.sfxEnabled;
    var next = !anyOn;
    state.musicEnabled = next;
    state.sfxEnabled = next;
    if (state.musicGain && state.ctx) {
      state.musicGain.gain.setValueAtTime(next ? 0.22 : 0, state.ctx.currentTime);
    }
    if (state.sfxGain && state.ctx) {
      state.sfxGain.gain.setValueAtTime(next ? 0.32 : 0, state.ctx.currentTime);
    }
    if (next) {
      unlock();
      if (state.mood && !state.timerId) startScheduler();
    } else {
      stopScheduler();
    }
    return next;
  }

  function getMoodForState(gameState) {
    if (!gameState) return 'hangover';
    if (gameState.phase === 'title') return 'title';
    if (gameState.dead) return 'death';
    if (gameState.won) return 'victory';

    var req = ['fan', 'duvet', 'powerade', 'beans_on_toast'];
    var haveCount = 0;
    var staged = (gameState.roomItems && gameState.roomItems.seans_room) || [];
    var inv = gameState.inventory || [];
    for (var i = 0; i < req.length; i++) {
      if (inv.indexOf(req[i]) !== -1 || staged.indexOf(req[i]) !== -1) {
        haveCount += 1;
      }
    }
    if (haveCount >= 4 || (gameState.location === 'seans_room' && haveCount >= 3)) {
      return 'nearly_cured';
    }

    if (
      (typeof gameState.hp === 'number' && gameState.hp <= 30) ||
      gameState.location === 'toilet' ||
      gameState.location === 'bathroom' ||
      gameState.location === 'the_albany' ||
      gameState.location === 'albany_gents' ||
      (gameState.flags && gameState.flags.pigWarnings >= 1)
    ) {
      return 'tension';
    }

    if (
      gameState.location === 'broomfield_road' ||
      gameState.location === 'outside_alcobox' ||
      gameState.location === 'alcobox' ||
      gameState.location === 'outside_catch' ||
      gameState.location === 'catch_of_the_day'
    ) {
      return 'street';
    }

    if (
      gameState.location === 'living_room' ||
      gameState.location === 'greenys_room' ||
      gameState.location === 'marcs_room' ||
      gameState.location === 'stus_room'
    ) {
      return 'hq_chaos';
    }

    return 'hangover';
  }

  HANGOVER.AUDIO = {
    unlock: unlock,
    setMood: setMood,
    playSfx: playSfx,
    toggleMusic: toggleMusic,
    toggleSfx: toggleSfx,
    toggleMute: toggleMute,
    getMoodForState: getMoodForState,
    isMusicEnabled: function () { return state.musicEnabled; },
    isSfxEnabled: function () { return state.sfxEnabled; },
    getCurrentMood: function () { return state.mood; }
  };
})();