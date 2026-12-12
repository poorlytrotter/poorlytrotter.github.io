(function () {
  'use strict';

  var HANGOVER = (window.HANGOVER = window.HANGOVER || {});
  var SAVE_SLOTS_KEY = 'poorly_trotter_slots_v1';
  var LEGACY_SAVE_KEY = 'poorly_trotter_save_v4';

  function T(path, vars) { return HANGOVER.T ? HANGOVER.T(path, vars) : ''; }
  function TS(path) { return HANGOVER.TS ? HANGOVER.TS(path) : undefined; }

  function cloneState(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatClock(moves) {
    var total = (11 * 60 + 42 + (moves || 0)) % (24 * 60);
    var h24 = Math.floor(total / 60);
    var m = total % 60;
    var ampm = h24 >= 12 ? T('commands.sys.pm') : T('commands.sys.am');
    var h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ampm;
  }

  function formatHpBar(hp) {
    var safe = Math.max(0, Math.min(100, hp || 0));
    var filled = Math.round(safe / 10);
    var bar = '';
    for (var i = 0; i < 10; i++) {
      bar += i < filled ? '#' : '.';
    }
    return T('ui.topBar.hpLabel') + ' [' + bar + '] ' + safe;
  }

  function formatDuration(ms) {
    var totalSec = Math.max(1, Math.round((ms || 0) / 1000));
    var mins = Math.floor(totalSec / 60);
    var secs = totalSec % 60;
    if (mins === 0) return T('commands.sys.durSec', { s: secs });
    return T('commands.sys.durMinSec', { m: mins, s: (secs < 10 ? '0' : '') + secs });
  }

  function createInitialState(seedInput) {
    var runCfg = HANGOVER.createRunConfig(seedInput);
    var roomItems = {
      kitchen: ['mobile', 'beans'],
      marcs_room: ['fan'],
      the_albany: ['albany_fiver']
    };

    if (!roomItems[runCfg.paracetamolRoom]) roomItems[runCfg.paracetamolRoom] = [];
    roomItems[runCfg.paracetamolRoom].push('paracetamol');

    return {
      phase: 'playing',
      location: 'kitchen',
      hp: HANGOVER.CONFIG.startHp,
      maxHp: HANGOVER.CONFIG.maxHp,
      runConfig: runCfg,
      visitedRooms: { kitchen: true },
      activeDialog: null,
      pendingActionScene: null,
      inventory: [],
      roomItems: roomItems,
      flags: {
        beansMade: false,
        beansRingPullBroken: false,
        beansOpened: false,
        beansCooked: false,
        toastInToaster: false,
        stellaTaken: false,
        stellaGivenToGreeny: false,
        f1Won: false,
        duvetGiven: false,
        harveyStage: 0,
        harveyShaved: false,
        marcShaved: false,
        openerGiven: false,
        openerTaken: false,
        fiverGiven: false,
        albanyFiverTaken: false,
        breadBought: false,
        chipsBought: false,
        toastActionDone: false,
        poweradeBought: false,
        milkshakeBought: false,
        shopHealBought: false,
        kitchenTapUsed: false,
        bathTapUsed: false,
        bathWashUsed: false,
        albanyGentsTapUsed: false,
        toffeeFound: false,
        toffeeTaken: false,
        stuWrenchGiven: false,
        danHasWrench: false,
        cupboardOpened: false,
        openCrispsTaken: false,
        sealedCrispsOpened: false,
        tonyInKitchen: false,
        openCrispsEaten: false,
        kimTeaUsed: false,
        jimHealUsed: false,
        jackWaterUsed: false,
        steCalls: 0,
        steRoastCount: 0,
        scoredDuvet: false,
        scoredFan: false,
        scoredBeans: false,
        scoredPowerade: false,
        scoredMilkshake: false,
        scoredWin: false,
        pigWarnings: 0,
        tomHintCount: 0
      },
      money: 0,
      score: 0,
      bonusScore: 0,
      moves: 0,
      deaths: 0,
      dead: false,
      won: false,
      deathId: null,
      activeImage: 'assets/img/kitchen.png',
      activeCaption: 'KITCHEN',
      pictureOpen: true,
      stats: {
        startedAtMs: Date.now(),
        endedAtMs: null,
        damageEvents: 0,
        totalDamageTaken: 0,
        totalHealed: 0,
        lowestHp: HANGOVER.CONFIG.startHp,
        npcsSpoken: {},
        dialogTopicsSeen: {},
        hazardsHit: {}
      }
    };
  }

  function getRoom(state) {
    return HANGOVER.ROOMS[state.location];
  }

  function hasItem(state, id) {
    return state.inventory.indexOf(id) !== -1;
  }

  function roomHasItem(state, roomId, id) {
    var list = state.roomItems[roomId] || [];
    return list.indexOf(id) !== -1;
  }

  function hasOrStaged(state, id) {
    return hasItem(state, id) || roomHasItem(state, 'seans_room', id);
  }

  function addItemToInventory(state, id) {
    if (!hasItem(state, id)) state.inventory.push(id);
  }

  function removeItemFromInventory(state, id) {
    state.inventory = state.inventory.filter(function (item) {
      return item !== id;
    });
  }

  function addItemToRoom(state, roomId, id) {
    if (!state.roomItems[roomId]) state.roomItems[roomId] = [];
    if (state.roomItems[roomId].indexOf(id) === -1) state.roomItems[roomId].push(id);
  }

  function removeItemFromRoom(state, roomId, id) {
    if (!state.roomItems[roomId]) return;
    state.roomItems[roomId] = state.roomItems[roomId].filter(function (item) {
      return item !== id;
    });
  }

  function matchItemId(query, candidateIds) {
    if (!query) return null;
    var q = query.toLowerCase().trim();
    for (var i = 0; i < candidateIds.length; i++) {
      var item = HANGOVER.ITEMS[candidateIds[i]];
      if (!item) continue;
      if (item.id === q || item.name.toLowerCase() === q) return item.id;
      for (var a = 0; a < item.aliases.length; a++) {
        if (item.aliases[a] === q) return item.id;
      }
    }
    for (var j = 0; j < candidateIds.length; j++) {
      var item2 = HANGOVER.ITEMS[candidateIds[j]];
      if (!item2) continue;
      if (item2.name.toLowerCase().indexOf(q) !== -1) return item2.id;
      for (var b = 0; b < item2.aliases.length; b++) {
        if (q.indexOf(item2.aliases[b]) !== -1 || item2.aliases[b].indexOf(q) !== -1) {
          return item2.id;
        }
      }
    }
    return null;
  }

  function npcsInRoom(roomId) {
    var map = {
      living_room: ['wez', 'jamie'],
      marcs_room: ['marc'],
      greenys_room: ['greeny'],
      bathroom: ['tom_lindsay'],
      shower: ['kim'],
      stus_room: ['stu'],
      broomfield_road: ['dan', 'tony'],
      outside_alcobox: ['little_jack'],
      alcobox: ['jim'],
      catch_of_the_day: ['chippy_boss'],
      the_albany: ['harvey'],
      albany_gents: ['harvey']
    };
    return map[roomId] || [];
  }

  function matchNpcId(query, roomId) {
    if (!query) return null;
    var q = query.toLowerCase().trim();
    var here = npcsInRoom(roomId);
    for (var i = 0; i < here.length; i++) {
      var npc = HANGOVER.NPCS[here[i]];
      if (!npc) continue;
      if (npc.id === q || npc.name.toLowerCase() === q) return npc.id;
      for (var a = 0; a < npc.aliases.length; a++) {
        if (npc.aliases[a] === q || q.indexOf(npc.aliases[a]) !== -1) return npc.id;
      }
    }
    return null;
  }

  function getRoomImage(state, locOverride) {
    if (!locOverride) {
      if (state.dead) return HANGOVER.CONFIG.ripImage;
      if (state.won) return HANGOVER.CONFIG.winImage;
    }
    var loc = locOverride || state.location;
    if (loc === 'kitchen' && state.flags && state.flags.tonyInKitchen) {
      return 'assets/img/kitchen_tony.png';
    }
    if (loc === 'kitchen' && state.flags && state.flags.cupboardOpened) {
      return 'assets/img/kitchen_open.png';
    }
    if (loc === 'marcs_room' && state.flags && state.flags.marcShaved) {
      return 'assets/img/marcs_room_bald.png';
    }
    if (loc === 'greenys_room' && state.flags && state.flags.duvetGiven) {
      return 'assets/img/greenys_room_noduv.png';
    }
    if (loc === 'stus_room' && state.flags && state.flags.stuWrenchGiven) {
      return 'assets/img/stus_room_nowrench.png';
    }
    if (loc === 'the_albany' && state.flags && state.flags.harveyShaved) {
      return 'assets/img/the_albany_noclippers.png';
    }
    var room = HANGOVER.ROOMS ? HANGOVER.ROOMS[loc] : getRoom(state);
    return room ? room.image : null;
  }

  function syncRoomPicture(state) {
    var room = getRoom(state);
    var img = getRoomImage(state);
    if (img) {
      state.activeImage = img;
      state.activeCaption = (room && (room.caption || room.shortName)) || '';
      state.pictureOpen = true;
    } else {
      state.activeImage = null;
      state.activeCaption = null;
      state.pictureOpen = false;
    }
  }

  function buildLookOutputs(state) {
    var room = getRoom(state);
    return [{ type: 'text', text: room.desc(state) }];
  }

  function applyDamage(state, hazardId, opts) {
    opts = opts || {};
    var h = HANGOVER.HAZARDS[hazardId];
    if (!h) {
      return { fatal: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.genericOuch') }] };
    }

    state.hp = Math.max(0, state.hp - h.damage);
    state.stats.damageEvents += 1;
    state.stats.totalDamageTaken += h.damage;
    if (state.hp < state.stats.lowestHp) state.stats.lowestHp = state.hp;
    state.stats.hazardsHit[hazardId] = true;
    if (!opts.keepDialog) {
      state.activeDialog = null;
    }

    if (state.hp > 0) {
      var msgText = opts.customText
        ? T('commands.insultHit', { customText: opts.customText, dmg: h.damage, hp: state.hp, maxHp: state.maxHp })
        : T('commands.normalHit', { hitText: h.hitText, hp: state.hp, maxHp: state.maxHp });
      var outs = [{ type: 'hurt', text: msgText }];
      if (hazardId === 'tony_crisps') {
        state.flags.cupboardOpened = true;
        state.flags.sealedCrispsOpened = true;
        state.flags.tonyInKitchen = true;
        syncRoomPicture(state);
        outs.push({
          type: 'alert',
          speakerId: 'tony_kitchen',
          speakerName: T('ui.chat.tonyFuriousSpeaker'),
          text: T('commands.tonyAlertQuote')
        });
      }
      return {
        fatal: false,
        sfx: ['hurt'],
        outputs: outs
      };
    }

    state.activeDialog = null;
    state.deaths += 1;
    state.dead = true;
    state.deathId = hazardId;
    state.stats.endedAtMs = Date.now();
    state.activeImage = HANGOVER.CONFIG.ripImage;
    state.activeCaption = T('commands.deathCaption');
    state.pictureOpen = true;

    var deathReport = computeFinalReport(state);
    return {
      fatal: true,
      sfx: ['oink_death'],
      outputs: [
        {
          type: 'death',
          text: T('commands.deathEntry', { fatalText: h.fatalText, epitaph: h.epitaph })
        },
        {
          type: 'report',
          report: deathReport,
          text: deathReport.text
        }
      ]
    };
  }

  function applyHeal(state, amount, label) {
    var before = state.hp;
    state.hp = Math.min(state.maxHp, state.hp + amount);
    var gained = state.hp - before;
    state.stats.totalHealed += gained;
    return T('commands.healBadge', { label: label, gained: gained, hp: state.hp, maxHp: state.maxHp });
  }

  function grabOrEatReadySalted(state, preferEat) {
    state.flags.cupboardOpened = true;
    syncRoomPicture(state);
    if (hasItem(state, 'ready_salted') && preferEat) {
      removeItemFromInventory(state, 'ready_salted');
      state.flags.openCrispsEaten = true;
      return {
        state: state,
        recordUndo: true,
        sfx: ['heal'],
        outputs: [{ type: 'text', text: T('commands.readySalted.eatHeld', { healLine: applyHeal(state, 20, HANGOVER.ITEMS.ready_salted.name) }) }]
      };
    }
    if (state.location === 'kitchen' && !state.flags.openCrispsTaken) {
      state.flags.openCrispsTaken = true;
      if (preferEat || state.hp < state.maxHp) {
        state.flags.openCrispsEaten = true;
        return {
          state: state,
          recordUndo: true,
          sfx: ['heal'],
          outputs: [{ type: 'text', text: T('commands.readySalted.grabAndEat', { healLine: applyHeal(state, 20, HANGOVER.ITEMS.ready_salted.name) }) }]
        };
      }
      addItemToInventory(state, 'ready_salted');
      return {
        state: state,
        recordUndo: true,
        sfx: ['pickup'],
        outputs: [{ type: 'text', text: T('commands.readySalted.grabPocket') }]
      };
    }
    if (hasItem(state, 'ready_salted')) {
      return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.readySalted.alreadyHeld') }] };
    }
    return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.readySalted.empty') }] };
  }

  function computeFinalReport(state) {
    var nowMs = (state.stats && state.stats.endedAtMs) || Date.now();
    var startMs = (state.stats && state.stats.startedAtMs) || nowMs;
    var elapsedText = formatDuration(Math.max(1000, nowMs - startMs));

    var roomsVisited = Object.keys(state.visitedRooms || {}).length;
    var totalRooms = Object.keys(HANGOVER.ROOMS).length;

    var castSpoken = Object.keys((state.stats && state.stats.npcsSpoken) || {}).length;
    if (state.flags && state.flags.tomHintCount > 0) castSpoken += 1;
    var totalCast = 15; // 13 physical NPCs + Tom Kay SMS + Ste mobile

    var coreFound = 0;
    var req = ['fan', 'duvet', 'powerade', 'beans_on_toast'];
    for (var i = 0; i < req.length; i++) {
      if (hasOrStaged(state, req[i])) coreFound += 1;
    }
    var corePart = state.won ? 70 : Math.round((coreFound / 4) * 56);
    var bonusPart = hasOrStaged(state, 'mars_milkshake') ? 10 : 0;
    var roomPart = Math.round((Math.min(roomsVisited, totalRooms) / totalRooms) * 10);
    var castPart = Math.round((Math.min(castSpoken, totalCast) / totalCast) * 10);
    var completionPct = Math.min(100, corePart + bonusPart + roomPart + castPart);

    var dmgEvents = state.stats ? state.stats.damageEvents : 0;
    var dmgTaken = state.stats ? state.stats.totalDamageTaken : 0;
    var totalHealed = state.stats ? state.stats.totalHealed : 0;
    var lowestHp = state.stats ? state.stats.lowestHp : state.hp;
    var hintsUsed = state.flags ? state.flags.tomHintCount : 0;

    var rating = completionPct;
    if (state.won) rating += 4;
    if (state.hp >= 85) rating += 6;
    else if (state.hp >= 60) rating += 4;
    else if (state.hp >= 40) rating += 2;
    if (dmgEvents === 0) rating += 5;
    else if (dmgEvents <= 3) rating += 2;
    rating -= state.deaths * 12;
    rating -= Math.max(0, dmgEvents - 3) * 2;
    rating -= Math.floor(Math.max(0, dmgTaken - 45) / 20);
    rating -= hintsUsed * 5;
    if (hintsUsed > 0 || state.deaths > 0 || !hasOrStaged(state, 'mars_milkshake')) {
      rating = Math.min(rating, 99);
    }
    if (!state.won) {
      rating = Math.min(rating, 45);
    } else if (state.deaths <= 1) {
      rating = Math.max(34, rating);
    }
    rating = Math.max(0, Math.min(115, rating));

    var grade = 'F';
    if (rating >= 100) grade = 'A+';
    else if (rating >= 88) grade = 'A';
    else if (rating >= 75) grade = 'B';
    else if (rating >= 62) grade = 'C';
    else if (rating >= 48) grade = 'D';
    else if (rating >= 34) grade = 'E';
    var verdict = T('ui.report.verdicts.' + grade);

    var header = state.dead ? T('ui.report.headerDead') : T('ui.report.headerWin');
    var repVars = {
      header: header,
      grade: grade,
      verdict: verdict,
      completionPct: completionPct,
      totalScore: state.score + state.bonusScore,
      bonusNote: state.bonusScore > 0 ? T('ui.report.bonusNote', { bonus: state.bonusScore }) : '',
      elapsedText: elapsedText,
      moves: state.moves,
      clock: formatClock(state.moves),
      hp: state.hp,
      maxHp: state.maxHp,
      lowestHp: lowestHp,
      dmgTaken: dmgTaken,
      dmgEvents: dmgEvents,
      incidentWord: dmgEvents === 1 ? T('ui.report.incidentSingular') : T('ui.report.incidentPlural'),
      totalHealed: totalHealed,
      deaths: state.deaths,
      roomsVisited: roomsVisited,
      totalRooms: totalRooms,
      castSpoken: castSpoken,
      totalCast: totalCast,
      hintsUsed: hintsUsed
    };
    var plainTmpl = TS('ui.report.plainLines') || [];
    var lines = [];
    for (var plIdx = 0; plIdx < plainTmpl.length; plIdx++) {
      var lnStr = String(plainTmpl[plIdx]);
      var pKeys = Object.keys(repVars);
      for (var pki = 0; pki < pKeys.length; pki++) {
        lnStr = lnStr.split('{' + pKeys[pki] + '}').join(String(repVars[pKeys[pki]]));
      }
      lines.push(lnStr);
    }

    var itemsFound = {
      fan: hasOrStaged(state, 'fan'),
      duvet: hasOrStaged(state, 'duvet'),
      powerade: hasOrStaged(state, 'powerade'),
      beans: hasOrStaged(state, 'beans_on_toast'),
      milkshake: hasOrStaged(state, 'mars_milkshake')
    };
    var dEpitaph = (state.dead && state.deathId && HANGOVER.HAZARDS[state.deathId])
      ? HANGOVER.HAZARDS[state.deathId].epitaph
      : T('ui.report.defaultEpitaph');

    return {
      grade: grade,
      verdict: verdict,
      completionPct: completionPct,
      score: state.score,
      bonusScore: state.bonusScore,
      totalScore: state.score + state.bonusScore,
      maxScore: HANGOVER.CONFIG.maxScore,
      hp: state.hp,
      maxHp: state.maxHp,
      moves: state.moves,
      clock: formatClock(state.moves),
      deaths: state.deaths,
      elapsedText: elapsedText,
      damageEvents: dmgEvents,
      totalDamageTaken: dmgTaken,
      totalHealed: totalHealed,
      lowestHp: lowestHp,
      roomsVisited: roomsVisited,
      totalRooms: totalRooms,
      castSpoken: castSpoken,
      totalCast: totalCast,
      hintsUsed: hintsUsed,
      dead: !!state.dead,
      won: !!state.won,
      itemsFound: itemsFound,
      deathEpitaph: dEpitaph,
      text: lines.join('\n')
    };
  }

  function checkVictory(state) {
    var required = [
      { id: 'fan', label: T('commands.victory.reqFan') },
      { id: 'duvet', label: T('commands.victory.reqDuvet') },
      { id: 'powerade', label: T('commands.victory.reqPowerade') },
      { id: 'beans_on_toast', label: T('commands.victory.reqBeans') }
    ];
    var missing = [];
    for (var i = 0; i < required.length; i++) {
      if (!hasOrStaged(state, required[i].id)) {
        missing.push(required[i].label);
      }
    }
    if (missing.length > 0) {
      return {
        wonNow: false,
        outputs: [{ type: 'text', text: T('commands.victory.missing', { missing: missing.join(', ') }) }]
      };
    }

    if (!state.flags.scoredWin) {
      state.flags.scoredWin = true;
      state.score += 20;
    }
    state.won = true;
    state.activeDialog = null;
    state.stats.endedAtMs = Date.now();
    state.activeImage = HANGOVER.CONFIG.winImage;
    state.activeCaption = T('commands.victory.caption');
    state.pictureOpen = true;

    var report = computeFinalReport(state);
    return {
      wonNow: true,
      outputs: [
        {
          type: 'win',
          text: T('commands.victory.winText')
        },
        {
          type: 'report',
          report: report,
          text: report.text
        }
      ]
    };
  }

  function openBeansBareHands(state) {
    if (state.flags.beansMade || hasItem(state, 'cooked_beans') || hasItem(state, 'opened_beans')) {
      return { sfx: [], outputs: [{ type: 'text', text: T('commands.beansPuzzle.alreadyOpen') }] };
    }
    if (!hasItem(state, 'beans')) {
      if (state.location === 'kitchen' && roomHasItem(state, 'kitchen', 'beans')) {
        return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.needPickupFirst') }] };
      }
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.notCarryingBeans') }] };
    }
    if (!state.flags.beansRingPullBroken) {
      state.flags.beansRingPullBroken = true;
      return {
        sfx: ['error'],
        outputs: [{ type: 'text', text: T('commands.beansPuzzle.ringPullSnaps') }]
      };
    }
    return {
      sfx: ['error'],
      outputs: [{ type: 'text', text: T('commands.beansPuzzle.noRingPullLeft') }]
    };
  }

  function openBeansWithOpener(state) {
    if (state.flags.beansMade || hasItem(state, 'cooked_beans') || hasItem(state, 'opened_beans')) {
      return { sfx: [], outputs: [{ type: 'text', text: T('commands.beansPuzzle.tinAlreadyOpen') }] };
    }
    if (!hasItem(state, 'tin_opener')) {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.noOpenerHeld') }] };
    }
    if (!hasItem(state, 'beans')) {
      if (state.location === 'kitchen' && roomHasItem(state, 'kitchen', 'beans')) {
        return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.pickUpBeansFirst') }] };
      }
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.noTinHeld') }] };
    }
    removeItemFromInventory(state, 'beans');
    addItemToInventory(state, 'opened_beans');
    state.flags.beansOpened = true;
    return {
      sfx: ['pickup'],
      outputs: [{ type: 'text', text: T('commands.beansPuzzle.openedWithOpener') }]
    };
  }

  function cookBeansInKitchen(state, method) {
    if (state.location !== 'kitchen') {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.needKitchenToCook') }] };
    }
    if (state.flags.beansMade || hasItem(state, 'cooked_beans')) {
      return { sfx: [], outputs: [{ type: 'text', text: T('commands.beansPuzzle.alreadyHot') }] };
    }
    if (hasItem(state, 'beans')) {
      if (method && /(micro|nuke)/.test(method)) {
        return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.microwaveSealedTin') }] };
      }
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.cantCookSealed') }] };
    }
    if (!hasItem(state, 'opened_beans')) {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.needOpenedBeans') }] };
    }
    removeItemFromInventory(state, 'opened_beans');
    addItemToInventory(state, 'cooked_beans');
    state.flags.beansCooked = true;
    var msg = (method && /(micro|nuke)/.test(method))
      ? T('commands.beansPuzzle.cookedMicrowave')
      : (method && /(hob|pan|saucepan|stove|ring)/.test(method))
        ? T('commands.beansPuzzle.cookedHob')
        : T('commands.beansPuzzle.cookedGeneric');
    return {
      sfx: ['cook'],
      outputs: [{ type: 'text', text: msg }]
    };
  }

  function toastBreadInKitchen(state) {
    if (state.location !== 'kitchen') {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.noToasterHere') }] };
    }
    if (state.flags.beansMade || hasItem(state, 'toast')) {
      return { sfx: [], outputs: [{ type: 'text', text: T('commands.beansPuzzle.alreadyHaveToast') }] };
    }
    if (state.flags.toastInToaster) {
      return { sfx: [], outputs: [{ type: 'text', text: T('commands.beansPuzzle.toastAlreadyPopped') }] };
    }
    if (!hasItem(state, 'bread')) {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.noBreadToToast') }] };
    }
    removeItemFromInventory(state, 'bread');
    state.flags.toastInToaster = true;
    return {
      sfx: ['cook'],
      outputs: [{ type: 'text', text: T('commands.beansPuzzle.toastedBread') }]
    };
  }

  function combineBeansAndToast(state) {
    if (state.flags.beansMade) {
      if (hasOrStaged(state, 'beans_on_toast')) {
        return { sfx: [], outputs: [{ type: 'text', text: T('commands.beansPuzzle.alreadyMade') }] };
      }
      addItemToInventory(state, 'beans_on_toast');
      removeItemFromRoom(state, state.location, 'beans_on_toast');
      return { sfx: ['pickup'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.pickedUpPlate') }] };
    }
    if (state.location !== 'kitchen') {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.assembleInKitchen') }] };
    }
    if (state.flags.toastInToaster) {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.toastStillInToaster') }] };
    }
    if (hasItem(state, 'beans') || hasItem(state, 'opened_beans')) {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.coldRawBeans') }] };
    }
    if (!hasItem(state, 'cooked_beans') || !hasItem(state, 'toast')) {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.beansPuzzle.notReadyToCombine') }] };
    }

    state.pendingActionScene = 'kitchen_toast';
    return {
      actionScene: 'kitchen_toast',
      sfx: ['menu'],
      outputs: [
        {
          type: 'text',
          text: T('minigames.kitchen_toast.leadInText')
        }
      ]
    };
  }

  function resolveActionScene(state, sceneId, opts) {
    opts = opts || {};
    state.pendingActionScene = null;

    if (sceneId === 'f1_greeny') {
      if (opts.won) {
        state.flags.duvetGiven = true;
        state.flags.f1Won = true;
        addItemToInventory(state, 'duvet');
        if (!state.flags.scoredDuvet) {
          state.flags.scoredDuvet = true;
          state.score += 20;
        }
        syncRoomPicture(state);
        return {
          state: state,
          sfx: ['pickup', 'score'],
          outputs: [
            {
              type: 'text',
              text: T('minigames.f1_greeny.winText')
            }
          ]
        };
      }
      var fDmg = applyDamage(state, 'f1_crash');
      if (!state.dead) {
        fDmg.outputs.push({ type: 'sys', text: T('minigames.f1_greeny.crashText') });
      }
      return { state: state, sfx: fDmg.sfx, outputs: fDmg.outputs };
    }

    if (sceneId === 'harvey_shave') {
      if (opts.won) {
        state.flags.harveyShaved = true;
        addItemToInventory(state, 'clippers');
        syncRoomPicture(state);
        return {
          state: state,
          sfx: ['pickup', 'score'],
          outputs: [
            {
              type: 'text',
              text: T('minigames.harvey_shave.winText')
            }
          ]
        };
      }
      if (state.dead) {
        return { state: state, sfx: [], outputs: [] };
      }
      if (opts.alreadyFatal) {
        return { state: state, sfx: [], outputs: [] };
      }
      return {
        state: state,
        sfx: ['error'],
        outputs: [
          {
            type: 'sys',
            text: T('minigames.harvey_shave.bailText')
          }
        ]
      };
    }

    if (sceneId === 'kitchen_toast') {
      if (opts.won) {
        state.flags.beansMade = true;
        state.flags.toastActionDone = true;
        removeItemFromInventory(state, 'cooked_beans');
        removeItemFromInventory(state, 'toast');
        addItemToInventory(state, 'beans_on_toast');
        if (!state.flags.scoredBeans) {
          state.flags.scoredBeans = true;
          state.score += 20;
        }
        return {
          state: state,
          sfx: ['cook', 'score'],
          outputs: [
            {
              type: 'text',
              text: T('minigames.kitchen_toast.winText')
            }
          ]
        };
      }
      var kDmg = applyDamage(state, 'dropped_beans');
      if (!state.dead) {
        kDmg.outputs.push({ type: 'sys', text: T('minigames.kitchen_toast.failText') });
      }
      return { state: state, sfx: kDmg.sfx, outputs: kDmg.outputs };
    }

    return { state: state, sfx: [], outputs: [] };
  }

  function checkAmbientHazard(state, prevRoomId, nextRoomId, dir) {
    var amb = (state.runConfig && state.runConfig.ambientHazards) || {};
    var f = state.flags;

    if (prevRoomId === 'lower_landing' && nextRoomId === 'broomfield_road' && dir === 'd' && amb.stairs_stumble && !f.ambient_stairs_stumble) {
      f.ambient_stairs_stumble = true;
      return applyDamage(state, 'stairs_stumble');
    }
    if ((nextRoomId === 'upper_landing' || nextRoomId === 'seans_room') && amb.uk_plug && !f.ambient_uk_plug) {
      f.ambient_uk_plug = true;
      return applyDamage(state, 'uk_plug');
    }
    if ((nextRoomId === 'broomfield_road' || nextRoomId === 'living_room') && amb.sunlight_glare && !f.ambient_sunlight_glare) {
      f.ambient_sunlight_glare = true;
      return applyDamage(state, 'sunlight_glare');
    }
    if (nextRoomId === 'bathroom' && amb.slug_slip && !f.ambient_slug_slip) {
      f.ambient_slug_slip = true;
      return applyDamage(state, 'slug_slip');
    }
    return null;
  }

  function movePlayer(state, nextRoomId, dir) {
    var prev = state.location;
    if (state.flags) state.flags.tonyInKitchen = false;
    state.location = nextRoomId;
    state.visitedRooms[nextRoomId] = true;
    state.activeDialog = null;
    syncRoomPicture(state);

    var sfx = ['step'];
    if (state.activeImage) sfx.push('picture');
    var outs = buildLookOutputs(state);

    var ambRes = checkAmbientHazard(state, prev, nextRoomId, dir);
    if (ambRes) {
      outs = outs.concat(ambRes.outputs);
      sfx = sfx.concat(ambRes.sfx);
    }
    return { sfx: sfx, outputs: outs };
  }

  function hashDialogKey(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b) >>> 0;
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  function orderDialogOptions(state, npcId, options) {
    var list = (options || []).slice();
    var seed = (state && state.runConfig && typeof state.runConfig.seed === 'number')
      ? (state.runConfig.seed >>> 0)
      : 1;
    var nonLeave = [];
    var leaves = [];
    for (var i = 0; i < list.length; i++) {
      var opt = list[i];
      if (opt && opt.topicId === 'leave') {
        leaves.push(opt);
      } else {
        nonLeave.push({
          opt: opt,
          idx: i,
          key: hashDialogKey(String(seed) + '|' + String(npcId || '') + '|' + String((opt && opt.topicId) || i))
        });
      }
    }
    nonLeave.sort(function (a, b) {
      if (a.key !== b.key) return a.key - b.key;
      return a.idx - b.idx;
    });
    var ordered = [];
    for (var j = 0; j < nonLeave.length; j++) {
      ordered.push(nonLeave[j].opt);
    }
    for (var k = 0; k < leaves.length; k++) {
      ordered.push(leaves[k]);
    }
    return ordered;
  }

  function buildDialogOptions(dlg) {
    return dlg.options.map(function (o, idx) {
      return { index: idx, topicId: o.topicId, label: (idx + 1) + '. ' + o.label };
    });
  }

  function isDialogOptionHidden(npcId, opt) {
    if (!opt) return true;
    if (!opt.label || !String(opt.label).trim()) return true;
    var key = opt.scriptKey || opt.topicId;
    var topicSpec = TS('npcs.' + npcId + '.topics.' + key);
    if (topicSpec && topicSpec.hidden === true) return true;
    return false;
  }

  function prepareDialogPresentation(state, npcId, dlg) {
    var rawOpts = (dlg && dlg.options) || [];
    var visibleOpts = rawOpts.filter(function (o) {
      return !isDialogOptionHidden(npcId, o);
    });
    var ordered = orderDialogOptions(state, npcId, visibleOpts);
    state.activeDialog = {
      npcId: npcId,
      options: ordered.map(function (o) {
        return { topicId: o.topicId, label: o.label };
      })
    };
    return buildDialogOptions({ options: ordered });
  }

  function resolveSpeakerHeadId(state, npcId) {
    if (npcId === 'marc' && state && state.flags && state.flags.marcShaved) {
      return 'marc_bald';
    }
    if (npcId === 'dan' && state && state.flags && state.flags.danHasWrench) {
      return 'dan_wrench';
    }
    return npcId;
  }

  function openNpcDialog(state, npcId) {
    var npc = HANGOVER.NPCS[npcId];
    if (!npc || typeof npc.getDialog !== 'function') {
      return { sfx: ['error'], outputs: [{ type: 'text', text: T('commands.dialog.nobodyToTalk') }] };
    }
    state.stats.npcsSpoken[npcId] = true;
    var dlg = npc.getDialog(state);
    var uiOpts = prepareDialogPresentation(state, npcId, dlg);
    return {
      sfx: ['talk'],
      outputs: [
        {
          type: 'chat',
          speakerId: resolveSpeakerHeadId(state, npcId),
          speakerName: npc.name,
          text: dlg.greeting,
          options: uiOpts
        }
      ]
    };
  }

  function handleDialogChoice(state, index) {
    var ad = state.activeDialog;
    if (!ad) {
      return { recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.dialog.notInConversation') }] };
    }
    if (index < 0 || index >= ad.options.length) {
      return { recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.dialog.invalidChoiceRange', { max: ad.options.length }) }] };
    }

    var npc = HANGOVER.NPCS[ad.npcId];
    var chosenMeta = ad.options[index];
    var talkKey = 'talk_' + ad.npcId;
    var savedCount = state.flags[talkKey] || 0;
    var freshDlg = npc.getDialog(state);
    state.flags[talkKey] = savedCount;

    var matched = null;
    for (var i = 0; i < freshDlg.options.length; i++) {
      if (freshDlg.options[i].topicId === chosenMeta.topicId) {
        matched = freshDlg.options[i];
        break;
      }
    }
    if (!matched) matched = freshDlg.options[index] || freshDlg.options[freshDlg.options.length - 1];

    state.stats.dialogTopicsSeen[ad.npcId + ':' + matched.topicId] = true;
    var res = matched.run(state) || {};
    var sfx = (res.sfx || []).slice();
    var outs = [];

    if (res.scoreAwarded) state.score += res.scoreAwarded;
    if (res.bonusAwarded) state.bonusScore += res.bonusAwarded;
    syncRoomPicture(state);

    if (res.damageId) {
      var dmg = applyDamage(state, res.damageId, {
        keepDialog: !!res.keepDialog,
        customText: res.customText
      });
      if (res.keepDialog && !state.dead && state.activeDialog) {
        var keepBefore = state.flags[talkKey] || 0;
        var keepNextDlg = npc.getDialog(state);
        state.flags[talkKey] = keepBefore;
        var keepUiOpts = prepareDialogPresentation(state, ad.npcId, keepNextDlg);
        outs.push({
          type: 'chat',
          isHurt: true,
          speakerId: resolveSpeakerHeadId(state, ad.npcId),
          speakerName: ad.npcId === 'ste' ? T('ui.chat.stePhoneSpeaker') : npc.name,
          text: dmg.outputs[0].text,
          options: keepUiOpts
        });
        if (dmg.outputs.length > 1) {
          outs = outs.concat(dmg.outputs.slice(1));
        }
      } else {
        outs = outs.concat(dmg.outputs);
      }
      sfx = sfx.concat(dmg.sfx);
      return { recordUndo: true, sfx: sfx, outputs: outs };
    }

    if (res.closeDialog || state.dead || state.won || res.actionScene) {
      state.activeDialog = null;
      if (res.text) {
        outs.push({ type: 'text', text: res.text });
      }
      if (res.healAmount) {
        var healMsgClose = applyHeal(state, res.healAmount, res.healLabel || T('commands.dialog.recoveryFallback'));
        outs.push({ type: 'sys', text: healMsgClose });
        sfx.push('heal');
      }
    } else {
      var cBefore = state.flags[talkKey] || 0;
      var nextDlg = npc.getDialog(state);
      state.flags[talkKey] = cBefore;
      var nextUiOpts = prepareDialogPresentation(state, ad.npcId, nextDlg);
      var replyTxt = res.text || '';
      if (res.healAmount) {
        var healMsgInline = applyHeal(state, res.healAmount, res.healLabel || T('commands.dialog.recoveryFallback'));
        replyTxt = replyTxt ? (replyTxt + '\n\n' + healMsgInline) : healMsgInline;
        sfx.push('heal');
      }
      outs.push({
        type: 'chat',
        speakerId: resolveSpeakerHeadId(state, ad.npcId),
        speakerName: npc.name,
        text: replyTxt,
        options: nextUiOpts
      });
    }

    return { recordUndo: true, sfx: sfx, outputs: outs, actionScene: res.actionScene || null };
  }

  function processTurn(state, rawInput) {
    var cmd = HANGOVER.parseCommand(rawInput);

    if (cmd.verb === 'empty') {
      return { state: state, outputs: [], sfx: [], recordUndo: false, metaOnly: true };
    }

    // Audio toggles allowed anytime
    if (cmd.verb === 'sound') {
      var on = HANGOVER.AUDIO ? HANGOVER.AUDIO.toggleMute() : false;
      return {
        state: state,
        metaOnly: true,
        recordUndo: false,
        sfx: on ? ['menu'] : [],
        outputs: [{ type: 'sys', text: T('commands.sys.soundState', { state: on ? T('commands.sys.on') : T('commands.sys.off') }) }]
      };
    }

    if (cmd.verb === 'music') {
      var mOn = HANGOVER.AUDIO ? HANGOVER.AUDIO.toggleMusic() : false;
      return {
        state: state,
        metaOnly: true,
        recordUndo: false,
        sfx: ['menu'],
        outputs: [{ type: 'sys', text: T('commands.sys.musicState', { state: mOn ? T('commands.sys.on') : T('commands.sys.off') }) }]
      };
    }

    if (cmd.verb === 'sfx') {
      var sOn = HANGOVER.AUDIO ? HANGOVER.AUDIO.toggleSfx() : false;
      return {
        state: state,
        metaOnly: true,
        recordUndo: false,
        sfx: sOn ? ['menu'] : [],
        outputs: [{ type: 'sys', text: T('commands.sys.sfxState', { state: sOn ? T('commands.sys.on') : T('commands.sys.off') }) }]
      };
    }

    if (cmd.verb === 'fullscreen') {
      return {
        state: state,
        metaOnly: true,
        recordUndo: false,
        sfx: ['menu'],
        outputs: [{ type: 'sys', text: T('commands.sys.fullscreenHelp') }]
      };
    }

    if (cmd.verb === 'help') {
      return {
        state: state,
        metaOnly: true,
        recordUndo: false,
        sfx: [],
        outputs: [
          {
            type: 'sys',
            text: (TS('commands.sys.helpLines') || []).join('\n')
          }
        ]
      };
    }

    if (cmd.verb === 'picture' || cmd.verb === 'minimap') {
      state.pictureOpen = true;
      return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'sys', text: T('commands.sys.permanentPic') }] };
    }

    if (cmd.verb === 'score') {
      var total = state.score + state.bonusScore;
      var snap = {
        hp: state.hp,
        maxHp: state.maxHp,
        score: state.score,
        bonusScore: state.bonusScore,
        totalScore: total,
        money: state.money || 0,
        clock: formatClock(state.moves),
        moves: state.moves,
        itemsFound: {
          fan: hasOrStaged(state, 'fan'),
          duvet: hasOrStaged(state, 'duvet'),
          powerade: hasOrStaged(state, 'powerade'),
          beans: hasOrStaged(state, 'beans_on_toast'),
          milkshake: hasOrStaged(state, 'mars_milkshake')
        }
      };
      return {
        state: state,
        metaOnly: true,
        recordUndo: false,
        sfx: [],
        outputs: [
          {
            type: 'score_card',
            scoreSnap: snap,
            text:
              T('ui.miniScore.inlineSummary', { hp: state.hp, maxHp: state.maxHp, total: total, clock: formatClock(state.moves), money: state.money || 0 })
          }
        ]
      };
    }

    if (cmd.verb === 'inventory') {
      if (state.inventory.length === 0) {
        return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'sys', text: T('commands.sys.invEmpty') }] };
      }
      var invList = state.inventory.map(function (id) {
        return T('commands.sys.invItemLine', { name: HANGOVER.ITEMS[id].name });
      });
      if (state.money > 0) invList.push(T('commands.sys.invCashLine', { money: state.money }));
      return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'sys', text: T('commands.sys.invHeader', { items: invList.join('\n') }) }] };
    }

    if (cmd.verb === 'exits') {
      var rm = getRoom(state);
      var exList = Object.keys(rm.exitLabels || {}).map(function (k) {
        var lbl = HANGOVER.formatExitButtonLabel ? HANGOVER.formatExitButtonLabel(rm, k, state) : rm.exitLabels[k];
        return T('commands.sys.exitsLine', { label: lbl });
      });
      return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'sys', text: T('commands.sys.exitsHeader', { exits: exList.join('\n') }) }] };
    }

    // Dead / Won guards
    if (state.dead) {
      if (cmd.verb === 'look') {
        var dInfo = HANGOVER.HAZARDS[state.deathId] || {};
        return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'death', text: T('commands.sys.deadLook', { epitaph: dInfo.epitaph || T('ui.report.defaultEpitaph') }) }] };
      }
      return { state: state, metaOnly: true, recordUndo: false, sfx: ['error'], outputs: [{ type: 'sys', text: T('commands.sys.deadPrompt') }] };
    }

    if (state.won) {
      if (cmd.verb === 'look') {
        return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.wonLook') }] };
      }
      return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'sys', text: T('commands.sys.wonPrompt') }] };
    }

    // Handle active dialog choice / leave first
    if (cmd.verb === 'dialog_choice') {
      state.moves += 1;
      var dRes = handleDialogChoice(state, cmd.index);
      return { state: state, sfx: dRes.sfx, outputs: dRes.outputs, actionScene: dRes.actionScene || null, recordUndo: dRes.recordUndo };
    }

    if (cmd.verb === 'dialog_leave' || (cmd.verb === 'go' && cmd.dir === 'out' && state.activeDialog && !(getRoom(state).exits && getRoom(state).exits.out))) {
      if (state.activeDialog) {
        state.activeDialog = null;
        return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'sys', text: T('commands.dialog.wrappedUp') }] };
      }
      if (cmd.verb === 'dialog_leave') {
        return { state: state, metaOnly: true, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.nobodyTalking') }] };
      }
    }

    // Normal live turns advance clock and close any stray dialog unless opening one
    if (cmd.verb !== 'talk') {
      state.activeDialog = null;
    }
    state.moves += 1;

    if (cmd.verb === 'look') {
      return { state: state, sfx: [], outputs: buildLookOutputs(state), recordUndo: false };
    }
    if (state.flags) state.flags.tonyInKitchen = false;

    if (cmd.verb === 'wait') {
      return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.wait') }] };
    }

    // Comedy Easter Eggs
    if (cmd.verb === 'gladiator') {
      return { state: state, recordUndo: true, sfx: ['talk'], outputs: [{ type: 'text', text: T('commands.sys.gladiator') }] };
    }
    if (cmd.verb === 'estonia') {
      return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.estonia') }] };
    }
    if (cmd.verb === 'west_brom') {
      return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.westBrom') }] };
    }
    if (cmd.verb === 'swear') {
      return { state: state, recordUndo: true, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.swear') }] };
    }

    // Pig Hazard
    if (cmd.verb === 'pig_call') {
      if (cmd.raw.indexOf('oink') !== -1 || cmd.raw === 'snort' || state.flags.pigWarnings >= 1) {
        var pigDmg = applyDamage(state, 'pig_combust');
        return { state: state, sfx: pigDmg.sfx, outputs: pigDmg.outputs, recordUndo: true };
      }
      state.flags.pigWarnings += 1;
      return { state: state, recordUndo: true, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.pigWarning') }] };
    }

    // Ste (Australia) Mobile Call -> Pig Insult HP Drain!
    if (cmd.verb === 'call_ste') {
      if (!hasItem(state, 'mobile')) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'sys', text: T('commands.sys.noPhone') }] };
      }
      state.stats.npcsSpoken.ste = true;
      state.flags.steCalls = (state.flags.steCalls || 0) + 1;
      var steDlg = HANGOVER.NPCS.ste.getDialog(state);
      var steUiOpts = prepareDialogPresentation(state, 'ste', steDlg);
      var steDmg = applyDamage(state, 'ste_pig_insult', {
        keepDialog: true,
        customText: steDlg.greeting
      });
      if (state.dead) {
        return { state: state, sfx: steDmg.sfx, outputs: steDmg.outputs, recordUndo: true };
      }
      return {
        state: state,
        recordUndo: true,
        sfx: ['sms', 'hurt'],
        outputs: [
          {
            type: 'chat',
            isHurt: true,
            speakerId: 'ste',
            speakerName: T('ui.chat.stePhoneSpeaker'),
            text: steDmg.outputs[0].text,
            options: steUiOpts
          }
        ]
      };
    }

    // Harvey Shave Balls Minigame Shortcut
    if (cmd.verb === 'shave_harvey') {
      if (state.location !== 'the_albany' && state.location !== 'albany_gents') {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.harveyWrongRoom') }] };
      }
      if (state.flags.harveyShaved) {
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.harveyAlreadyShaved') }] };
      }
      if (state.location === 'the_albany') {
        state.location = 'albany_gents';
        state.visitedRooms.albany_gents = true;
        syncRoomPicture(state);
      }
      state.pendingActionScene = 'harvey_shave';
      return {
        state: state,
        recordUndo: true,
        actionScene: 'harvey_shave',
        sfx: ['step', 'menu'],
        outputs: [
          {
            type: 'text',
            text: T('minigames.harvey_shave.leadInText')
          }
        ]
      };
    }

    // Tom Kay SMS Hints (with animated talking-head card!)
    if (cmd.verb === 'hint') {
      if (!hasItem(state, 'mobile')) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'sys', text: T('commands.sys.noPhone') }] };
      }
      var hintText = HANGOVER.getTomKayHint(state);
      return {
        state: state,
        recordUndo: true,
        sfx: ['sms'],
        outputs: [
          {
            type: 'sms',
            speakerId: 'tom_kay',
            speakerName: T('ui.chat.tomSmsSpeaker'),
            text: hintText
          }
        ]
      };
    }

    // Healing Verbs: Water / Tap
    if (cmd.verb === 'heal_water') {
      if (state.location === 'kitchen') {
        if (state.flags.kitchenTapUsed) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.tapKitchenDone') }] };
        state.flags.kitchenTapUsed = true;
        return { state: state, recordUndo: true, sfx: ['heal'], outputs: [{ type: 'text', text: T('commands.sys.tapKitchenDrink', { healLine: applyHeal(state, 15, T('commands.sys.tapKitchenLabel')) }) }] };
      }
      if (state.location === 'bathroom') {
        if (state.flags.bathTapUsed) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.tapBathDone') }] };
        state.flags.bathTapUsed = true;
        return { state: state, recordUndo: true, sfx: ['heal'], outputs: [{ type: 'text', text: T('commands.sys.tapBathDrink', { healLine: applyHeal(state, 15, T('commands.sys.tapBathLabel')) }) }] };
      }
      if (state.location === 'toilet') {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.tapToiletBroken') }] };
      }
      if (state.location === 'albany_gents') {
        if (state.flags.albanyGentsTapUsed) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.tapAlbanyDone') }] };
        state.flags.albanyGentsTapUsed = true;
        return { state: state, recordUndo: true, sfx: ['heal'], outputs: [{ type: 'text', text: T('commands.sys.tapAlbanyDrink', { healLine: applyHeal(state, 5, T('commands.sys.tapAlbanyLabel')) }) }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.noTap') }] };
    }

    // Healing Verb: Wash Face
    if (cmd.verb === 'heal_wash') {
      if (state.location === 'bathroom') {
        if (state.flags.bathWashUsed) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.washBathDone') }] };
        state.flags.bathWashUsed = true;
        return { state: state, recordUndo: true, sfx: ['heal'], outputs: [{ type: 'text', text: T('commands.sys.washBathSplash', { healLine: applyHeal(state, 10, T('commands.sys.washBathLabel')) }) }] };
      }
      if (state.location === 'toilet') {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.tapToiletBroken') }] };
      }
      if (state.location === 'albany_gents') {
        if (state.flags.albanyGentsTapUsed) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.washAlbanyDone') }] };
        state.flags.albanyGentsTapUsed = true;
        return { state: state, recordUndo: true, sfx: ['heal'], outputs: [{ type: 'text', text: T('commands.sys.tapAlbanyDrink', { healLine: applyHeal(state, 5, T('commands.sys.tapAlbanyLabel')) }) }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.noWash') }] };
    }

    // Search behind Tom Lindsay for Highland Toffee
    if (cmd.verb === 'search_behind_tom') {
      if (state.location !== 'bathroom') {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.nobodyLikeThat') }] };
      }
      if (!state.flags.toffeeTaken) {
        state.flags.toffeeFound = true;
        state.flags.toffeeTaken = true;
        addItemToInventory(state, 'highland_toffee');
        var bathItems = state.roomItems.bathroom || [];
        if (bathItems.length > 0) {
          var bNames = bathItems.map(function (id) { return HANGOVER.ITEMS[id].name; });
          return {
            state: state,
            recordUndo: true,
            sfx: ['pickup'],
            outputs: [{
              type: 'text',
              text: T('npcs.tom_lindsay.topics.slug_look.toffeeAndItemsReply', {
                items: bNames.join(T('npcs.tom_lindsay.topics.slug_look.joinWord'))
              })
            }]
          };
        }
        return {
          state: state,
          recordUndo: true,
          sfx: ['pickup'],
          outputs: [{ type: 'text', text: T('npcs.tom_lindsay.topics.slug_look.toffeeFoundReply') }]
        };
      }
      return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.toffeeAlreadyTaken') }] };
    }

    // Navigation by compass/stairs
    var room = getRoom(state);
    if (cmd.verb === 'go') {
      if (room.exits[cmd.dir]) {
        var mv = movePlayer(state, room.exits[cmd.dir], cmd.dir);
        return { state: state, sfx: mv.sfx, outputs: mv.outputs, recordUndo: true };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.cantGoWay') }] };
    }

    // Navigation by room shortcut
    if (cmd.verb === 'go_room') {
      var targetRoom = cmd.target;
      if (targetRoom === 'landing_generic') {
        if (state.location === 'upper_landing' || state.location === 'lower_landing') {
          return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.alreadyOnLanding') }] };
        }
        targetRoom = ['living_room', 'greenys_room', 'marcs_room', 'bathroom', 'toilet'].indexOf(state.location) !== -1
          ? 'upper_landing'
          : 'lower_landing';
      }
      if (targetRoom === 'stairs_generic') {
        if (state.location === 'lower_landing') targetRoom = 'broomfield_road';
        else if (state.location === 'broomfield_road') targetRoom = 'lower_landing';
        else return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.stairsNeedLanding') }] };
      }
      if (targetRoom === state.location) {
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.alreadyHere') }] };
      }
      var exitDirs = Object.keys(room.exits);
      for (var ed = 0; ed < exitDirs.length; ed++) {
        if (room.exits[exitDirs[ed]] === targetRoom) {
          var mv2 = movePlayer(state, targetRoom, exitDirs[ed]);
          return { state: state, sfx: mv2.sfx, outputs: mv2.outputs, recordUndo: true };
        }
      }
      var destRoom = HANGOVER.ROOMS[targetRoom];
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.cantReachRoom', { room: destRoom ? destRoom.shortName : targetRoom }) }] };
    }

    if (cmd.verb === 'go_unknown') {
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.cantGoUnknown', { target: cmd.target }) }] };
    }

    // Toilet Hazard
    if (cmd.verb === 'toilet_use') {
      if (state.location === 'toilet') {
        var tDmg = applyDamage(state, 'toilet_ubend');
        return { state: state, sfx: tDmg.sfx, outputs: tDmg.outputs, recordUndo: true };
      }
      if (state.location === 'bathroom') {
        return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.toiletInBathroom') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.noToilet') }] };
    }

    // Inhale / Smell Hazard
    if (cmd.verb === 'inhale' || cmd.verb === 'smell') {
      if (state.location === 'greenys_room') {
        var gDmg = applyDamage(state, 'greeny_hard_work');
        return { state: state, sfx: gDmg.sfx, outputs: gDmg.outputs, recordUndo: true };
      }
      if (state.location === 'bathroom') {
        return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.smellBathroom') }] };
      }
      if (state.location === 'catch_of_the_day' || state.location === 'outside_catch') {
        return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.smellChippy') }] };
      }
      if (state.location === 'the_albany') {
        return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.smellAlbany') }] };
      }
      return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.smellDefault') }] };
    }

    // Play (Living Room table football OR Greeny Xbox 360 F1)
    if (cmd.verb === 'play') {
      if (state.location === 'living_room') {
        var pDmg = applyDamage(state, 'jamie_foosball');
        return { state: state, sfx: pDmg.sfx, outputs: pDmg.outputs, recordUndo: true };
      }
      if (state.location === 'greenys_room') {
        if (state.flags.duvetGiven) {
          return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.f1AlreadyWon') }] };
        }
        if (state.flags.stellaGivenToGreeny) {
          state.pendingActionScene = 'f1_greeny';
          return {
            state: state,
            actionScene: 'f1_greeny',
            recordUndo: true,
            sfx: ['menu'],
            outputs: [{ type: 'text', text: T('minigames.f1_greeny.rematchLeadIn') }]
          };
        }
        if (hasItem(state, 'stella')) {
          var f1Res = HANGOVER.NPCS.greeny.getDialog(state).options[0].run(state);
          return {
            state: state,
            actionScene: f1Res.actionScene || 'f1_greeny',
            recordUndo: true,
            sfx: f1Res.sfx || ['talk', 'menu'],
            outputs: [{ type: 'text', text: f1Res.text }]
          };
        }
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.f1NeedStella') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.nothingToPlay') }] };
    }

    // Click (Living Room PC popup)
    if (cmd.verb === 'click') {
      if (state.location === 'living_room') {
        var cDmg = applyDamage(state, 'estonian_malware');
        return { state: state, sfx: cDmg.sfx, outputs: cDmg.outputs, recordUndo: true };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.nothingToClick') }] };
    }

    // Touch / Poke / Fix
    if (cmd.verb === 'touch') {
      var t = cmd.target || '';
      if (state.location === 'bathroom' && /(tom|lindsay|slug|him|man)/.test(t)) {
        var sDmg = applyDamage(state, 'tom_lindsay_slug');
        return { state: state, sfx: sDmg.sfx, outputs: sDmg.outputs, recordUndo: true };
      }
      if (state.location === 'kitchen' && (/(toaster|element|crumpet|slot|fork|knife)/.test(t) || cmd.verbWord === 'fork' || cmd.verbWord === 'knife' || cmd.verbWord === 'fix')) {
        var kDmg = applyDamage(state, 'toaster_fork');
        return { state: state, sfx: kDmg.sfx, outputs: kDmg.outputs, recordUndo: true };
      }
      if (state.location === 'catch_of_the_day' && /(fryer|oil|grease|fat|vat|range|chips)/.test(t)) {
        var grDmg = applyDamage(state, 'grease_splash');
        return { state: state, sfx: grDmg.sfx, outputs: grDmg.outputs, recordUndo: true };
      }
      if (state.location === 'the_albany' && /(cokehead|booth|lad|man|men|punter|tray|pint)/.test(t)) {
        var chDmg = applyDamage(state, 'cokehead_corner');
        return { state: state, sfx: chDmg.sfx, outputs: chDmg.outputs, recordUndo: true };
      }
      return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.keepHandsSelf') }] };
    }

    // Open
    if (cmd.verb === 'open') {
      var oTarget = cmd.target || '';
      if (/(beans|heinz)/.test(oTarget) || (/(tin|can)/.test(oTarget) && !/opener/.test(oTarget))) {
        var bOpenRes = openBeansBareHands(state);
        return { state: state, sfx: bOpenRes.sfx, outputs: bOpenRes.outputs, recordUndo: true };
      }
      if (state.location === 'kitchen') {
        if (/(cupboard|door|cabinet)/.test(oTarget)) {
          state.flags.cupboardOpened = true;
          syncRoomPicture(state);
          var topLine = !state.flags.openCrispsTaken ? T('commands.sys.cupboardTopOpen') : T('commands.sys.cupboardTopEmpty');
          var botLine = !state.flags.sealedCrispsOpened ? T('commands.sys.cupboardBotSealed') : T('commands.sys.cupboardBotRipped');
          return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.cupboardOpened', { top: topLine, bottom: botLine }) }] };
        }
        if (/(ready|salted|opened)/.test(oTarget)) {
          return grabOrEatReadySalted(state, true);
        }
        if (/(sealed|smoky|bacon|new|multipack|crisps|packet|walkers)/.test(oTarget)) {
          var tcDmg = applyDamage(state, 'tony_crisps');
          return { state: state, sfx: tcDmg.sfx, outputs: tcDmg.outputs, recordUndo: true };
        }
      }
      if (state.location === 'living_room' && /(fridge|door|stella|cooler)/.test(oTarget)) {
        if (!state.flags.stellaTaken) {
          state.flags.stellaTaken = true;
          addItemToInventory(state, 'stella');
          return { state: state, recordUndo: true, sfx: ['pickup'], outputs: [{ type: 'text', text: T('commands.sys.stellaTaken') }] };
        }
        return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.stellaEmpty') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.nothingToOpen') }] };
    }

    // Open X with Y
    if (cmd.verb === 'open_with') {
      var owObj = cmd.obj || '';
      var owTool = cmd.tool || '';
      if (/(beans|heinz)/.test(owObj) || (/(tin|can)/.test(owObj) && !/opener/.test(owObj))) {
        if (/(opener|camping)/.test(owTool)) {
          var opRes = openBeansWithOpener(state);
          return { state: state, sfx: opRes.sfx, outputs: opRes.outputs, recordUndo: true };
        }
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.openWithWrongTool') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.cantOpenWith', { tool: owTool }) }] };
    }

    // Close
    if (cmd.verb === 'close') {
      var cTarget = cmd.target || '';
      if (state.location === 'kitchen' && /(cupboard|door|cabinet)/.test(cTarget)) {
        if (!state.flags.cupboardOpened) {
          return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.alreadyClosed') }] };
        }
        state.flags.cupboardOpened = false;
        syncRoomPicture(state);
        return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.cupboardClosed') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.nothingToClose') }] };
    }

    // Toast
    if (cmd.verb === 'toast') {
      var tst = cmd.target || 'bread';
      if (/(bread|slice|slices|loaf|warburtons|toast)/.test(tst)) {
        var tRes = toastBreadInKitchen(state);
        return { state: state, sfx: tRes.sfx, outputs: tRes.outputs, recordUndo: true };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.cantToast', { target: tst }) }] };
    }

    // Cook / Make / Heat / Microwave
    if (cmd.verb === 'cook') {
      var ckFull = cmd.target || 'beans';
      var ckObj = cmd.obj || ckFull;
      var ckApp = cmd.appliance || '';
      if (/(bean|heinz)/.test(ckFull) && /toast/.test(ckFull)) {
        var comb1 = combineBeansAndToast(state);
        return { state: state, sfx: comb1.sfx, outputs: comb1.outputs, actionScene: comb1.actionScene || null, recordUndo: true };
      }
      if (/(bread|toast)/.test(ckObj) && !/(bean|heinz)/.test(ckFull)) {
        var tRes2 = toastBreadInKitchen(state);
        return { state: state, sfx: tRes2.sfx, outputs: tRes2.outputs, recordUndo: true };
      }
      if (/(bean|heinz)/.test(ckObj) || (/(tin|can)/.test(ckObj) && !/opener/.test(ckObj))) {
        var ckRes = cookBeansInKitchen(state, ckApp || cmd.verbWord);
        return { state: state, sfx: ckRes.sfx, outputs: ckRes.outputs, recordUndo: true };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.onlyBeansEnergy') }] };
    }

    // Combine / Pour / Mix / Spread / Assemble
    if (cmd.verb === 'combine') {
      var cbA = cmd.obj || '';
      var cbB = cmd.target || '';
      var cbAll = (cbA + ' ' + cbB).trim();
      var hasBeanWord = /(bean|heinz)/.test(cbAll);
      var hasToastWord = /(toast)/.test(cbAll);
      var hasBreadWord = /(bread|slice)/.test(cbAll);
      if ((hasBeanWord && hasToastWord) || cbAll === 'beans' || cbAll === 'cooked beans') {
        var comb2 = combineBeansAndToast(state);
        return { state: state, sfx: comb2.sfx, outputs: comb2.outputs, actionScene: comb2.actionScene || null, recordUndo: true };
      }
      if (hasBeanWord && hasBreadWord) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.combineBreadSoggy') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.cantCombine') }] };
    }

    // Buy (The Alcobox & Catch of the Day interiors only!)
    if (cmd.verb === 'buy') {
      var b = cmd.target || '';
      if (state.location === 'outside_alcobox' || state.location === 'outside_catch') {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.enterShopFirst') }] };
      }
      if (state.location === 'alcobox') {
        var kind = null;
        if (/(powerade|drink|drinks|pack|blue|sports)/.test(b)) kind = 'powerade';
        else if (/(milkshake|mars|shake|bonus)/.test(b)) kind = 'milkshake';
        else if (/(berocca|ribena|cure|fizz|blackcurrant|vitamin)/.test(b)) kind = state.runConfig.shopHealItem;

        if (!kind) {
          return {
            state: state,
            recordUndo: false,
            sfx: ['error'],
            outputs: [{ type: 'text', text: T('commands.sys.alcoboxMenu', { healName: HANGOVER.ITEMS[state.runConfig.shopHealItem].name }) }]
          };
        }
        var buyRes = HANGOVER.buyShopItem(state, kind);
        var bOuts = [{ type: 'text', text: buyRes.text }];
        var bSfx = (buyRes.sfx || []).slice();
        if (buyRes.scoreAwarded) state.score += buyRes.scoreAwarded;
        if (buyRes.bonusAwarded) state.bonusScore += buyRes.bonusAwarded;
        if (buyRes.healAmount) {
          bOuts.push({ type: 'sys', text: applyHeal(state, buyRes.healAmount, buyRes.healLabel) });
          bSfx.push('heal');
        }
        return { state: state, recordUndo: true, sfx: bSfx, outputs: bOuts };
      }

      if (state.location === 'catch_of_the_day') {
        var cKind = null;
        if (/(bread|loaf|sliced|slice|slices|white|warburtons|toast|butty)/.test(b)) cKind = 'bread';
        else if (/(chips|gravy|fries|cone|food|hot)/.test(b)) cKind = 'chips';

        if (!cKind) {
          return {
            state: state,
            recordUndo: false,
            sfx: ['error'],
            outputs: [{ type: 'text', text: T('commands.sys.chippyMenu') }]
          };
        }
        var chipRes = HANGOVER.buyChippyItem(state, cKind);
        var cOuts = [{ type: 'text', text: chipRes.text }];
        var cSfx = (chipRes.sfx || []).slice();
        if (chipRes.healAmount) {
          cOuts.push({ type: 'sys', text: applyHeal(state, chipRes.healAmount, chipRes.healLabel) });
          cSfx.push('heal');
        }
        return { state: state, recordUndo: true, sfx: cSfx, outputs: cOuts };
      }

      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.buyWhere') }] };
    }

    // Steal hazards
    if (cmd.verb === 'steal') {
      if (state.location === 'alcobox') {
        var stDmg = applyDamage(state, 'shop_mr_porky');
        return { state: state, sfx: stDmg.sfx, outputs: stDmg.outputs, recordUndo: true };
      }
      if (state.location === 'catch_of_the_day') {
        var frDmg = applyDamage(state, 'grease_splash');
        return { state: state, sfx: frDmg.sfx, outputs: frDmg.outputs, recordUndo: true };
      }
      if (state.location === 'the_albany') {
        var alDmg = applyDamage(state, 'cokehead_corner');
        return { state: state, sfx: alDmg.sfx, outputs: alDmg.outputs, recordUndo: true };
      }
      return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.takeInsideHq') }] };
    }

    // Trust Dan Taylor
    if (cmd.verb === 'trust') {
      if (state.location === 'broomfield_road' && /(dan|taylor|pill|tablet)/.test(cmd.target || 'dan')) {
        var dtDmg = applyDamage(state, 'dan_taylor_pill');
        return { state: state, sfx: dtDmg.sfx, outputs: dtDmg.outputs, recordUndo: true };
      }
      return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.trustNobody') }] };
    }

    // Drink
    if (cmd.verb === 'drink') {
      var dTarget = cmd.target || '';
      if (/water|tap|sink/.test(dTarget)) {
        return processTurn(state, 'water');
      }
      if (state.location === 'living_room' && /(pong|cup|cups|dregs|carling|swill|table)/.test(dTarget)) {
        var bpDmg = applyDamage(state, 'beer_pong_swill');
        return { state: state, sfx: bpDmg.sfx, outputs: bpDmg.outputs, recordUndo: true };
      }
      if (state.location === 'the_albany' && /(pint|beer|carling|lager|booth|cokehead|table)/.test(dTarget)) {
        var abDmg = applyDamage(state, 'cokehead_corner');
        return { state: state, sfx: abDmg.sfx, outputs: abDmg.outputs, recordUndo: true };
      }
      if (/(stella|beer|lager|artois)/.test(dTarget) && hasItem(state, 'stella')) {
        return { state: state, recordUndo: true, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.morningStella') }] };
      }
      if (/(powerade|milkshake|mars)/.test(dTarget)) {
        if (state.location === 'seans_room') {
          var v1 = checkVictory(state);
          return { state: state, sfx: v1.wonNow ? ['score'] : ['error'], outputs: v1.outputs, recordUndo: true };
        }
        return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.drinkCureElsewhere') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.nothingSafeDrink') }] };
    }

    // Eat
    if (cmd.verb === 'eat') {
      var eTarget = cmd.target || '';
      if (/(paracetamol|painkiller|painkillers|pill|pills|tablet|tablets)/.test(eTarget)) {
        if (hasItem(state, 'paracetamol')) {
          removeItemFromInventory(state, 'paracetamol');
          return { state: state, recordUndo: true, sfx: ['heal'], outputs: [{ type: 'text', text: T('commands.sys.eatParacetamolDry', { healLine: applyHeal(state, 25, T('commands.sys.paracetamolLabel')) }) }] };
        }
        if (state.location === 'broomfield_road') {
          var dp2 = applyDamage(state, 'dan_taylor_pill');
          return { state: state, sfx: dp2.sfx, outputs: dp2.outputs, recordUndo: true };
        }
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.noParacetamol') }] };
      }
      if (/(ready|salted|crisps|walkers)/.test(eTarget) && hasItem(state, 'ready_salted')) {
        return grabOrEatReadySalted(state, true);
      }
      if (state.location === 'kitchen') {
        if (/(ready|salted|opened|open)/.test(eTarget)) {
          return grabOrEatReadySalted(state, true);
        }
        if (/(smoky|bacon|sealed|new|multipack|crisps|walkers)/.test(eTarget)) {
          if (/(crisps|walkers)/.test(eTarget) && !/(sealed|smoky|bacon|new|multipack)/.test(eTarget) && !state.flags.openCrispsTaken) {
            return grabOrEatReadySalted(state, true);
          }
          var tc2 = applyDamage(state, 'tony_crisps');
          return { state: state, sfx: tc2.sfx, outputs: tc2.outputs, recordUndo: true };
        }
      }
      if (state.location === 'catch_of_the_day' && /(chip|chips|gravy|fries)/.test(eTarget)) {
        return processTurn(state, 'buy chips');
      }
      if (/(beans on toast|plate)/.test(eTarget) || (/(bean|toast)/.test(eTarget) && hasOrStaged(state, 'beans_on_toast'))) {
        if (!hasOrStaged(state, 'beans_on_toast')) {
          return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.noBeansOnToast') }] };
        }
        if (state.location === 'seans_room') {
          var v2 = checkVictory(state);
          return { state: state, sfx: v2.wonNow ? ['score'] : ['error'], outputs: v2.outputs, recordUndo: true };
        }
        return { state: state, recordUndo: true, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.eatBeansInBed') }] };
      }
      if (/(bean|heinz)/.test(eTarget)) {
        if (hasItem(state, 'beans')) return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.eatSealedTin') }] };
        if (hasItem(state, 'opened_beans')) return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.eatColdBeans') }] };
        if (hasItem(state, 'cooked_beans')) return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.eatHotBeansAlone') }] };
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.noBeansOnToast') }] };
      }
      if (/(toast)/.test(eTarget) && hasItem(state, 'toast')) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.eatDryToast') }] };
      }
      if (/(bread|loaf|slice|slices)/.test(eTarget) && hasItem(state, 'bread')) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.eatDryBread') }] };
      }
      if (/(toffee|highland|sweet|chew)/.test(eTarget) && hasItem(state, 'highland_toffee')) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.eatToffee') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.noGeneric') }] };
    }

    // Bed / Victory check
    if (cmd.verb === 'bed') {
      if (state.location === 'seans_room') {
        var v3 = checkVictory(state);
        return { state: state, sfx: v3.wonNow ? ['score'] : ['error'], outputs: v3.outputs, recordUndo: true };
      }
      if (state.location === 'greenys_room') {
        return { state: state, recordUndo: true, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.notInGreenysBed') }] };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.headToSeansRoom') }] };
    }

    // Take / Get
    if (cmd.verb === 'take') {
      var tk = cmd.target || '';

      if (state.location === 'broomfield_road' && /(pill|tablet|sas|remedy|capsule)/.test(tk)) {
        var dpDmg = applyDamage(state, 'dan_taylor_pill');
        return { state: state, sfx: dpDmg.sfx, outputs: dpDmg.outputs, recordUndo: true };
      }
      if (/(paracetamol|painkiller|painkillers|tablets)/.test(tk) && hasItem(state, 'paracetamol')) {
        removeItemFromInventory(state, 'paracetamol');
        return { state: state, recordUndo: true, sfx: ['heal'], outputs: [{ type: 'text', text: T('commands.sys.eatParacetamolQuick', { healLine: applyHeal(state, 25, T('commands.sys.paracetamolLabel')) }) }] };
      }
      if (state.location === 'kitchen') {
        if (/(ready|salted|opened|open)/.test(tk) || (/(crisps|packet|walkers|bag)/.test(tk) && !/(sealed|smoky|bacon|new|multipack|beans|tin|can)/.test(tk) && !state.flags.openCrispsTaken)) {
          return grabOrEatReadySalted(state, false);
        }
        if (/(sealed|smoky|bacon|new|multipack|crisps|walkers)/.test(tk)) {
          var kCrisp = applyDamage(state, 'tony_crisps');
          return { state: state, sfx: kCrisp.sfx, outputs: kCrisp.outputs, recordUndo: true };
        }
        if (/(toast)/.test(tk) && state.flags.toastInToaster) {
          state.flags.toastInToaster = false;
          addItemToInventory(state, 'toast');
          return { state: state, recordUndo: true, sfx: ['pickup'], outputs: [{ type: 'text', text: T('commands.sys.takeToastToaster') }] };
        }
      }
      if (state.location === 'alcobox' && /(powerade|milkshake|mars|scratchings|drink|berocca|ribena)/.test(tk)) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.takeInAlcobox', { healCmd: state.runConfig.shopHealItem.toUpperCase() }) }] };
      }
      if (state.location === 'catch_of_the_day' && /(bread|loaf|slice|slices|chips|gravy|fries)/.test(tk)) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.takeInChippy') }] };
      }
      if (state.location === 'the_albany' && /(fiver|five|5|money|cash|note|pound|bar|tray)/.test(tk)) {
        if (state.flags.albanyFiverTaken) {
          return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.fiverAlreadyTaken') }] };
        }
        removeItemFromRoom(state, 'the_albany', 'albany_fiver');
        addItemToInventory(state, 'albany_fiver');
        state.flags.albanyFiverTaken = true;
        state.money = (state.money || 0) + 5;
        return {
          state: state,
          recordUndo: true,
          sfx: ['pickup'],
          outputs: [{ type: 'text', text: T('commands.sys.albanyFiverTaken') }]
        };
      }

      if (state.location === 'living_room' && /(stella|beer|lager|artois|can|bottle)/.test(tk)) {
        if (!state.flags.stellaTaken) {
          state.flags.stellaTaken = true;
          addItemToInventory(state, 'stella');
          return { state: state, recordUndo: true, sfx: ['pickup'], outputs: [{ type: 'text', text: T('commands.sys.stellaTaken') }] };
        }
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.stellaAlreadyTaken') }] };
      }

      if (state.location === 'bathroom' && /(toffee|highland|sweet)/.test(tk)) {
        if (!state.flags.toffeeTaken) {
          state.flags.toffeeFound = true;
          state.flags.toffeeTaken = true;
          addItemToInventory(state, 'highland_toffee');
          return { state: state, recordUndo: true, sfx: ['pickup'], outputs: [{ type: 'text', text: T('npcs.tom_lindsay.topics.slug_look.toffeeFoundReply') }] };
        }
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.alreadyTookIt') }] };
      }

      if (state.location === 'shower' && /(opener|tin|can|camping)/.test(tk)) {
        if (!state.flags.openerTaken) {
          state.flags.openerGiven = true;
          state.flags.openerTaken = true;
          addItemToInventory(state, 'tin_opener');
          return { state: state, recordUndo: true, sfx: ['pickup'], outputs: [{ type: 'text', text: T('commands.sys.openerGiven') }] };
        }
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.alreadyTookIt') }] };
      }

      if (state.location === 'stus_room' && state.runConfig.fiverHolder === 'stu' && /(fiver|five|money|note|cash|5|pound)/.test(tk)) {
        if (!state.flags.fiverGiven) {
          var sRes = HANGOVER.NPCS.stu.getDialog(state).options[0].run(state);
          return { state: state, recordUndo: true, sfx: ['talk', 'pickup'], outputs: [{ type: 'text', text: sRes.text }] };
        }
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.stuFiverAlready') }] };
      }

      if (state.location === 'greenys_room' && /(duvet|quilt|blanket|cover)/.test(tk) && !state.flags.duvetGiven) {
        return { state: state, recordUndo: true, sfx: ['talk'], outputs: [{ type: 'text', text: T('commands.sys.greenyDuvetRefuse') }] };
      }

      if (state.location === 'marcs_room' && /(fan|pedestal)/.test(tk) && !state.flags.marcShaved) {
        return { state: state, recordUndo: true, sfx: ['talk'], outputs: [{ type: 'text', text: T('commands.sys.marcFanRefuse') }] };
      }

      if (state.location === 'the_albany' || state.location === 'albany_gents') {
        if (/(clipper|shaver|razor|trimmer|babyliss)/.test(tk) && !state.flags.harveyShaved) {
          var clipMsg = (state.flags.harveyStage || 0) >= 2
            ? T('commands.sys.harveyClipperStage2')
            : T('commands.sys.harveyClipperStage0');
          return { state: state, recordUndo: true, sfx: ['talk'], outputs: [{ type: 'text', text: clipMsg }] };
        }
      }

      var roomItemIds = state.roomItems[state.location] || [];
      var foundId = matchItemId(tk, roomItemIds);
      if (foundId) {
        if (foundId === 'fan' && state.location === 'marcs_room' && !state.flags.marcShaved) {
          return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.marcWontGiveFan') }] };
        }
        removeItemFromRoom(state, state.location, foundId);
        addItemToInventory(state, foundId);
        var sfx = ['pickup'];

        if (foundId === 'mobile') {
          sfx.push('sms');
          return {
            state: state,
            recordUndo: true,
            sfx: sfx,
            outputs: [
              { type: 'text', text: T('commands.sys.mobileTaken') },
              {
                type: 'sms',
                speakerId: 'tom_kay',
                speakerName: T('ui.chat.tomSmsSpeaker'),
                text: T('commands.sys.mobileFirstSms')
              }
            ]
          };
        }

        var msg = T('commands.sys.takenItem', { itemName: HANGOVER.ITEMS[foundId].name });
        if (foundId === 'fan' && !state.flags.scoredFan) {
          state.flags.scoredFan = true;
          state.score += 20;
          sfx.push('score');
        }
        return { state: state, recordUndo: true, sfx: sfx, outputs: [{ type: 'text', text: msg }] };
      }

      if ((/(beans|heinz)/.test(tk) || (/(tin|can)/.test(tk) && !/opener/.test(tk))) && (hasItem(state, 'beans') || hasItem(state, 'opened_beans') || hasItem(state, 'cooked_beans'))) {
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.alreadyCarryingBeans') }] };
      }
      if (/toast/.test(tk) && hasItem(state, 'toast')) {
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.alreadyHoldingToast') }] };
      }

      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.dontSeeItem', { target: tk }) }] };
    }

    // Drop / Stage in Sean's Room
    if (cmd.verb === 'drop') {
      var dropId = matchItemId(cmd.target, state.inventory);
      if (!dropId) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.notCarryingDrop', { target: cmd.target }) }] };
      }
      removeItemFromInventory(state, dropId);
      addItemToRoom(state, state.location, dropId);
      var msg2 = T('commands.sys.droppedItem', { itemName: HANGOVER.ITEMS[dropId].name });
      if (state.location === 'seans_room') {
        if (dropId === 'duvet') msg2 = T('commands.sys.stagedDuvet');
        else if (dropId === 'fan') msg2 = T('commands.sys.stagedFan');
        else if (dropId === 'powerade') msg2 = T('commands.sys.stagedPowerade');
        else if (dropId === 'beans_on_toast') msg2 = T('commands.sys.stagedBeans');
        else if (dropId === 'mars_milkshake') msg2 = T('commands.sys.stagedMilkshake');
      }
      return { state: state, recordUndo: true, sfx: ['step'], outputs: [{ type: 'text', text: msg2 }] };
    }

    // Give X to Y
    if (cmd.verb === 'give' || cmd.verb === 'give_ambig') {
      var giveObjId = null;
      var giveNpcId = null;

      if (cmd.verb === 'give') {
        giveObjId = matchItemId(cmd.obj, state.inventory);
        giveNpcId = matchNpcId(cmd.target, state.location);
      } else {
        for (var sp = 1; sp < cmd.parts.length; sp++) {
          var left = cmd.parts.slice(0, sp).join(' ');
          var right = cmd.parts.slice(sp).join(' ');
          var n1 = matchNpcId(left, state.location);
          var o1 = matchItemId(right, state.inventory);
          if (n1 && o1) { giveNpcId = n1; giveObjId = o1; break; }
          var o2 = matchItemId(left, state.inventory);
          var n2 = matchNpcId(right, state.location);
          if (o2 && n2) { giveObjId = o2; giveNpcId = n2; break; }
        }
        if (!giveObjId) giveObjId = matchItemId(cmd.rest, state.inventory);
      }

      if (!giveObjId) {
        return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.notCarryingGive') }] };
      }

      if (!giveNpcId) {
        if (giveObjId === 'stella' && state.location === 'greenys_room') giveNpcId = 'greeny';
        else if (giveObjId === 'clippers' && state.location === 'marcs_room') giveNpcId = 'marc';
        else if (giveObjId === 'highland_toffee' && state.location === 'stus_room') giveNpcId = 'stu';
        else if (giveObjId === 'wrench' && state.location === 'broomfield_road') giveNpcId = 'dan';
      }

      if (giveObjId === 'stella' && giveNpcId === 'greeny' && state.location === 'greenys_room') {
        if (state.flags.duvetGiven) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.greenyAlreadyGaveDuvet') }] };
        var gRes = HANGOVER.NPCS.greeny.getDialog(state).options[0].run(state);
        if (gRes.scoreAwarded) state.score += gRes.scoreAwarded;
        return {
          state: state,
          recordUndo: true,
          sfx: gRes.sfx || ['talk', 'menu'],
          actionScene: gRes.actionScene || null,
          outputs: [{ type: 'text', text: gRes.text }]
        };
      }

      if (giveObjId === 'clippers' && giveNpcId === 'marc' && state.location === 'marcs_room') {
        if (state.flags.marcShaved) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.marcAlreadyShaved') }] };
        var mRes = HANGOVER.NPCS.marc.getDialog(state).options[0].run(state);
        syncRoomPicture(state);
        return { state: state, recordUndo: true, sfx: mRes.sfx || ['shave'], outputs: [{ type: 'text', text: mRes.text }] };
      }

      if (giveObjId === 'highland_toffee' && giveNpcId === 'stu' && state.location === 'stus_room') {
        if (state.flags.stuWrenchGiven) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.stuAlreadyGaveWrench') }] };
        removeItemFromInventory(state, 'highland_toffee');
        addItemToInventory(state, 'wrench');
        state.flags.stuWrenchGiven = true;
        syncRoomPicture(state);
        return { state: state, recordUndo: true, sfx: ['pickup'], outputs: [{ type: 'text', text: T('npcs.stu.topics.stu_give_toffee.reply') }] };
      }

      if (giveObjId === 'wrench' && giveNpcId === 'dan' && state.location === 'broomfield_road') {
        if (state.flags.danHasWrench) return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.danAlreadyHasWrench') }] };
        removeItemFromInventory(state, 'wrench');
        state.flags.danHasWrench = true;
        syncRoomPicture(state);
        return { state: state, recordUndo: true, sfx: ['pickup'], outputs: [{ type: 'text', text: T('npcs.dan.topics.dan_give_wrench.reply') }] };
      }

      return { state: state, recordUndo: true, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.nobodyWantsThat') }] };
    }

    // Use X (on Y)
    if (cmd.verb === 'use') {
      var uObj = cmd.obj || '';
      var uTarget = cmd.target || '';

      if (/(paracetamol|painkiller|painkillers|pill|pills|tablet|tablets)/.test(uObj)) {
        return processTurn(state, 'eat paracetamol');
      }
      if (/(ready|salted|crisps|walkers)/.test(uObj) && (hasItem(state, 'ready_salted') || state.location === 'kitchen')) {
        return processTurn(state, 'eat ' + uObj);
      }
      if (/tap|water|sink/.test(uObj)) {
        return processTurn(state, 'water');
      }
      if (/(xbox|f1|controller|pad)/.test(uObj) && state.location === 'greenys_room') {
        return processTurn(state, 'play f1');
      }
      if (/(fork|knife|spoon|cutlery|metal)/.test(uObj) && (state.location === 'kitchen' || /toaster/.test(uTarget))) {
        if (state.location === 'kitchen') {
          var tf = applyDamage(state, 'toaster_fork');
          return { state: state, sfx: tf.sfx, outputs: tf.outputs, recordUndo: true };
        }
      }
      if (/toaster/.test(uObj) && /(fork|knife|metal)/.test(uTarget) && state.location === 'kitchen') {
        var tf2 = applyDamage(state, 'toaster_fork');
        return { state: state, sfx: tf2.sfx, outputs: tf2.outputs, recordUndo: true };
      }
      if (/toilet|loo|wc/.test(uObj) && state.location === 'toilet') {
        var tu = applyDamage(state, 'toilet_ubend');
        return { state: state, sfx: tu.sfx, outputs: tu.outputs, recordUndo: true };
      }
      if (/(table|football|foosball)/.test(uObj) && state.location === 'living_room') {
        var jf = applyDamage(state, 'jamie_foosball');
        return { state: state, sfx: jf.sfx, outputs: jf.outputs, recordUndo: true };
      }
      // Open beans explicitly with tin opener
      if (
        (/(opener|camping)/.test(uObj) && (/(beans|heinz)/.test(uTarget) || (/(tin|can)/.test(uTarget) && !/opener/.test(uTarget)))) ||
        ((/(beans|heinz)/.test(uObj) || (/(tin|can)/.test(uObj) && !/opener/.test(uObj))) && /(opener|camping)/.test(uTarget))
      ) {
        var opUseRes = openBeansWithOpener(state);
        return { state: state, sfx: opUseRes.sfx, outputs: opUseRes.outputs, recordUndo: true };
      }
      if (/(opener|camping)/.test(uObj) && !uTarget) {
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.useOpenerPrompt') }] };
      }
      // Cook beans in microwave / on hob / in pan
      if (
        ((/(beans|heinz)/.test(uObj) || (/(tin|can)/.test(uObj) && !/opener/.test(uObj))) && /(microwave|hob|pan|saucepan|stove|cooker|oven|ring)/.test(uTarget)) ||
        (/(microwave|hob|pan|saucepan|stove|cooker|oven|ring)/.test(uObj) && (/(beans|heinz)/.test(uTarget) || (/(tin|can)/.test(uTarget) && !/opener/.test(uTarget))))
      ) {
        var ckUseRes = cookBeansInKitchen(state, uTarget || uObj);
        return { state: state, sfx: ckUseRes.sfx, outputs: ckUseRes.outputs, recordUndo: true };
      }
      // Put bread in toaster / use bread on toaster
      if (
        (/(bread|slice|slices|loaf|warburtons)/.test(uObj) && (!uTarget || /toaster/.test(uTarget))) ||
        (/toaster/.test(uObj) && /(bread|slice|slices|loaf|warburtons)/.test(uTarget))
      ) {
        var tstUseRes = toastBreadInKitchen(state);
        return { state: state, sfx: tstUseRes.sfx, outputs: tstUseRes.outputs, recordUndo: true };
      }
      // Put / combine beans on toast
      if (
        (/(bean|heinz)/.test(uObj) && /toast/.test(uTarget)) ||
        (/toast/.test(uObj) && /(bean|heinz)/.test(uTarget))
      ) {
        var combUseRes = combineBeansAndToast(state);
        return { state: state, sfx: combUseRes.sfx, outputs: combUseRes.outputs, actionScene: combUseRes.actionScene || null, recordUndo: true };
      }
      if (/(fiver|five|5|cash|money|note)/.test(uObj)) {
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.useFiverHint') }] };
      }
      if (/(clipper|shaver|razor)/.test(uObj) && hasItem(state, 'clippers') && state.location === 'marcs_room') {
        return processTurn(state, 'give clippers to marc');
      }
      if (/(toffee|highland)/.test(uObj) && hasItem(state, 'highland_toffee') && state.location === 'stus_room') {
        return processTurn(state, 'give highland toffee to stu');
      }
      if (/(wrench|spanner)/.test(uObj) && hasItem(state, 'wrench') && state.location === 'broomfield_road') {
        return processTurn(state, 'give wrench to dan');
      }
      if (/(stella|beer)/.test(uObj) && hasItem(state, 'stella') && state.location === 'greenys_room') {
        return processTurn(state, 'give stella to greeny');
      }
      if (/(fan|pedestal)/.test(uObj) && hasItem(state, 'fan') && state.location === 'seans_room') {
        return processTurn(state, 'drop fan');
      }
      if (/(duvet|quilt|blanket)/.test(uObj) && hasItem(state, 'duvet') && state.location === 'seans_room') {
        return processTurn(state, 'drop duvet');
      }
      if (/(mobile|phone|nokia)/.test(uObj)) {
        return processTurn(state, 'text tom');
      }
      if (/(bed|mattress)/.test(uObj) && state.location === 'seans_room') {
        var v4 = checkVictory(state);
        return { state: state, sfx: v4.wonNow ? ['score'] : ['error'], outputs: v4.outputs, recordUndo: true };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.cantUseHere') }] };
    }

    // Talk / Ask (opens interactive talking-head chat panel!)
    if (cmd.verb === 'talk') {
      var who = cmd.target || '';
      if (/tom kay/.test(who) || (who === 'tom' && state.location !== 'bathroom')) {
        state.activeDialog = null;
        return processTurn(state, 'text tom');
      }
      if (/(ste|steve|australia|aussie)/.test(who)) {
        state.activeDialog = null;
        return processTurn(state, 'call ste');
      }
      if (state.location === 'the_albany' && /(cokehead|booth|men|lads|punters)/.test(who)) {
        var chDmg2 = applyDamage(state, 'cokehead_corner');
        return { state: state, sfx: chDmg2.sfx, outputs: chDmg2.outputs, recordUndo: true };
      }
      var npcId = matchNpcId(who, state.location);
      if (!npcId) {
        var hereIds = npcsInRoom(state.location);
        if (!who && hereIds.length === 1) npcId = hereIds[0];
        else if (who === 'tom' && state.location === 'bathroom') npcId = 'tom_lindsay';
      }
      if (npcId) {
        var dOpen = openNpcDialog(state, npcId);
        return { state: state, recordUndo: true, sfx: dOpen.sfx, outputs: dOpen.outputs };
      }
      return { state: state, recordUndo: false, sfx: ['error'], outputs: [{ type: 'text', text: T('commands.sys.nobodyLikeThat') }] };
    }

    // Examine
    if (cmd.verb === 'examine') {
      var ex = cmd.target || '';

      if (/^(me|self|myself|sean|turner|balls|testicles|bollocks|nuts|body)$/.test(ex)) {
        return {
          state: state,
          recordUndo: true,
          sfx: [],
          outputs: [{ type: 'text', text: T('commands.sys.examineSelf', { hp: state.hp, maxHp: state.maxHp }) }]
        };
      }

      var invMatch = matchItemId(ex, state.inventory);
      if (invMatch) {
        var invDesc = HANGOVER.ITEMS[invMatch].desc;
        if (invMatch === 'beans' && state.flags.beansRingPullBroken) {
          invDesc += T('commands.beansPuzzle.examineBrokenRingPull');
        }
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: invDesc }] };
      }

      var rmMatch = matchItemId(ex, state.roomItems[state.location] || []);
      if (rmMatch) {
        var rmDesc = HANGOVER.ITEMS[rmMatch].desc;
        if (rmMatch === 'beans' && state.flags.beansRingPullBroken) {
          rmDesc += T('commands.beansPuzzle.examineBrokenRingPull');
        }
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: rmDesc }] };
      }
      if (/toast/.test(ex) && state.location === 'kitchen' && state.flags.toastInToaster) {
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.examineToastInToaster') }] };
      }

      var npcMatch = matchNpcId(ex, state.location);
      if (npcMatch) {
        if (npcMatch === 'marc' && state.flags.marcShaved) {
          return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('npcs.marc.shavedDesc') }] };
        }
        if (npcMatch === 'stu' && state.flags.stuWrenchGiven) {
          return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('npcs.stu.descNoWrench') }] };
        }
        if (npcMatch === 'dan' && state.flags.danHasWrench) {
          return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('npcs.dan.descWrench') }] };
        }
        return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: HANGOVER.NPCS[npcMatch].desc }] };
      }

      var sc = room.scenery || {};
      var scKeys = Object.keys(sc);
      for (var k = 0; k < scKeys.length; k++) {
        if (ex.indexOf(scKeys[k]) !== -1 || scKeys[k].indexOf(ex) !== -1) {
          if (state.location === 'kitchen' && scKeys[k] === 'cupboard') {
            state.flags.cupboardOpened = true;
            syncRoomPicture(state);
          }
          return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: sc[scKeys[k]] }] };
        }
      }

      return { state: state, recordUndo: false, sfx: [], outputs: [{ type: 'text', text: T('commands.sys.nothingRemarkable') }] };
    }

    return {
      state: state,
      recordUndo: false,
      sfx: ['error'],
      outputs: [{ type: 'text', text: T('commands.sys.unknownCommand', { raw: cmd.raw }) }]
    };
  }

  HANGOVER.createInitialState = createInitialState;
  HANGOVER.cloneState = cloneState;
  HANGOVER.formatClock = formatClock;
  HANGOVER.formatHpBar = formatHpBar;
  HANGOVER.computeFinalReport = computeFinalReport;
  HANGOVER.resolveActionScene = resolveActionScene;
  HANGOVER.processTurn = processTurn;

  // Browser DOM Controller (skipped cleanly in Node.js tests)
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var elGameShell = document.getElementById('game-shell');
    var elTitleScreen = document.getElementById('title-screen');
    var elTitleImage = document.getElementById('title-image');
    var elBtnStartNew = document.getElementById('btn-start-new');
    var elBtnContinue = document.getElementById('btn-continue');
    var elBtnTitleSound = document.getElementById('btn-title-sound');
    var elBtnTitleFullscreen = document.getElementById('btn-title-fullscreen');

    var elGameUi = document.getElementById('game-ui');
    var elCutsceneStage = document.getElementById('cutscene-stage');
    var elCutsceneTitle = document.getElementById('cutscene-title');
    var elCutscenePips = document.getElementById('cutscene-pips');
    var elCutsceneSkipBtn = document.getElementById('cutscene-skip-btn');
    var elCutsceneCanvas = document.getElementById('cutscene-canvas');
    var elCutsceneFoot = document.getElementById('cutscene-foot');
    var elCutsceneCaption = document.getElementById('cutscene-caption');
    var elOutput = document.getElementById('output');
    var elResultsPane = document.getElementById('results-pane');
    var elPromptForm = document.getElementById('prompt-form');
    var elInput = document.getElementById('cmd-input');
    var elLoc = document.getElementById('loc-name');
    var elHp = document.getElementById('hp-display');
    var elHpCanvas = document.getElementById('hp-canvas');
    var elHpNum = document.getElementById('hp-num');
    var elMoney = document.getElementById('money-display');
    var elClock = document.getElementById('clock-display');
    var elMediaRow = document.getElementById('media-row');
    var elPicPane = document.getElementById('picture-pane');
    var elPicStage = document.getElementById('picture-stage');
    var elSceneCanvas = document.getElementById('scene-canvas');
    var elEndingCanvas = document.getElementById('ending-canvas');
    var elEndingCaption = document.getElementById('ending-caption');
    var elActionHud = document.getElementById('action-hud');
    var elActionHudStats = document.getElementById('action-hud-stats');
    var elActionBailBtn = document.getElementById('action-bail-btn');
    var elActionViewport = document.getElementById('action-viewport');
    var elActionCanvas = document.getElementById('action-canvas');
    var elActionFlash = document.getElementById('action-flash');
    var elActionGate = document.getElementById('action-gate');
    var elActionGateTitle = document.getElementById('action-gate-title');
    var elActionGateL1 = document.getElementById('action-gate-l1');
    var elActionGateL2 = document.getElementById('action-gate-l2');
    var elActionGateL3 = document.getElementById('action-gate-l3');
    var elActionStartBtn = document.getElementById('action-start-btn');
    var elActionFoot = document.getElementById('action-foot');
    var elActionLeftBtn = document.getElementById('action-left-btn');
    var elActionRightBtn = document.getElementById('action-right-btn');
    var elMinimapBox = document.getElementById('minimap-box');
    var elMinimapCanvas = document.getElementById('minimap-canvas');
    var elFilofaxBar = document.getElementById('filofax-bar');
    var elExitsBar = document.getElementById('exits-bar');
    var elTabs = Array.prototype.slice.call(document.querySelectorAll('.ff-tab'));
    var elMenus = {
      files: document.getElementById('menu-files'),
      actions: document.getElementById('menu-actions'),
      goodies: document.getElementById('menu-goodies')
    };
    var elSlotModal = document.getElementById('slot-modal');
    var elSlotModalTitle = document.getElementById('slot-modal-title');
    var elSlotModalGrid = document.getElementById('slot-modal-grid');
    var elSlotModalClose = document.getElementById('slot-modal-close');
    var elSlotModalFoot = document.getElementById('slot-modal-foot');

    var state = createInitialState();
    state.phase = 'title';
    var undoStack = [];
    var cmdHistory = [];
    var historyIdx = -1;
    var lastImagePath = null;
    var openMenu = null;
    var hoveredMapRoomId = null;
    var scrollTimer = null;
    var browserFsPreferred = false;
    var lastReport = null;
    var lastEndingHeadline = null;
    var cutsceneAnimRaf = null;
    var activeCutscene = null;
    window.HANGOVER_CUTSCENE = null;
    var endingAnimRaf = null;
    var endingBgImg = null;
    var endingFrame = 0;
    var endingLastTick = 0;
    var actionAnimRaf = null;
    var activeAction = null;
    var pendingActionLeadIn = null;
    var activeActionWipe = null;
    var actionWipeRaf = null;
    var slotModalMode = null;
    window.HANGOVER_ACTION_LEADIN = null;
    window.HANGOVER_ACTION_WIPE = null;
    var headImgCache = {};
    var sceneImgCache = {};
    var headAnimTimers = [];
    var TEXT_SPEED_KEY = 'poorly_trotter_text_speed_v1';
    var TEXT_SPEED_MULT = { slow: 0.25, medium: 0.5, fast: 1.0 };
    var textSpeed = 'medium';
    try {
      var savedSpd = localStorage.getItem(TEXT_SPEED_KEY);
      if (savedSpd && TEXT_SPEED_MULT[savedSpd]) textSpeed = savedSpd;
    } catch (_e) {}

    function getTextSpeedLabel() {
      if (textSpeed === 'slow') return T('ui.menus.textSpeedSlow');
      if (textSpeed === 'fast') return T('ui.menus.textSpeedFast');
      return T('ui.menus.textSpeedMedium');
    }

    function cycleTextSpeed() {
      textSpeed = textSpeed === 'medium' ? 'slow' : (textSpeed === 'slow' ? 'fast' : 'medium');
      try { localStorage.setItem(TEXT_SPEED_KEY, textSpeed); } catch (_e) {}
      return textSpeed;
    }

    var introRevealActive = false;
    var introRevealTimers = [];
    var typeQueue = [];
    var typeRaf = null;
    var typeLastTs = 0;
    var typeCarry = 0;
    window.HANGOVER_IS_TYPING = false;

    function isElementTyping(el) {
      if (!el) return false;
      for (var i = 0; i < typeQueue.length; i++) {
        if (typeQueue[i].el === el) return true;
      }
      return false;
    }

    function pruneTypewriterForEl(el) {
      for (var i = typeQueue.length - 1; i >= 0; i--) {
        if (typeQueue[i].el === el) {
          typeQueue.splice(i, 1);
        }
      }
      if (typeQueue.length === 0) {
        if (typeRaf) {
          cancelAnimationFrame(typeRaf);
          typeRaf = null;
        }
        typeCarry = 0;
        window.HANGOVER_IS_TYPING = false;
      }
    }

    function pruneTypewriter() {
      for (var i = typeQueue.length - 1; i >= 0; i--) {
        if (!document.body.contains(typeQueue[i].el)) {
          typeQueue.splice(i, 1);
        }
      }
      if (typeQueue.length === 0) {
        if (typeRaf) {
          cancelAnimationFrame(typeRaf);
          typeRaf = null;
        }
        typeCarry = 0;
        window.HANGOVER_IS_TYPING = false;
      }
    }

    function cancelTypewriter() {
      if (typeRaf) {
        cancelAnimationFrame(typeRaf);
        typeRaf = null;
      }
      typeQueue = [];
      typeCarry = 0;
      window.HANGOVER_IS_TYPING = false;
    }

    var ITEM_OBTAINED_RE = /\[(?:Taken|Got):[^\]]+\]|^Taken: [^\n.]+(?:\.)?/gm;

    function getItemHighlightRanges(fullText) {
      var ranges = [];
      if (!fullText) return ranges;
      ITEM_OBTAINED_RE.lastIndex = 0;
      var m;
      while ((m = ITEM_OBTAINED_RE.exec(fullText)) !== null) {
        ranges.push([m.index, m.index + m[0].length]);
      }
      return ranges;
    }

    function renderTypedText(el, fullText, shownCount, ranges) {
      if (!el) return;
      var len = Math.min(fullText.length, Math.max(0, shownCount));
      if (!ranges || ranges.length === 0) {
        el.textContent = fullText.slice(0, len);
        return;
      }
      el.textContent = '';
      var pos = 0;
      for (var i = 0; i < ranges.length; i++) {
        var rStart = ranges[i][0];
        var rEnd = ranges[i][1];
        if (rStart >= len) break;
        if (rStart > pos) {
          el.appendChild(document.createTextNode(fullText.slice(pos, rStart)));
        }
        var sliceEnd = Math.min(len, rEnd);
        if (sliceEnd > rStart) {
          var sp = document.createElement('span');
          sp.className = 'item-obtained';
          sp.textContent = fullText.slice(rStart, sliceEnd);
          el.appendChild(sp);
        }
        pos = sliceEnd;
      }
      if (pos < len) {
        el.appendChild(document.createTextNode(fullText.slice(pos, len)));
      }
    }

    function flushTypewriter() {
      if (typeRaf) {
        cancelAnimationFrame(typeRaf);
        typeRaf = null;
      }
      var items = typeQueue;
      typeQueue = [];
      typeCarry = 0;
      window.HANGOVER_IS_TYPING = false;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it || !it.el || !document.body.contains(it.el)) continue;
        it.el.hidden = false;
        renderTypedText(it.el, it.fullText, it.fullText.length, it.ranges);
        if (typeof it.onDone === 'function') it.onDone();
      }
      scrollOutputToBottom();
    }

    function stepTypewriter(ts) {
      if (typeQueue.length === 0) {
        typeRaf = null;
        typeCarry = 0;
        window.HANGOVER_IS_TYPING = false;
        return;
      }
      if (!typeLastTs) typeLastTs = ts;
      var dt = Math.min(0.05, Math.max(0.004, (ts - typeLastTs) / 1000));
      typeLastTs = ts;

      var totalRem = 0;
      for (var k = 0; k < typeQueue.length; k++) {
        totalRem += Math.max(0, typeQueue[k].fullText.length - typeQueue[k].shown);
      }
      var baseCps = Math.min(340, Math.max(185, totalRem * 0.85));
      var cps = baseCps * (TEXT_SPEED_MULT[textSpeed] || 0.5);
      typeCarry += cps * dt;
      var budget = Math.floor(typeCarry);
      if (budget > 0) typeCarry -= budget;

      var advanced = false;
      while (typeQueue.length > 0 && (budget > 0 || typeQueue[0].fullText.length === 0)) {
        var cur = typeQueue[0];
        if (!cur.el || !document.body.contains(cur.el)) {
          typeQueue.shift();
          continue;
        }
        if (cur.el.hidden) {
          cur.el.hidden = false;
          advanced = true;
        }
        var rem = cur.fullText.length - cur.shown;
        if (rem <= 0) {
          typeQueue.shift();
          if (typeof cur.onDone === 'function') cur.onDone();
          continue;
        }
        var take = Math.min(rem, budget);
        cur.shown += take;
        budget -= take;
        renderTypedText(cur.el, cur.fullText, cur.shown, cur.ranges);
        advanced = true;
        if (cur.shown >= cur.fullText.length) {
          typeQueue.shift();
          if (typeof cur.onDone === 'function') cur.onDone();
        }
      }

      if (advanced) {
        scrollOutputToBottom();
      }

      if (typeQueue.length > 0) {
        typeRaf = requestAnimationFrame(stepTypewriter);
      } else {
        typeRaf = null;
        typeCarry = 0;
        window.HANGOVER_IS_TYPING = false;
      }
    }

    function enqueueTypeText(el, fullText, opts) {
      if (!el) return;
      var text = String(fullText || '');
      if (!text) {
        el.hidden = false;
        el.textContent = '';
        if (opts && typeof opts.onDone === 'function') opts.onDone();
        return;
      }
      el.textContent = '';
      if (opts && opts.hideUntilActive && typeQueue.length > 0) {
        el.hidden = true;
      } else {
        el.hidden = false;
      }
      typeQueue.push({
        el: el,
        fullText: text,
        ranges: getItemHighlightRanges(text),
        shown: 0,
        onDone: opts && opts.onDone
      });
      window.HANGOVER_IS_TYPING = true;
      if (!typeRaf) {
        typeLastTs = performance.now();
        typeCarry = 2; // Kick off first visible characters immediately on frame 1
        typeRaf = requestAnimationFrame(stepTypewriter);
      }
    }

    function isNativeFullscreen() {
      return !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
    }

    function isFullscreenActive() {
      return !!(isNativeFullscreen() || browserFsPreferred);
    }

    function syncFullscreenUi() {
      var active = isFullscreenActive();
      if (elGameShell) {
        elGameShell.classList.toggle('is-browser-fullscreen', active);
      }
      if (elBtnTitleFullscreen) {
        elBtnTitleFullscreen.textContent = active ? T('ui.titleScreen.fullscreenOn') : T('ui.titleScreen.fullscreenOff');
      }
    }

    function toggleFullscreen(forceOn) {
      var targetOn = typeof forceOn === 'boolean' ? forceOn : !isFullscreenActive();
      if (!targetOn) {
        browserFsPreferred = false;
        var exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if (isNativeFullscreen() && exitFn) {
          try {
            var pExit = exitFn.call(document);
            if (pExit && typeof pExit.catch === 'function') pExit.catch(function () {});
          } catch (e) {}
        }
        syncFullscreenUi();
        return;
      }

      browserFsPreferred = true;
      var root = document.documentElement || elGameShell || document.body;
      var reqFn = root && (root.requestFullscreen || root.webkitRequestFullscreen || root.mozRequestFullScreen || root.msRequestFullscreen);
      if (reqFn) {
        try {
          var pReq = reqFn.call(root);
          if (pReq && typeof pReq.catch === 'function') pReq.catch(function () {});
        } catch (e) {}
      }
      syncFullscreenUi();
    }

    function resolveImageSrc(relPath) {
      if (!relPath) return '';
      if (window.HANGOVER_INLINE_IMAGES && window.HANGOVER_INLINE_IMAGES[relPath]) {
        return window.HANGOVER_INLINE_IMAGES[relPath];
      }
      return relPath;
    }

    if (elTitleImage) {
      elTitleImage.src = resolveImageSrc(HANGOVER.CONFIG.titleImage);
    }

    function applyScriptUiLabels() {
      document.title = T('meta.pageTitle') || document.title;
      var h1 = document.getElementById('title-heading');
      var sub = document.getElementById('title-sub');
      var by = document.getElementById('title-byline');
      var tf = document.getElementById('title-foot');
      var hpLbl = document.querySelector('#hp-display .hp-label');
      if (h1) h1.textContent = T('meta.title');
      if (sub) sub.textContent = T('meta.subtitle');
      if (by) by.textContent = T('meta.byline');
      if (elBtnStartNew) elBtnStartNew.textContent = T('ui.titleScreen.newGame');
      if (elBtnContinue) elBtnContinue.textContent = T('ui.titleScreen.continueGame');
      if (tf) tf.textContent = T('ui.titleScreen.foot');
      if (hpLbl) hpLbl.textContent = T('ui.topBar.hpLabel');
      if (elCutsceneSkipBtn) elCutsceneSkipBtn.textContent = T('ui.cutscene.skipBtn');
      if (elActionBailBtn) elActionBailBtn.textContent = T('minigames.common.bailBtn');
      if (elActionStartBtn) elActionStartBtn.textContent = T('minigames.common.startBtn');
      if (elActionLeftBtn) elActionLeftBtn.textContent = T('minigames.common.leftBtn');
      if (elActionRightBtn) elActionRightBtn.textContent = T('minigames.common.rightBtn');
      if (elSlotModalClose) elSlotModalClose.textContent = T('ui.slotModal.closeBtn');
      for (var ti = 0; ti < elTabs.length; ti++) {
        var dk = elTabs[ti].getAttribute('data-menu');
        if (dk === 'files') elTabs[ti].textContent = T('ui.menus.tabFiles');
        else if (dk === 'actions') elTabs[ti].textContent = T('ui.menus.tabActions');
        else if (dk === 'goodies') elTabs[ti].textContent = T('ui.menus.tabGoodies');
      }
    }
    applyScriptUiLabels();

    function getSceneImageAsset(relPath, onReady) {
      if (!relPath) return null;
      var cached = sceneImgCache[relPath];
      if (!cached) {
        cached = new Image();
        cached.src = resolveImageSrc(relPath);
        sceneImgCache[relPath] = cached;
      }
      if (!cached.complete && onReady) {
        cached.addEventListener('load', onReady, { once: true });
        cached.addEventListener('error', onReady, { once: true });
      }
      return cached;
    }

    var ITEM_OVERLAY_SPRITES = {
      mobile: 'assets/img/overlays/item_mobile.png',
      fan: 'assets/img/overlays/fan_marc.png',
      clippers: 'assets/img/overlays/item_clippers.png',
      paracetamol: 'assets/img/overlays/item_paracetamol.png',
      tin_opener: 'assets/img/overlays/item_tin_opener.png',
      stella: 'assets/img/overlays/item_stella.png',
      albany_fiver: 'assets/img/overlays/item_albany_fiver.png',
      fiver: 'assets/img/overlays/item_fiver.png',
      bread: 'assets/img/overlays/item_bread.png',
      toast: 'assets/img/overlays/item_bread.png',
      beans: 'assets/img/overlays/item_heinz_tin.png',
      opened_beans: 'assets/img/overlays/item_heinz_tin.png',
      cooked_beans: 'assets/img/overlays/item_heinz_tin.png',
      beans_on_toast: 'assets/img/overlays/item_beans_plate.png',
      powerade: 'assets/img/overlays/item_powerade_pack.png',
      mars_milkshake: 'assets/img/overlays/item_milkshake.png',
      chips: 'assets/img/overlays/item_chips_gravy.png',
      wrench: 'assets/img/overlays/item_wrench.png'
    };

    function getSceneOverlays(curState, locOverride) {
      if (!curState || curState.dead || curState.won) return [];
      var loc = locOverride || curState.location;
      var overlays = [];
      var handled = {};

      if (loc === 'kitchen') {
        var tonyHere = !!(curState.flags && curState.flags.tonyInKitchen);
        if (roomHasItem(curState, 'kitchen', 'mobile')) {
          if (!tonyHere) overlays.push({ src: 'assets/img/overlays/item_mobile.png', x: 186, y: 144 });
          handled.mobile = true;
        }
        if (roomHasItem(curState, 'kitchen', 'beans') || roomHasItem(curState, 'kitchen', 'opened_beans')) {
          overlays.push({ src: 'assets/img/overlays/item_heinz_tin.png', x: 50, y: 101 });
          handled.beans = true;
          handled.opened_beans = true;
        } else if (roomHasItem(curState, 'kitchen', 'beans_on_toast')) {
          overlays.push({ src: 'assets/img/overlays/item_beans_plate.png', x: 114, y: 99 });
          handled.beans_on_toast = true;
        }
        if (roomHasItem(curState, 'kitchen', 'bread')) {
          overlays.push({ src: 'assets/img/overlays/item_bread.png', x: 116, y: 100 });
          handled.bread = true;
        }
        if (roomHasItem(curState, 'kitchen', 'paracetamol')) {
          if (!tonyHere) overlays.push({ src: 'assets/img/overlays/item_paracetamol.png', x: 224, y: 86 });
          handled.paracetamol = true;
        }
        if (curState.flags && curState.flags.cupboardOpened) {
          overlays.push({
            src: !curState.flags.openCrispsTaken
              ? 'assets/img/overlays/crisps_ready_full.png'
              : 'assets/img/overlays/crisps_ready_empty.png',
            x: 118,
            y: 127
          });
          overlays.push({
            src: !curState.flags.sealedCrispsOpened
              ? 'assets/img/overlays/crisps_sealed_full.png'
              : 'assets/img/overlays/crisps_sealed_ripped.png',
            x: 119,
            y: 152
          });
        }
      } else if (loc === 'living_room') {
        if (!curState.flags.stellaTaken) {
          overlays.push({ src: 'assets/img/overlays/item_stella_fridge.png', x: 135, y: 58 });
          handled.stella = true;
        }
      } else if (loc === 'marcs_room') {
        if (roomHasItem(curState, 'marcs_room', 'fan')) {
          overlays.push({ src: 'assets/img/overlays/fan_marc.png', x: 107, y: 44 });
          handled.fan = true;
        }
      } else if (loc === 'bathroom') {
        if (roomHasItem(curState, 'bathroom', 'paracetamol')) {
          overlays.push({ src: 'assets/img/overlays/item_paracetamol.png', x: 256, y: 118 });
          handled.paracetamol = true;
        }
      } else if (loc === 'toilet') {
      } else if (loc === 'shower') {
        if (!curState.flags.openerTaken) {
          overlays.push({ src: 'assets/img/overlays/item_tin_opener.png', x: 177, y: 156 });
          handled.tin_opener = true;
        }
      } else if (loc === 'broomfield_road') {
        if (curState.flags && curState.flags.danHasWrench) {
          overlays.push({ src: 'assets/img/overlays/dan_wrench_hat.png', x: 53, y: 72 });
        }
      } else if (loc === 'the_albany') {
        if (roomHasItem(curState, 'the_albany', 'albany_fiver') && !curState.flags.albanyFiverTaken) {
          overlays.push({ src: 'assets/img/overlays/item_albany_fiver.png', x: 248, y: 133 });
          handled.albany_fiver = true;
        }
      } else if (loc === 'seans_room') {
        if (roomHasItem(curState, 'seans_room', 'duvet')) {
          overlays.push({ src: 'assets/img/overlays/sean_duvet.png', x: 49, y: 89 });
          handled.duvet = true;
        }
        if (roomHasItem(curState, 'seans_room', 'fan')) {
          overlays.push({ src: 'assets/img/overlays/sean_fan.png', x: 196, y: 76 });
          handled.fan = true;
        }
        if (roomHasItem(curState, 'seans_room', 'beans_on_toast')) {
          overlays.push({ src: 'assets/img/overlays/item_beans_plate.png', x: 190, y: 94 });
          handled.beans_on_toast = true;
        }
        if (roomHasItem(curState, 'seans_room', 'powerade')) {
          overlays.push({ src: 'assets/img/overlays/item_powerade_pack.png', x: 232, y: 128 });
          handled.powerade = true;
        }
        if (roomHasItem(curState, 'seans_room', 'mars_milkshake')) {
          overlays.push({ src: 'assets/img/overlays/item_milkshake.png', x: 262, y: 128 });
          handled.mars_milkshake = true;
        }
      }

      // Generic floor placement for any manually dropped items without bespoke coords
      var roomList = (curState.roomItems && curState.roomItems[loc]) || [];
      var slotIdx = 0;
      for (var i = 0; i < roomList.length; i++) {
        var id = roomList[i];
        if (handled[id]) continue;
        var sp = ITEM_OVERLAY_SPRITES[id];
        if (!sp) continue;
        overlays.push({ src: sp, x: 42 + (slotIdx % 5) * 44, y: 146 });
        slotIdx += 1;
      }
      return overlays;
    }

    var ROOM_VARIANT_PRELOADS = {
      kitchen: [
        'assets/img/kitchen.png',
        'assets/img/kitchen_open.png',
        'assets/img/kitchen_tony.png',
        'assets/img/overlays/crisps_ready_full.png',
        'assets/img/overlays/crisps_ready_empty.png',
        'assets/img/overlays/crisps_sealed_full.png',
        'assets/img/overlays/crisps_sealed_ripped.png'
      ],
      marcs_room: ['assets/img/marcs_room_bald.png'],
      greenys_room: ['assets/img/greenys_room_noduv.png'],
      stus_room: ['assets/img/stus_room_nowrench.png'],
      the_albany: ['assets/img/the_albany_noclippers.png'],
      broomfield_road: ['assets/img/overlays/dan_wrench_hat.png']
    };

    var ROOM_HEAD_PRELOADS = {
      kitchen: ['tony_kitchen'],
      marcs_room: ['marc_bald'],
      broomfield_road: ['dan_wrench']
    };

    function preloadRoomAssets(curState) {
      if (!curState || curState.dead || curState.won) return;
      var loc = curState.location;
      var variants = ROOM_VARIANT_PRELOADS[loc] || [];
      for (var i = 0; i < variants.length; i++) {
        getSceneImageAsset(variants[i]);
      }
      var heads = ROOM_HEAD_PRELOADS[loc] || [];
      for (var h = 0; h < heads.length; h++) {
        getHeadImage(heads[h]);
      }
      var room = HANGOVER.ROOMS && HANGOVER.ROOMS[loc];
      if (room && room.exits) {
        var seenNext = {};
        var dirs = Object.keys(room.exits);
        for (var d = 0; d < dirs.length; d++) {
          var nextId = room.exits[dirs[d]];
          if (!nextId || seenNext[nextId]) continue;
          seenNext[nextId] = true;
          var nextImg = getRoomImage(curState, nextId);
          if (nextImg) getSceneImageAsset(nextImg);
          var nextOvs = getSceneOverlays(curState, nextId);
          for (var oi = 0; oi < nextOvs.length; oi++) {
            getSceneImageAsset(nextOvs[oi].src);
          }
        }
      }
    }

    function renderSceneCanvas() {
      if (!elSceneCanvas || !state.activeImage) return;
      var ctx = elSceneCanvas.getContext('2d');
      if (!ctx) return;

      var baseImg = getSceneImageAsset(state.activeImage, renderSceneCanvas);
      var ovs = getSceneOverlays(state);
      var ovImgs = [];
      for (var i = 0; i < ovs.length; i++) {
        ovImgs.push(getSceneImageAsset(ovs[i].src, renderSceneCanvas));
      }

      // Hold the previous frame until BOTH the base room image and all overlays finish loading
      if (!baseImg || !baseImg.complete || baseImg.naturalWidth <= 0) {
        return;
      }
      for (var w = 0; w < ovImgs.length; w++) {
        if (ovImgs[w] && !ovImgs[w].complete) {
          return;
        }
      }

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(baseImg, 0, 0, 320, 180);

      for (var j = 0; j < ovs.length; j++) {
        var oImg = ovImgs[j];
        if (oImg && oImg.complete && oImg.naturalWidth > 0) {
          ctx.drawImage(oImg, ovs[j].x, ovs[j].y);
        }
      }

      elSceneCanvas.setAttribute('aria-label', state.activeCaption || '');
      window.HANGOVER_SCENE_STATE = {
        location: state.location,
        baseImage: state.activeImage,
        overlays: ovs.map(function (o) { return o.src; })
      };
      preloadRoomAssets(state);
    }

    function getHeadImage(speakerId) {
      if (!speakerId) return null;
      if (!headImgCache[speakerId]) {
        var im = new Image();
        im.src = resolveImageSrc('assets/img/heads/' + speakerId + '.png');
        headImgCache[speakerId] = im;
      }
      return headImgCache[speakerId];
    }

    function clearHeadTimers() {
      for (var i = 0; i < headAnimTimers.length; i++) {
        clearInterval(headAnimTimers[i]);
      }
      headAnimTimers = [];
    }

    function animateTalkHead(canvas, speakerId, typingEl) {
      if (!canvas || !speakerId) return;
      var ctx = canvas.getContext('2d');
      var img = getHeadImage(speakerId);
      if (!ctx || !img) return;

      function drawFrame(openMouth) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 96, 96);
        if (!img.complete || img.naturalWidth < 192) return;
        var sx = openMouth ? 96 : 0;
        ctx.drawImage(img, sx, 0, 96, 96, 0, 0, 96, 96);
      }

      if (img.complete) {
        drawFrame(false);
      } else {
        img.addEventListener('load', function () { drawFrame(false); }, { once: true });
      }

      var tick = 0;
      var iv = setInterval(function () {
        if (!document.body.contains(canvas)) {
          clearInterval(iv);
          return;
        }
        tick += 1;
        var stillTyping = typingEl ? isElementTyping(typingEl) : false;
        if ((!stillTyping && tick >= 6) || tick >= 44) {
          clearInterval(iv);
          drawFrame(false);
          return;
        }
        drawFrame(tick % 2 === 1);
      }, 125);
      headAnimTimers.push(iv);
    }

    function disablePastDialogButtons() {
      var btns = elOutput.querySelectorAll('.dialog-opt:not([disabled])');
      for (var i = 0; i < btns.length; i++) {
        btns[i].disabled = true;
      }
    }

    function scrollOutputToBottom() {
      if (state && (state.won || state.dead)) {
        var reps = elOutput.querySelectorAll('.entry-report');
        if (reps && reps.length > 0) {
          reps[reps.length - 1].scrollIntoView({ block: 'start' });
          return;
        }
      }
      var chats = elOutput.querySelectorAll('.chat-panel');
      if (chats && chats.length > 0 && ((state && state.activeDialog) || elOutput.querySelector('.transient-chat-panel'))) {
        var activeChat = chats[chats.length - 1];
        if (activeChat.offsetHeight + 16 > elOutput.clientHeight) {
          var outRect = elOutput.getBoundingClientRect();
          var chatRect = activeChat.getBoundingClientRect();
          elOutput.scrollTop = Math.max(0, elOutput.scrollTop + (chatRect.top - outRect.top) - 4);
        } else {
          elOutput.scrollTop = elOutput.scrollHeight;
        }
        return;
      }
      elOutput.scrollTop = elOutput.scrollHeight;
    }

    function scheduleScrollSync() {
      scrollOutputToBottom();
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(scrollOutputToBottom, 260);
    }

    elPicStage.addEventListener('transitionend', scrollOutputToBottom);

    function syncAudioMood() {
      if (!HANGOVER.AUDIO) return;
      if (activeCutscene) {
        HANGOVER.AUDIO.setMood(activeCutscene.kind === 'outro' ? 'victory' : 'hangover');
        return;
      }
      HANGOVER.AUDIO.setMood(HANGOVER.AUDIO.getMoodForState(state));
    }

    function playAudioList(sfxList) {
      if (!HANGOVER.AUDIO || !sfxList) return;
      for (var i = 0; i < sfxList.length; i++) {
        HANGOVER.AUDIO.playSfx(sfxList[i]);
      }
    }

    var hpFxTimer = null;
    function triggerHpFeedback(kind) {
      if (!document.body || !elGameShell) return;
      document.body.classList.remove('is-hp-hurt', 'is-hp-heal');
      elGameShell.classList.remove('is-screen-shake');
      if (hpFxTimer) {
        clearTimeout(hpFxTimer);
        hpFxTimer = null;
      }
      void elGameShell.offsetWidth;
      if (kind === 'hurt') {
        document.body.classList.add('is-hp-hurt');
        elGameShell.classList.add('is-screen-shake');
        hpFxTimer = setTimeout(function () {
          document.body.classList.remove('is-hp-hurt');
          elGameShell.classList.remove('is-screen-shake');
          hpFxTimer = null;
        }, 380);
      } else if (kind === 'heal') {
        document.body.classList.add('is-hp-heal');
        hpFxTimer = setTimeout(function () {
          document.body.classList.remove('is-hp-heal');
          hpFxTimer = null;
        }, 420);
      }
    }

    // Live Pixel Minimap matching HQ Floorplan.png geometry + Split Street/Shop/Pub Strip
    var HQ_FLOOR_SHAPES = {
      kitchen:       { rects: [[20, 4, 24, 22]], dot: [32, 15] },
      bathroom:      { rects: [[20, 26, 24, 16]], dot: [32, 34] },
      living_room:   { rects: [[44, 4, 28, 38]], dot: [58, 22] },
      greenys_room:  { rects: [[4, 42, 26, 44]], dot: [17, 64] },
      upper_landing: { rects: [[30, 42, 30, 8], [44, 50, 16, 14]], dot: [52, 52], seam: [45, 49, 14, 2] },
      toilet:        { rects: [[30, 50, 14, 14]], dot: [37, 57] },
      shower:        { rects: [[30, 64, 14, 14]], dot: [37, 71] },
      lower_landing: { rects: [[44, 64, 16, 22], [30, 78, 14, 8]], dot: [52, 74], seam: [43, 79, 2, 6] },
      marcs_room:    { rects: [[60, 42, 32, 34]], dot: [76, 59] },
      seans_room:    { rects: [[4, 86, 40, 28]], dot: [24, 100] },
      stus_room:     { rects: [[44, 86, 48, 28], [80, 76, 12, 10]], dot: [68, 100], seam: [81, 85, 10, 2] }
    };

    var STREET_SHAPES = {
      broomfield_road:  { rect: [102, 8, 50, 15], tagKey: 'ui.minimapTags.broomfield_road' },
      outside_alcobox:  { rect: [102, 31, 24, 16], tagKey: 'ui.minimapTags.outside_alcobox' },
      alcobox:          { rect: [128, 31, 24, 16], tagKey: 'ui.minimapTags.alcobox' },
      outside_catch:    { rect: [102, 55, 24, 16], tagKey: 'ui.minimapTags.outside_catch' },
      catch_of_the_day: { rect: [128, 55, 24, 16], tagKey: 'ui.minimapTags.catch_of_the_day' },
      the_albany:       { rect: [102, 84, 30, 17], tagKey: 'ui.minimapTags.the_albany' },
      albany_gents:     { rect: [134, 84, 18, 17], tagKey: 'ui.minimapTags.albany_gents' }
    };

    function canUseMapNavigation() {
      return !!(
        state &&
        state.phase === 'playing' &&
        !state.dead &&
        !state.won &&
        !introRevealActive &&
        !activeAction &&
        !activeCutscene &&
        !pendingActionLeadIn &&
        !activeActionWipe &&
        !slotModalMode
      );
    }

    function getReachableExitMap(curState) {
      var map = {};
      if (!curState || curState.phase !== 'playing' || curState.dead || curState.won) return map;
      var room = getRoom(curState);
      if (!room || !room.exits) return map;
      var labels = room.exitLabels || {};
      var order = ['n', 's', 'e', 'w', 'nw', 'sw', 'u', 'd', 'in', 'out'];
      for (var i = 0; i < order.length; i++) {
        var d = order[i];
        var target = room.exits[d];
        if (!target) continue;
        if (!map[target] || labels[d]) {
          map[target] = d;
        }
      }
      return map;
    }

    function getMinimapRoomAt(mx, my) {
      var hqKeys = Object.keys(HQ_FLOOR_SHAPES);
      for (var i = 0; i < hqKeys.length; i++) {
        var id = hqKeys[i];
        var rects = HQ_FLOOR_SHAPES[id].rects;
        for (var j = 0; j < rects.length; j++) {
          var r = rects[j];
          if (mx >= r[0] && mx < r[0] + r[2] && my >= r[1] && my < r[1] + r[3]) {
            return id;
          }
        }
      }
      // Stepped staircase acts as a shortcut between Lower Landing and Broomfield Rd
      if (mx >= 60 && mx < 80 && my >= 76 && my < 86) {
        if (state.location === 'lower_landing') return 'broomfield_road';
        if (state.location === 'broomfield_road') return 'lower_landing';
      }
      var stKeys = Object.keys(STREET_SHAPES);
      for (var s = 0; s < stKeys.length; s++) {
        var sid = stKeys[s];
        var sr = STREET_SHAPES[sid].rect;
        if (mx >= sr[0] && mx < sr[0] + sr[2] && my >= sr[1] && my < sr[1] + sr[3]) {
          return sid;
        }
      }
      return null;
    }

    function getReachableFill(isVisited, isHovered) {
      if (isHovered) return '#346AA0';
      return isVisited ? '#162A42' : '#28527A';
    }

    function renderMinimap() {
      if (!elMinimapCanvas) return;
      var ctx = elMinimapCanvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 156, 120);

      var reachable = getReachableExitMap(state);

      var hqKeys = Object.keys(HQ_FLOOR_SHAPES);
      for (var i = 0; i < hqKeys.length; i++) {
        var id = hqKeys[i];
        var spec = HQ_FLOOR_SHAPES[id];
        var isHere = state.location === id;
        var visited = !!(state.visitedRooms && state.visitedRooms[id]);
        var isReach = !!reachable[id];
        var isHov = isReach && hoveredMapRoomId === id;
        var fill = isHere
          ? '#FFFFFF'
          : isReach
            ? getReachableFill(visited, isHov)
            : (visited ? '#1C1C1C' : '#080808');
        var edge = isHere ? '#FFFFFF' : visited ? '#9E9E9E' : '#3C3C3C';

        for (var j = 0; j < spec.rects.length; j++) {
          var r = spec.rects[j];
          ctx.fillStyle = fill;
          ctx.fillRect(r[0], r[1], r[2], r[3]);
          ctx.strokeStyle = edge;
          ctx.lineWidth = 1;
          ctx.strokeRect(r[0] + 0.5, r[1] + 0.5, r[2] - 1, r[3] - 1);
        }
        if (spec.seam) {
          ctx.fillStyle = fill;
          ctx.fillRect(spec.seam[0], spec.seam[1], spec.seam[2], spec.seam[3]);
        }
        if (isHere) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(spec.dot[0] - 2, spec.dot[1] - 2, 4, 4);
        }
      }

      // Stepped staircase inside [60, 76, 20, 10]
      var stairTarget = state.location === 'lower_landing'
        ? 'broomfield_road'
        : (state.location === 'broomfield_road' ? 'lower_landing' : null);
      var stairReach = !!(stairTarget && reachable[stairTarget]);
      var stairVis = !!(stairTarget && state.visitedRooms && state.visitedRooms[stairTarget]);
      ctx.fillStyle = stairReach
        ? getReachableFill(stairVis, hoveredMapRoomId === stairTarget)
        : '#141414';
      ctx.fillRect(60, 76, 20, 10);
      ctx.strokeStyle = '#6E6E6E';
      ctx.lineWidth = 1;
      ctx.strokeRect(60.5, 76.5, 19, 9);
      for (var sx = 63; sx <= 75; sx += 3) {
        ctx.fillStyle = '#888888';
        ctx.fillRect(sx, 78, 1, 6);
      }

      // Doorway gaps matching HQ Floorplan.png
      ctx.fillStyle = '#707070';
      ctx.fillRect(43, 12, 2, 6);
      ctx.fillRect(50, 41, 6, 2);
      ctx.fillRect(34, 41, 6, 2);
      ctx.fillRect(29, 43, 2, 5);
      ctx.fillRect(34, 49, 6, 2);
      ctx.fillRect(59, 52, 2, 6);
      ctx.fillRect(34, 77, 6, 2);
      ctx.fillRect(34, 85, 6, 2);
      ctx.fillRect(48, 85, 6, 2);

      // Path from HQ stairs out to Broomfield Rd + Street/Shop/Pub links
      ctx.fillStyle = '#686868';
      ctx.fillRect(80, 80, 18, 2);
      ctx.fillRect(96, 15, 2, 67);
      ctx.fillRect(96, 15, 6, 2);
      ctx.fillRect(113, 23, 2, 8);
      ctx.fillRect(126, 38, 2, 2);
      ctx.fillRect(113, 47, 2, 8);
      ctx.fillRect(126, 62, 2, 2);
      ctx.fillRect(113, 71, 2, 13);
      ctx.fillRect(132, 91, 2, 2);

      // Dashed street separator showing The Albany opposite Catch of the Day
      for (var dx = 102; dx < 152; dx += 5) {
        ctx.fillStyle = '#555555';
        ctx.fillRect(dx, 77, 3, 1);
      }

      var stKeys = Object.keys(STREET_SHAPES);
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (var s = 0; s < stKeys.length; s++) {
        var sid = stKeys[s];
        var st = STREET_SHAPES[sid];
        var sr = st.rect;
        var stHere = state.location === sid;
        var stVis = !!(state.visitedRooms && state.visitedRooms[sid]);
        var stReach = !!reachable[sid];
        var stHov = stReach && hoveredMapRoomId === sid;

        if (stHere) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(sr[0], sr[1], sr[2], sr[3]);
          ctx.fillStyle = '#000000';
        } else {
          ctx.fillStyle = stReach
            ? getReachableFill(stVis, stHov)
            : (stVis ? '#1C1C1C' : '#080808');
          ctx.fillRect(sr[0], sr[1], sr[2], sr[3]);
          ctx.strokeStyle = stVis ? '#9E9E9E' : '#3C3C3C';
          ctx.lineWidth = 1;
          ctx.strokeRect(sr[0] + 0.5, sr[1] + 0.5, sr[2] - 1, sr[3] - 1);
          ctx.fillStyle = stHov ? '#FFFFFF' : (stReach ? '#E2E2E2' : '#C8C8C8');
        }
        if (stHere || stVis) {
          ctx.fillText(T(st.tagKey), sr[0] + Math.floor(sr[2] / 2), sr[1] + Math.floor(sr[3] / 2) + 1);
        }
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    if (elMinimapCanvas) {
      elMinimapCanvas.addEventListener('pointermove', function (ev) {
        if (!canUseMapNavigation()) {
          if (hoveredMapRoomId !== null) {
            hoveredMapRoomId = null;
            elMinimapCanvas.classList.remove('is-clickable');
            renderMinimap();
          }
          return;
        }
        var rect = elMinimapCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var mx = (ev.clientX - rect.left) * (156 / rect.width);
        var my = (ev.clientY - rect.top) * (120 / rect.height);
        var hitId = getMinimapRoomAt(mx, my);
        var reachable = getReachableExitMap(state);
        var nextHover = (hitId && reachable[hitId]) ? hitId : null;
        elMinimapCanvas.classList.toggle('is-clickable', !!nextHover);
        if (nextHover !== hoveredMapRoomId) {
          hoveredMapRoomId = nextHover;
          renderMinimap();
        }
      });

      elMinimapCanvas.addEventListener('pointerleave', function () {
        elMinimapCanvas.classList.remove('is-clickable');
        if (hoveredMapRoomId !== null) {
          hoveredMapRoomId = null;
          renderMinimap();
        }
      });

      elMinimapCanvas.addEventListener('click', function (ev) {
        if (!canUseMapNavigation()) return;
        var rect = elMinimapCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var mx = (ev.clientX - rect.left) * (156 / rect.width);
        var my = (ev.clientY - rect.top) * (120 / rect.height);
        var hitId = getMinimapRoomAt(mx, my);
        var reachable = getReachableExitMap(state);
        var dir = hitId && reachable[hitId];
        if (!dir) return;
        ev.stopPropagation();
        hoveredMapRoomId = null;
        elMinimapCanvas.classList.remove('is-clickable');
        runCommand(dir);
      });
    }

    function renderExitsBar() {
      if (!elExitsBar) return;
      elExitsBar.innerHTML = '';

      if (state.phase !== 'playing') {
        elExitsBar.hidden = true;
        return;
      }

      elExitsBar.hidden = false;

      if (state.dead || state.won) {
        var endLbl = document.createElement('span');
        endLbl.className = 'exits-label';
        endLbl.textContent = state.dead ? T('ui.exits.ripLabel') : T('ui.exits.curedLabel');
        elExitsBar.appendChild(endLbl);

        var exitBtn = document.createElement('button');
        exitBtn.type = 'button';
        exitBtn.className = 'exit-btn';
        exitBtn.textContent = '[' + T('ui.exits.exitBtn') + ']';
        exitBtn.addEventListener('click', function () { returnToTitleScreen(); });
        elExitsBar.appendChild(exitBtn);
        return;
      }

      var lbl = document.createElement('span');
      lbl.className = 'exits-label';
      lbl.textContent = T('ui.exits.label');
      elExitsBar.appendChild(lbl);

      var room = getRoom(state);
      var order = ['n', 's', 'e', 'w', 'nw', 'sw', 'u', 'd', 'in', 'out'];
      var labels = room.exitLabels || {};
      var labeledTargets = {};
      var labelKeys = Object.keys(labels);
      for (var lk = 0; lk < labelKeys.length; lk++) {
        var lt = room.exits && room.exits[labelKeys[lk]];
        if (lt) labeledTargets[lt] = true;
      }
      var shownTargets = {};

      for (var i = 0; i < order.length; i++) {
        (function (dir) {
          if (!room.exits || !room.exits[dir]) return;
          var targetId = room.exits[dir];
          // Skip unlabeled alias directions (e.g. 'n'/'w') when a labeled exit (e.g. 'out') targets the same room
          if (!labels[dir] && (labeledTargets[targetId] || shownTargets[targetId])) return;
          shownTargets[targetId] = true;

          var isVisitedTarget = !!(state.visitedRooms && state.visitedRooms[targetId]);
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'exit-btn ' + (isVisitedTarget ? 'is-visited' : 'is-unvisited');
          btn.setAttribute('data-dir', dir);
          btn.setAttribute('data-target-room', targetId);
          btn.disabled = !!(introRevealActive || activeAction || activeCutscene || pendingActionLeadIn || activeActionWipe);
          var btnLabel = HANGOVER.formatExitButtonLabel
            ? HANGOVER.formatExitButtonLabel(room, dir, state)
            : (labels[dir] || dir.toUpperCase());
          btn.textContent = '[' + btnLabel + ']';
          btn.addEventListener('mouseenter', function () {
            if (!canUseMapNavigation()) return;
            if (hoveredMapRoomId !== targetId) {
              hoveredMapRoomId = targetId;
              renderMinimap();
            }
          });
          btn.addEventListener('mouseleave', function () {
            if (hoveredMapRoomId === targetId) {
              hoveredMapRoomId = null;
              renderMinimap();
            }
          });
          btn.addEventListener('focus', function () {
            if (!canUseMapNavigation()) return;
            if (hoveredMapRoomId !== targetId) {
              hoveredMapRoomId = targetId;
              renderMinimap();
            }
          });
          btn.addEventListener('blur', function () {
            if (hoveredMapRoomId === targetId) {
              hoveredMapRoomId = null;
              renderMinimap();
            }
          });
          btn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (introRevealActive || activeAction || activeCutscene || pendingActionLeadIn || activeActionWipe || slotModalMode) return;
            hoveredMapRoomId = null;
            runCommand(dir);
          });
          elExitsBar.appendChild(btn);
        })(order[i]);
      }
    }

    function captureCanvasSnapshot(srcCanvas) {
      if (!srcCanvas || !srcCanvas.width || !srcCanvas.height) return null;
      try {
        var snap = document.createElement('canvas');
        snap.width = 320;
        snap.height = 180;
        var sctx = snap.getContext('2d');
        if (!sctx) return null;
        sctx.imageSmoothingEnabled = false;
        sctx.drawImage(srcCanvas, 0, 0, 320, 180);
        return snap;
      } catch (_err) {
        return null;
      }
    }

    function stopPendingActionTransition() {
      var hadTransition = !!(pendingActionLeadIn || activeActionWipe);
      if (pendingActionLeadIn) {
        if (pendingActionLeadIn.waitRaf) {
          cancelAnimationFrame(pendingActionLeadIn.waitRaf);
          pendingActionLeadIn.waitRaf = null;
        }
        if (pendingActionLeadIn.timerId) {
          clearTimeout(pendingActionLeadIn.timerId);
          pendingActionLeadIn.timerId = null;
        }
        pendingActionLeadIn = null;
      }
      var wasWipe = !!activeActionWipe;
      if (actionWipeRaf) {
        cancelAnimationFrame(actionWipeRaf);
        actionWipeRaf = null;
      }
      activeActionWipe = null;
      window.HANGOVER_ACTION_LEADIN = null;
      window.HANGOVER_ACTION_WIPE = null;
      if (wasWipe && !activeCutscene) {
        if (elGameUi) elGameUi.classList.remove('is-cutscene-fullscreen');
        if (elCutsceneStage) elCutsceneStage.hidden = true;
        if (elCutsceneFoot) elCutsceneFoot.hidden = false;
        if (elCutsceneSkipBtn) elCutsceneSkipBtn.hidden = false;
      }
      if (hadTransition && !activeAction && !activeCutscene && elInput) {
        elInput.disabled = false;
        elInput.placeholder = '';
        renderExitsBar();
      }
    }

    function playActionWipe(opts) {
      opts = opts || {};
      stopCutscene();
      stopEndingAnimation();
      stopActionScene();

      var WIPE_MS = opts.durationMs || 720;
      var wipeType = opts.wipeType || 'venetian';
      var prevSurface = opts.prevSurface || null;
      var nextSurface = opts.nextSurface || null;

      if (elCutscenePips) elCutscenePips.innerHTML = '';
      if (elCutsceneTitle) elCutsceneTitle.textContent = opts.title || '';
      if (elCutsceneCaption) elCutsceneCaption.textContent = '';
      if (elCutsceneFoot) elCutsceneFoot.hidden = true;
      if (elCutsceneSkipBtn) elCutsceneSkipBtn.hidden = true;
      if (elCutsceneStage) elCutsceneStage.hidden = false;
      if (elGameUi) elGameUi.classList.add('is-cutscene-fullscreen');
      if (HANGOVER.AUDIO) HANGOVER.AUDIO.playSfx('picture');

      function finishWipe() {
        if (activeActionWipe !== wipeObj) return;
        if (actionWipeRaf) {
          cancelAnimationFrame(actionWipeRaf);
          actionWipeRaf = null;
        }
        activeActionWipe = null;
        window.HANGOVER_ACTION_WIPE = null;
        if (elGameUi) elGameUi.classList.remove('is-cutscene-fullscreen');
        if (elCutsceneStage) elCutsceneStage.hidden = true;
        if (elCutsceneFoot) elCutsceneFoot.hidden = false;
        if (elCutsceneSkipBtn) elCutsceneSkipBtn.hidden = false;
        if (typeof opts.onDone === 'function') opts.onDone();
      }

      var wipeObj = {
        phase: opts.phase || 'enter',
        sceneId: opts.sceneId || '',
        wipeType: wipeType,
        startTs: performance.now(),
        totalMs: WIPE_MS,
        finishNow: finishWipe
      };
      activeActionWipe = wipeObj;
      window.HANGOVER_ACTION_WIPE = wipeObj;

      function tick(ts) {
        if (activeActionWipe !== wipeObj) return;
        var elapsed = Math.max(0, ts - wipeObj.startTs);
        var wipeProg = Math.min(1, elapsed / WIPE_MS);
        var ctx = elCutsceneCanvas ? elCutsceneCanvas.getContext('2d') : null;
        if (ctx) {
          drawWipeCanvas(ctx, prevSurface, nextSurface, wipeProg, wipeType, null, 0);
        }
        if (elapsed >= WIPE_MS) {
          finishWipe();
          return;
        }
        actionWipeRaf = requestAnimationFrame(tick);
      }

      tick(wipeObj.startTs);
      if (activeActionWipe === wipeObj) {
        actionWipeRaf = requestAnimationFrame(tick);
      }
    }

    function queueActionSceneWithLeadIn(sceneId) {
      stopPendingActionTransition();
      closeMenus();
      var nextImgPath = sceneId === 'harvey_shave'
        ? 'assets/img/albany_gents.png'
        : sceneId === 'f1_greeny'
          ? 'assets/img/greenys_room.png'
          : 'assets/img/kitchen.png';
      getSceneImageAsset(nextImgPath);
      if (sceneId === 'harvey_shave') {
        getSceneImageAsset('assets/img/overlays/harvey_anatomy.png');
        getSceneImageAsset('assets/img/overlays/harvey_plaster.png');
        getSceneImageAsset('assets/img/overlays/harvey_fist.png');
      } else if (sceneId === 'f1_greeny') {
        getSceneImageAsset('assets/img/overlays/f1_player_straight.png');
        getSceneImageAsset('assets/img/overlays/f1_player_left.png');
        getSceneImageAsset('assets/img/overlays/f1_player_right.png');
        getSceneImageAsset('assets/img/overlays/f1_rival_greeny.png');
        getSceneImageAsset('assets/img/overlays/f1_rival_red.png');
        getSceneImageAsset('assets/img/overlays/f1_tree.png');
        getSceneImageAsset('assets/img/overlays/f1_sign.png');
      }

      var enterWipeType = sceneId === 'harvey_shave'
        ? 'curtain'
        : sceneId === 'f1_greeny'
          ? 'checker'
          : 'venetian';
      var enterTitle = sceneId === 'harvey_shave'
        ? T('minigames.harvey_shave.enterTitle')
        : sceneId === 'f1_greeny'
          ? T('minigames.f1_greeny.enterTitle')
          : T('minigames.kitchen_toast.enterTitle');

      if (elInput) {
        elInput.disabled = true;
        elInput.placeholder = '';
      }

      var LEAD_MS = 2500;
      var lead = {
        sceneId: sceneId,
        durationMs: LEAD_MS,
        waitingForText: typeQueue.length > 0 || !!window.HANGOVER_IS_TYPING,
        waitRaf: null,
        timerId: null,
        startNow: null
      };

      function triggerEnterWipe(skipFlush) {
        if (pendingActionLeadIn !== lead) return;
        if (skipFlush && typeQueue.length > 0) flushTypewriter();
        if (lead.waitRaf) {
          cancelAnimationFrame(lead.waitRaf);
          lead.waitRaf = null;
        }
        if (lead.timerId) {
          clearTimeout(lead.timerId);
          lead.timerId = null;
        }
        pendingActionLeadIn = null;
        window.HANGOVER_ACTION_LEADIN = null;

        var prevSnap = captureCanvasSnapshot(elSceneCanvas) || getSceneImageAsset(state.activeImage || nextImgPath);
        var nextPreview = startActionScene(sceneId, true) || getSceneImageAsset(nextImgPath);
        playActionWipe({
          phase: 'enter',
          sceneId: sceneId,
          prevSurface: prevSnap,
          nextSurface: nextPreview,
          wipeType: enterWipeType,
          title: enterTitle,
          durationMs: 720,
          onDone: function () {
            startActionScene(sceneId);
          }
        });
      }

      lead.startNow = function () {
        triggerEnterWipe(true);
      };

      pendingActionLeadIn = lead;
      window.HANGOVER_ACTION_LEADIN = {
        sceneId: sceneId,
        durationMs: LEAD_MS,
        waitingForText: lead.waitingForText,
        startNow: lead.startNow
      };
      renderExitsBar();
      scrollOutputToBottom();

      function beginTimer() {
        if (pendingActionLeadIn !== lead) return;
        lead.waitingForText = false;
        if (window.HANGOVER_ACTION_LEADIN) {
          window.HANGOVER_ACTION_LEADIN.waitingForText = false;
        }
        lead.timerId = setTimeout(function () {
          triggerEnterWipe(false);
        }, LEAD_MS);
      }

      if (lead.waitingForText) {
        function waitForTypewriter() {
          if (pendingActionLeadIn !== lead) return;
          if (typeQueue.length > 0 || window.HANGOVER_IS_TYPING) {
            lead.waitRaf = requestAnimationFrame(waitForTypewriter);
            return;
          }
          lead.waitRaf = null;
          beginTimer();
        }
        lead.waitRaf = requestAnimationFrame(waitForTypewriter);
      } else {
        beginTimer();
      }
    }

    // Action Scenes on action-canvas (640x360) with crisp DOM HUD/gate/foot
    function stopActionScene() {
      stopPendingActionTransition();
      if (actionAnimRaf) {
        cancelAnimationFrame(actionAnimRaf);
        actionAnimRaf = null;
      }
      activeAction = null;
      window.HANGOVER_ACTIVE_SCENE = null;
      if (elGameUi) elGameUi.classList.remove('is-action-fullscreen');
      if (elActionHud) elActionHud.hidden = true;
      if (elActionViewport) elActionViewport.hidden = true;
      if (elActionGate) elActionGate.hidden = true;
      if (elActionFlash) elActionFlash.hidden = true;
      if (elActionFoot) elActionFoot.hidden = true;
      if (elActionCanvas) elActionCanvas.hidden = true;
      if (elSceneCanvas && !state.won) elSceneCanvas.hidden = false;
      if (elInput) {
        elInput.disabled = false;
        elInput.placeholder = '';
      }
    }

    function finishActionScene(won, opts) {
      if (!activeAction) return;
      opts = opts || {};
      var scId = activeAction.id;
      var exitSnap = captureCanvasSnapshot(elActionCanvas);
      stopActionScene();
      if (state) state.pendingActionScene = null;

      var snap = cloneState(state);
      var res = resolveActionScene(state, scId, { won: !!won, alreadyFatal: !!opts.alreadyFatal });
      if (!opts.alreadyFatal) {
        undoStack.push(snap);
        if (undoStack.length > 30) undoStack.shift();
      }

      var destImgPath = state.dead
        ? (HANGOVER.CONFIG.deathImage || 'assets/img/rip_pig.png')
        : (getRoomImage(state) || state.activeImage || 'assets/img/kitchen.png');
      var destRoom = getRoom(state);
      var exitWipeType = scId === 'harvey_shave'
        ? 'iris_close'
        : scId === 'f1_greeny'
          ? 'scanline'
          : 'venetian';
      var exitTitle = state.dead ? T('minigames.common.ripExitTitle') : ((destRoom && destRoom.shortName) || T('minigames.common.returningTitle'));

      playActionWipe({
        phase: 'exit',
        sceneId: scId,
        prevSurface: exitSnap,
        nextSurface: getSceneImageAsset(destImgPath),
        wipeType: exitWipeType,
        title: exitTitle,
        durationMs: 720,
        onDone: function () {
          if (!opts.alreadyFatal) {
            for (var i = 0; i < res.outputs.length; i++) {
              appendEntry(res.outputs[i]);
            }
            var endSfx = (res.sfx || []).slice();
            if (state.hp < snap.hp) {
              triggerHpFeedback('hurt');
              if (endSfx.indexOf('hurt') === -1 && endSfx.indexOf('oink_death') === -1) {
                endSfx.push('hurt');
              }
            } else if (state.hp > snap.hp) {
              triggerHpFeedback('heal');
              if (endSfx.indexOf('heal') === -1) {
                endSfx.push('heal');
              }
            }
            playAudioList(endSfx);
          }
          updateStatusAndPicture();
          syncAudioMood();
          if (window.matchMedia && window.matchMedia('(pointer: fine)').matches && elInput) {
            elInput.focus();
          }
        }
      });
    }

    function syncActionDom() {
      if (!activeAction) return;
      if (elActionHud) elActionHud.hidden = false;
      if (elActionViewport) elActionViewport.hidden = false;
      if (elActionCanvas) elActionCanvas.hidden = false;

      var hudText = '';
      var showBail = false;
      var showFoot = false;
      var gateTitle = '';
      var gateL1 = '';
      var gateL2 = '';
      var gateL3 = '';

      if (activeAction.id === 'harvey_shave') {
        var curHp = Math.max(0, state ? state.hp : 100);
        hudText = T('minigames.harvey_shave.hudTemplate', { shaved: activeAction.shaved, total: activeAction.total, nicks: activeAction.nicks, hp: curHp });
        showBail = true;
        gateTitle = T('minigames.harvey_shave.gateTitle');
        gateL1 = T('minigames.harvey_shave.gateL1');
        gateL2 = T('minigames.harvey_shave.gateL2');
        gateL3 = T('minigames.harvey_shave.gateL3');
      } else if (activeAction.id === 'f1_greeny') {
        var lap = Math.min(3, Math.floor((activeAction.progress / 100) * 3) + 1);
        hudText = T('minigames.f1_greeny.hudTemplate', { lap: lap, pct: Math.floor(activeAction.progress), hits: activeAction.hits, maxHits: activeAction.maxHits });
        showFoot = true;
        gateTitle = T('minigames.f1_greeny.gateTitle');
        gateL1 = T('minigames.f1_greeny.gateL1');
        gateL2 = T('minigames.f1_greeny.gateL2');
        gateL3 = T('minigames.f1_greeny.gateL3');
      } else {
        var secLeft = Math.max(0, Math.ceil(activeAction.timeLeftMs / 1000));
        hudText = T('minigames.kitchen_toast.hudTemplate', { hits: activeAction.hits, needed: activeAction.needed, badHits: activeAction.badHits, maxBadHits: activeAction.maxBadHits, sec: secLeft });
        gateTitle = T('minigames.kitchen_toast.gateTitle');
        gateL1 = T('minigames.kitchen_toast.gateL1');
        gateL2 = T('minigames.kitchen_toast.gateL2');
        gateL3 = T('minigames.kitchen_toast.gateL3');
      }

      if (elActionHudStats && elActionHudStats.textContent !== hudText) {
        elActionHudStats.textContent = hudText;
      }
      if (elActionBailBtn && elActionBailBtn.hidden !== !showBail) {
        elActionBailBtn.hidden = !showBail;
      }
      if (elActionFoot && elActionFoot.hidden !== !showFoot) {
        elActionFoot.hidden = !showFoot;
      }

      if (elActionFlash) {
        var hasFlash = activeAction.flashTimer > 0 && !!activeAction.flashMsg;
        if (hasFlash) {
          if (elActionFlash.hidden) elActionFlash.hidden = false;
          if (elActionFlash.textContent !== activeAction.flashMsg) {
            elActionFlash.textContent = activeAction.flashMsg;
          }
          var isBad = !!activeAction.flashIsBad || (
            activeAction.flashMsg.indexOf('PUNCH') !== -1 ||
            activeAction.flashMsg.indexOf('FAG') !== -1 ||
            activeAction.flashMsg.indexOf('SHUNT') !== -1
          );
          elActionFlash.classList.toggle('is-bad', isBad);
        } else if (!elActionFlash.hidden) {
          elActionFlash.hidden = true;
        }
      }

      if (elActionGate) {
        var showGate = !activeAction.started;
        if (elActionGate.hidden !== !showGate) elActionGate.hidden = !showGate;
        if (showGate) {
          if (elActionGateTitle && elActionGateTitle.textContent !== gateTitle) elActionGateTitle.textContent = gateTitle;
          if (elActionGateL1) {
            elActionGateL1.hidden = !gateL1;
            if (elActionGateL1.textContent !== gateL1) elActionGateL1.textContent = gateL1;
          }
          if (elActionGateL2) {
            elActionGateL2.hidden = !gateL2;
            if (elActionGateL2.textContent !== gateL2) elActionGateL2.textContent = gateL2;
          }
          if (elActionGateL3) {
            elActionGateL3.hidden = !gateL3;
            if (elActionGateL3.textContent !== gateL3) elActionGateL3.textContent = gateL3;
          }
        }
      }
    }

    function drawActionScene() {
      if (!elActionCanvas || !activeAction) return;
      var ctx = elActionCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, 640, 360);
      ctx.save();
      ctx.scale(2, 2);
      ctx.imageSmoothingEnabled = false;

      if (activeAction.id === 'harvey_shave') {
        ctx.fillStyle = '#0F1512';
        ctx.fillRect(0, 0, 320, 180);

        if (activeAction.bgImg && activeAction.bgImg.complete && activeAction.bgImg.naturalWidth > 0) {
          ctx.drawImage(activeAction.bgImg, 0, 0, 320, 180);
        }
        ctx.fillStyle = 'rgba(10, 16, 12, 0.44)';
        ctx.fillRect(0, 0, 320, 180);

        // Central pub-tile spotlight frame
        ctx.fillStyle = 'rgba(22, 32, 26, 0.74)';
        ctx.fillRect(36, 10, 248, 160);
        ctx.strokeStyle = '#6D8576';
        ctx.lineWidth = 1;
        ctx.strokeRect(36.5, 10.5, 247, 159);

        // Shaved falling hair particles
        ctx.fillStyle = '#2B1F16';
        for (var pi = 0; pi < activeAction.trimParticles.length; pi++) {
          var pt = activeAction.trimParticles[pi];
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
        }

        // Swaying hand-inked 1988 Amiga cartoon anatomy sprite + comic hurt shudder + plasters
        var hurtBlink = activeAction.invuln > 0 && Math.floor(activeAction.invuln * 14) % 2 === 0;
        var sx = (activeAction.swayX || 160) + (hurtBlink ? 2.5 : (activeAction.invuln > 0 ? -1.5 : 0));
        var sy = (activeAction.swayY || 86) + (hurtBlink ? -1.0 : 0);
        var rot = activeAction.rot || 0;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rot);

        // Drop shadow under anatomy
        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.beginPath();
        ctx.ellipse(2, 10, 38, 30, 0, 0, Math.PI * 2);
        ctx.fill();

        if (activeAction.anatImg && activeAction.anatImg.complete && activeAction.anatImg.naturalWidth > 0) {
          ctx.drawImage(activeAction.anatImg, -60, -60, 120, 120);
        } else {
          ctx.fillStyle = hurtBlink ? '#E87A72' : '#D9AA8B';
          ctx.strokeStyle = '#3A1E10';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-12, -32, 24, 44, 11);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(-18, 18, 19, 0, Math.PI * 2);
          ctx.arc(18, 14, 18.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Crisp 12-bit Amiga Elastoplast sprite on any previous nicks
        var plasterImg = getSceneImageAsset('assets/img/overlays/harvey_plaster.png');
        for (var pli = 0; pli < activeAction.plasters.length; pli++) {
          var pl = activeAction.plasters[pli];
          ctx.save();
          ctx.translate(pl.ox, pl.oy);
          ctx.rotate(pl.ang || 0);
          if (plasterImg && plasterImg.complete && plasterImg.naturalWidth > 0) {
            ctx.drawImage(plasterImg, -14, -7, 28, 14);
          } else {
            ctx.fillStyle = '#F2C9A8';
            ctx.strokeStyle = '#3A1E10';
            ctx.lineWidth = 1;
            ctx.fillRect(-7, -2.5, 14, 5);
            ctx.strokeRect(-7, -2.5, 14, 5);
          }
          ctx.restore();
        }
        ctx.restore();

        // Draw 12 spindly outer wavy hairs rooted along the anatomy edge
        for (var hi = 0; hi < activeAction.hairs.length; hi++) {
          var hr = activeAction.hairs[hi];
          if (hr.shaved) continue;
          var rx = hr.rx;
          var ry = hr.ry;
          var worldAng = hr.ang + rot;
          var ctrlX = hr.midX + Math.cos(worldAng + 1.4) * hr.bend;
          var ctrlY = hr.midY + Math.sin(worldAng + 1.4) * hr.bend;

          ctx.strokeStyle = '#14100C';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.quadraticCurveTo(ctrlX, ctrlY, hr.tipX, hr.tipY);
          ctx.stroke();

          ctx.fillStyle = '#241B14';
          ctx.fillRect(Math.round(hr.tipX) - 1, Math.round(hr.tipY) - 1, 2, 2);
        }

        // BaByliss Clippers Sprite (blade cutting edge at clipX, clipY - 8)
        var buzz = activeAction.started ? ((Math.floor(activeAction.elapsed * 30) % 2) * 2 - 1) : 0;
        var clX = Math.round(activeAction.clipX);
        var clY = Math.round(activeAction.clipY);
        ctx.save();
        ctx.translate(clX, clY);
        ctx.fillStyle = '#1E2228';
        ctx.fillRect(-7, -3, 14, 24);
        ctx.strokeStyle = '#606870';
        ctx.lineWidth = 1;
        ctx.strokeRect(-7.5, -3.5, 15, 25);
        ctx.fillStyle = '#3B424C';
        ctx.fillRect(-5, 3, 10, 2);
        ctx.fillRect(-5, 7, 10, 2);
        ctx.fillRect(-5, 11, 10, 2);
        ctx.fillStyle = activeAction.started ? '#44EE44' : '#DD3322';
        ctx.fillRect(-1, -1, 2, 2);
        ctx.fillStyle = '#B8C2CC';
        ctx.fillRect(-9, -8, 18, 5);
        ctx.fillStyle = '#FFFFFF';
        for (var tx = -8 + buzz; tx <= 7; tx += 3) {
          ctx.fillRect(tx, -11, 2, 3);
        }
        ctx.restore();

        // Comic Punch Effect when nicked (12-point comic starburst + Amiga harvey_fist.png sprite)
        if (activeAction.punchTimer > 0) {
          var fistImg = getSceneImageAsset('assets/img/overlays/harvey_fist.png');
          var lunge = Math.round(Math.sin(Math.min(1, activeAction.punchTimer * 2.2) * Math.PI) * 14);
          var impactX = 198 - lunge;
          var impactY = 92;

          ctx.fillStyle = '#FFEE33';
          ctx.strokeStyle = '#CC2211';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (var sp = 0; sp < 24; sp++) {
            var spAng = (sp * Math.PI) / 12;
            var spR = sp % 2 === 0 ? 32 : 20;
            var spX = impactX + Math.cos(spAng) * spR;
            var spY = impactY + Math.sin(spAng) * spR;
            if (sp === 0) ctx.moveTo(spX, spY);
            else ctx.lineTo(spX, spY);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          if (fistImg && fistImg.complete && fistImg.naturalWidth > 0) {
            ctx.drawImage(fistImg, impactX - 6, impactY - 28, 76, 56);
          }

          ctx.fillStyle = '#000000';
          ctx.fillRect(impactX - 24, impactY - 12, 36, 15);
          ctx.strokeStyle = '#FFEE33';
          ctx.lineWidth = 1;
          ctx.strokeRect(impactX - 24.5, impactY - 12.5, 37, 16);
          ctx.fillStyle = '#FFEE33';
          ctx.font = 'bold 10px AmigaTopaz8, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(T('minigames.harvey_shave.powText'), impactX - 6, impactY - 1);
          ctx.textAlign = 'left';
        }

        ctx.restore();
        syncActionDom();
        return;
      }

      if (activeAction.id === 'f1_greeny') {
        var HORIZON_Y = 66;
        var ROAD_H = 180 - HORIZON_Y;
        var roadZ = activeAction.roadZ || 0;
        var curve = activeAction.curve || 0;
        var hOffset = Math.round(activeAction.horizonX || 0);

        // 1988 Amiga Copper Sky Gradient
        var skyBands = [
          [0, 18, '#112266'],
          [18, 16, '#224499'],
          [34, 16, '#3366BB'],
          [50, 16, '#5599DD']
        ];
        for (var sb = 0; sb < skyBands.length; sb++) {
          ctx.fillStyle = skyBands[sb][2];
          ctx.fillRect(0, skyBands[sb][0], 320, skyBands[sb][1]);
        }

        // Crisp 12-bit clouds & distant Northamptonshire / Silverstone grandstands
        for (var cl = 0; cl < 5; cl++) {
          var clx = ((cl * 84 - Math.round(hOffset * 0.25)) % 420 + 420) % 420 - 60;
          var cly = 20 + (cl % 3) * 8;
          ctx.fillStyle = '#BBDDFF';
          ctx.fillRect(clx, cly, 34, 5);
          ctx.fillStyle = '#EEEEFF';
          ctx.fillRect(clx + 5, cly - 3, 22, 4);
        }

        // Distant hills & Silverstone treeline
        for (var hx = -320; hx < 640; hx += 64) {
          var dx = hx - (((hOffset * 0.55) % 64 + 64) % 64);
          ctx.fillStyle = '#224433';
          ctx.beginPath();
          ctx.moveTo(dx, HORIZON_Y);
          ctx.lineTo(dx + 32, HORIZON_Y - 12);
          ctx.lineTo(dx + 64, HORIZON_Y);
          ctx.closePath();
          ctx.fill();
        }
        // Distant grandstand roof silhouette
        var standX = ((120 - hOffset) % 380 + 380) % 380 - 60;
        ctx.fillStyle = '#222233';
        ctx.fillRect(standX, HORIZON_Y - 11, 78, 11);
        ctx.fillStyle = '#BB2222';
        ctx.fillRect(standX - 2, HORIZON_Y - 13, 82, 3);
        ctx.fillStyle = '#DDDDDD';
        for (var sx = standX + 4; sx < standX + 74; sx += 6) {
          ctx.fillRect(sx, HORIZON_Y - 8, 2, 6);
        }

        // Pseudo-3D OutRun / Super Monaco GP scanline road
        function roadCenterAt(p) {
          var q = 1 - p;
          return 160 + curve * q * q * 54;
        }
        function roadHalfWidthAt(p) {
          return 11 + p * 124;
        }

        for (var sy = HORIZON_Y; sy < 180; sy++) {
          var p = (sy - HORIZON_Y) / ROAD_H;
          var zDist = 1.0 / (p + 0.09);
          var band = Math.floor(zDist * 3.8 + roadZ) & 1;
          var rc = roadCenterAt(p);
          var rw = roadHalfWidthAt(p);
          var kw = Math.max(2, Math.round(2 + p * 11));

          // Grass stripes
          ctx.fillStyle = band ? '#227722' : '#115511';
          ctx.fillRect(0, sy, 320, 1);

          // Red / white outer rumble kerbs
          var lx = Math.round(rc - rw);
          var rx = Math.round(rc + rw);
          ctx.fillStyle = band ? '#CC2222' : '#EEEEEE';
          ctx.fillRect(lx - kw, sy, rx - lx + kw * 2, 1);

          // Silverstone asphalt + subtle asphalt texture band
          ctx.fillStyle = band ? '#333333' : '#222222';
          ctx.fillRect(lx, sy, rx - lx, 1);

          // Crisp outer white track lines
          var edgeW = Math.max(1, Math.round(1 + p * 2));
          ctx.fillStyle = '#DDDDDD';
          ctx.fillRect(lx, sy, edgeW, 1);
          ctx.fillRect(rx - edgeW, sy, edgeW, 1);

          // 3-lane dashed lane dividers
          if (band === 0) {
            var dashW = Math.max(1, Math.round(1 + p * 2));
            ctx.fillStyle = '#CCCCBB';
            ctx.fillRect(Math.round(rc - rw * 0.33), sy, dashW, 1);
            ctx.fillRect(Math.round(rc + rw * 0.33), sy, dashW, 1);
          }
        }

        // Checkered Finish / Lap Gantry when approaching lap markers (0%, 33%, 66%, 98%)
        var lapMod = activeAction.progress % 33.33;
        if (activeAction.progress >= 91 || (activeAction.progress > 26 && lapMod > 27) || activeAction.progress < 4) {
          var gpZ = activeAction.progress < 4
            ? (0.55 + activeAction.progress * 0.14)
            : (activeAction.progress >= 91
              ? Math.max(0.15, (activeAction.progress - 91) / 8.5)
              : Math.max(0.15, (lapMod - 27) / 6.33));
          var gpP = Math.max(0.05, Math.min(0.95, Math.pow(gpZ, 1.35)));
          var gy = Math.round(HORIZON_Y + gpP * (ROAD_H - 12));
          var grc = roadCenterAt(gpP);
          var grw = roadHalfWidthAt(gpP) + 8;
          var gh = Math.max(6, Math.round(6 + gpP * 26));
          var gTop = gy - gh;
          ctx.fillStyle = '#888888';
          ctx.fillRect(Math.round(grc - grw), gTop, Math.max(2, Math.round(2 + gpP * 3)), gh);
          ctx.fillRect(Math.round(grc + grw - 2), gTop, Math.max(2, Math.round(2 + gpP * 3)), gh);
          ctx.fillStyle = '#112255';
          ctx.fillRect(Math.round(grc - grw), gTop, Math.round(grw * 2), Math.max(4, Math.round(4 + gpP * 8)));
          var sq = Math.max(2, Math.round(2 + gpP * 4));
          for (var gx = Math.round(grc - grw + 2); gx < Math.round(grc + grw - 2); gx += sq) {
            ctx.fillStyle = (Math.floor(gx / sq) & 1) ? '#FFFFFF' : '#111111';
            ctx.fillRect(gx, gTop + 1, sq, Math.max(2, Math.round(2 + gpP * 3)));
          }
        }

        // Collect painter-sorted 3D objects (trees, signs, rival F1 cars) from horizon -> foreground
        var drawList = [];
        var props = activeAction.roadsideProps || [];
        for (var pi = 0; pi < props.length; pi++) {
          var pr = props[pi];
          if (pr.z > 0.02 && pr.z < 1.2) {
            drawList.push({ kind: 'prop', z: pr.z, item: pr });
          }
        }
        for (var ci = 0; ci < activeAction.cars.length; ci++) {
          var rcObj = activeAction.cars[ci];
          if (rcObj.z > 0.02 && rcObj.z < 1.2) {
            drawList.push({ kind: 'car', z: rcObj.z, item: rcObj });
          }
        }
        drawList.sort(function (a, b) { return a.z - b.z; });

        var treeImg = getSceneImageAsset('assets/img/overlays/f1_tree.png');
        var signImg = getSceneImageAsset('assets/img/overlays/f1_sign.png');
        var greenyImg = getSceneImageAsset('assets/img/overlays/f1_rival_greeny.png');
        var redCarImg = getSceneImageAsset('assets/img/overlays/f1_rival_red.png');

        for (var di = 0; di < drawList.length; di++) {
          var ent = drawList[di];
          var z = ent.z;
          var ep = Math.max(0.02, Math.min(1.12, Math.pow(z, 1.45)));
          var ey = Math.round(HORIZON_Y + ep * (152 - HORIZON_Y));
          var erc = roadCenterAt(Math.min(1, ep));
          var erw = roadHalfWidthAt(Math.min(1, ep));

          if (ent.kind === 'prop') {
            var prItem = ent.item;
            var pImg = prItem.sprite === 'sign' ? signImg : treeImg;
            var bw = prItem.sprite === 'sign' ? 36 : 28;
            var bh = prItem.sprite === 'sign' ? 22 : 36;
            var sc = 0.22 + ep * 0.95;
            var dw = Math.max(4, Math.round(bw * sc));
            var dh = Math.max(5, Math.round(bh * sc));
            var px = Math.round(erc + prItem.side * (erw + (prItem.sprite === 'sign' ? 14 : 20) * sc));
            if (pImg && pImg.complete && pImg.naturalWidth > 0) {
              ctx.drawImage(pImg, Math.round(px - dw * 0.5), Math.round(ey - dh), dw, dh);
            } else {
              ctx.fillStyle = prItem.sprite === 'sign' ? '#EEEE44' : '#225522';
              ctx.fillRect(Math.round(px - dw * 0.5), Math.round(ey - dh), dw, dh);
            }
          } else {
            var car = ent.item;
            var laneBias = (car.lane - 1) * 0.60;
            var carX = Math.round(erc + laneBias * erw);
            var carImg = car.isGreeny ? greenyImg : redCarImg;
            var cScale = 0.16 + ep * 0.92;
            var cw = Math.max(8, Math.round(56 * cScale));
            var ch = Math.max(5, Math.round(32 * cScale));
            if (carImg && carImg.complete && carImg.naturalWidth > 0) {
              ctx.drawImage(carImg, Math.round(carX - cw * 0.5), Math.round(ey - ch + Math.round(ch * 0.22)), cw, ch);
            } else {
              ctx.fillStyle = car.isGreeny ? '#EEBB22' : '#CC2222';
              ctx.fillRect(Math.round(carX - cw * 0.5), Math.round(ey - ch), cw, ch);
            }
          }
        }

        // Player WBA West Bromwich F1 car (rear 64x36 banking sprites + rumble)
        var blink = activeAction.invuln > 0 && Math.floor(activeAction.invuln * 14) % 2 === 0;
        if (!blink) {
          var pImgKey = activeAction.steerBank < 0
            ? 'assets/img/overlays/f1_player_left.png'
            : (activeAction.steerBank > 0
              ? 'assets/img/overlays/f1_player_right.png'
              : 'assets/img/overlays/f1_player_straight.png');
          var playerSprite = getSceneImageAsset(pImgKey);
          var pBottomRC = roadCenterAt((152 - HORIZON_Y) / ROAD_H);
          var pBottomRW = roadHalfWidthAt((152 - HORIZON_Y) / ROAD_H);
          var pX = Math.round(pBottomRC + (activeAction.playerLanePos || 0) * pBottomRW * 0.60);
          var rumbleY = (Math.floor((activeAction.roadZ || 0) * 2) % 2) === 0 ? 0 : 1;
          activeAction.playerX = pX;
          if (playerSprite && playerSprite.complete && playerSprite.naturalWidth > 0) {
            ctx.drawImage(playerSprite, pX - 32, 134 + rumbleY, 64, 36);
          } else {
            ctx.fillStyle = '#113388';
            ctx.fillRect(pX - 18, 144, 36, 20);
          }
        }

        // Crisp 12-bit Amiga Top Cockpit Strip (Speedometer & Race Bar)
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 320, 14);
        ctx.fillStyle = '#5577AA';
        ctx.fillRect(0, 13, 320, 1);
        ctx.font = 'bold 9px AmigaTopaz8, monospace';
        ctx.fillStyle = '#77EE55';
        ctx.fillText(T('minigames.f1_greeny.canvasSpeed', { mph: Math.round(activeAction.speedMph || 198) }), 6, 10);
        ctx.fillStyle = '#FFDD44';
        ctx.textAlign = 'center';
        var lapTxt = T('minigames.f1_greeny.canvasLap', { lap: Math.min(3, Math.floor((activeAction.progress / 100) * 3) + 1) });
        ctx.fillText(lapTxt, 160, 10);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#CCCCCC';
        ctx.fillText(T('minigames.f1_greeny.canvasPct', { pct: Math.min(100, Math.floor(activeAction.progress)) }), 314, 10);
        ctx.textAlign = 'left';

        ctx.restore();
        syncActionDom();
        return;
      }

      // Kitchen Dropped Beans vs Fag Butts minigame
      ctx.fillStyle = '#100E0C';
      ctx.fillRect(0, 0, 320, 180);

      if (activeAction.bgImg && activeAction.bgImg.complete) {
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.drawImage(activeAction.bgImg, 0, 0, 320, 180);
        ctx.restore();
      }

      // Ceramic plate + 2 golden toast slices at bottom center
      ctx.fillStyle = '#EFECE4';
      ctx.beginPath();
      ctx.ellipse(160, 158, 48, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2A2420';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.strokeStyle = '#C8C2B4';
      ctx.beginPath();
      ctx.ellipse(160, 158, 39, 9, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Toast slices
      var slices = [[133, 151, 28, 11], [157, 149, 30, 12]];
      for (var sl = 0; sl < slices.length; sl++) {
        var sxT = slices[sl][0], syT = slices[sl][1], swT = slices[sl][2], shT = slices[sl][3];
        ctx.fillStyle = '#92581C';
        ctx.fillRect(sxT, syT, swT, shT);
        ctx.fillStyle = '#D89C46';
        ctx.fillRect(sxT + 2, syT + 2, swT - 4, shT - 4);
        ctx.fillStyle = '#EDC070';
        ctx.fillRect(sxT + 3, syT + 3, swT - 8, 2);
      }

      // Caught baked beans visibly piled on the toast
      var beanOffsets = [
        [-14, -2], [-4, -3], [8, -2], [18, -1],
        [-9, 2], [2, 3], [14, 2], [4, -6]
      ];
      for (var cIdx = 0; cIdx < Math.min(activeAction.hits, beanOffsets.length); cIdx++) {
        var bx = 158 + beanOffsets[cIdx][0];
        var by = 154 + beanOffsets[cIdx][1];
        ctx.fillStyle = '#C84814';
        ctx.beginPath();
        ctx.ellipse(bx, by, 5, 3, (cIdx % 3 - 1) * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFA65C';
        ctx.fillRect(bx - 1, by - 1, 2, 1);
      }

      // Flying fag butts (avoid) and flying baked beans (catch)
      for (var i = 0; i < activeAction.targets.length; i++) {
        var tg = activeAction.targets[i];
        ctx.save();
        ctx.translate(Math.round(tg.x), Math.round(tg.y));
        if (tg.kind === 'bad') {
          ctx.rotate(tg.rot || 0);
          ctx.fillStyle = '#D68C38';
          ctx.fillRect(-11, -3, 8, 6);
          ctx.fillStyle = '#9A5A1A';
          ctx.fillRect(-10, -2, 2, 1);
          ctx.fillRect(-6, 1, 2, 1);
          ctx.fillStyle = '#ECE8DC';
          ctx.fillRect(-3, -3, 9, 6);
          ctx.fillStyle = '#4A4A4A';
          ctx.fillRect(6, -3, 4, 6);
          ctx.fillStyle = '#1E1E1E';
          ctx.fillRect(9, -2, 2, 4);
          ctx.fillStyle = '#EE4422';
          ctx.fillRect(9, -1, 2, 2);
          ctx.strokeStyle = '#201812';
          ctx.lineWidth = 1;
          ctx.strokeRect(-11.5, -3.5, 22, 7);
          ctx.fillStyle = 'rgba(220, 220, 220, 0.7)';
          ctx.fillRect(10, -6, 2, 2);
        } else {
          ctx.rotate(Math.atan2(tg.vy, tg.vx) * 0.45);
          ctx.fillStyle = '#C83C12';
          ctx.fillRect(-10, 0, 2, 2);
          ctx.fillStyle = '#E2581C';
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#9E300A';
          ctx.beginPath();
          ctx.ellipse(0, 1.5, 5.5, 2.2, 0, 0, Math.PI);
          ctx.fill();
          ctx.strokeStyle = '#3A1408';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 4.5, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#FFA65C';
          ctx.fillRect(-3, -2, 3, 1);
        }
        ctx.restore();
      }

      ctx.restore();
      if (!activeAction.previewOnly) syncActionDom();
    }

    function startActionScene(sceneId, previewOnly) {
      var prevAction = activeAction;
      if (!previewOnly) {
        flushTypewriter();
        stopActionScene();
      }
      if (!elActionCanvas) return null;

      if (sceneId === 'harvey_shave') {
        var onHarveyReady = previewOnly ? null : function () {
          if (activeAction && activeAction.id === 'harvey_shave') drawActionScene();
        };
        var gentsImg = getSceneImageAsset('assets/img/albany_gents.png', onHarveyReady);
        var anatImg = getSceneImageAsset('assets/img/overlays/harvey_anatomy.png', onHarveyReady);
        getSceneImageAsset('assets/img/overlays/harvey_plaster.png');
        getSceneImageAsset('assets/img/overlays/harvey_fist.png');

        var leftAngles = [1.68, 2.02, 2.36, 2.70, 3.04, 3.38, 3.72];
        var rightAngles = [-0.52, -0.14, 0.24, 0.62, 1.00];
        var shaveHairs = [];
        for (var lh = 0; lh < leftAngles.length; lh++) {
          shaveHairs.push({
            ballIdx: 0,
            ang: leftAngles[lh],
            len: 14 + (lh % 3) * 2,
            bend: (lh % 2 === 0 ? 1 : -1) * 3.5,
            shaved: false,
            rx: 0,
            ry: 0,
            midX: 0,
            midY: 0,
            tipX: 0,
            tipY: 0
          });
        }
        for (var rh = 0; rh < rightAngles.length; rh++) {
          shaveHairs.push({
            ballIdx: 1,
            ang: rightAngles[rh],
            len: 13 + (rh % 3) * 2,
            bend: (rh % 2 === 0 ? -1 : 1) * 3.2,
            shaved: false,
            rx: 0,
            ry: 0,
            midX: 0,
            midY: 0,
            tipX: 0,
            tipY: 0
          });
        }

        var shaveObj = {
          id: 'harvey_shave',
          started: false,
          bgImg: gentsImg,
          anatImg: anatImg,
          elapsed: 0,
          swayX: 160,
          swayY: 86,
          rot: 0,
          // [0] 50% larger left testicle, [1] smaller right testicle, [2] glans tip, [3] mid shaft, [4] upper shaft
          balls: [
            { x: 138.25, y: 110, r: 22.8, rx: 21.4, ry: 24.4, hitR: 17.5, ox: -21.75, oy: 24.0 },
            { x: 181.75, y: 98, r: 15.2, rx: 14.25, ry: 16.1, hitR: 11.8, ox: 21.75, oy: 12.0 },
            { x: 163.4, y: 113, r: 10.5, rx: 10.5, ry: 11.2, hitR: 9.5, ox: 3.38, oy: 27.0 },
            { x: 161.5, y: 83, r: 10.0, rx: 10.0, ry: 11.0, hitR: 9.0, ox: 1.5, oy: -3.0 },
            { x: 159.0, y: 59, r: 10.5, rx: 10.5, ry: 11.0, hitR: 9.0, ox: -1.0, oy: -27.0 }
          ],
          hairs: shaveHairs,
          plasters: [],
          shaved: 0,
          total: shaveHairs.length,
          nicks: 0,
          invuln: 0,
          punchTimer: 0,
          trimParticles: [],
          clipX: 160,
          clipY: 28,
          flashTimer: 0,
          flashMsg: '',
          lastTs: performance.now(),
          updateBalls: function (t) {
            var cx = 160 + Math.sin(t * 1.4) * 38;
            var cy = 86 + Math.sin(t * 2.1) * 11;
            var rot = Math.sin(t * 2.1) * 0.085;
            var cosR = Math.cos(rot);
            var sinR = Math.sin(rot);
            shaveObj.swayX = cx;
            shaveObj.swayY = cy;
            shaveObj.rot = rot;
            for (var bi = 0; bi < shaveObj.balls.length; bi++) {
              var z = shaveObj.balls[bi];
              z.x = cx + z.ox * cosR - z.oy * sinR;
              z.y = cy + z.ox * sinR + z.oy * cosR;
            }
            for (var hi = 0; hi < shaveObj.hairs.length; hi++) {
              var hr = shaveObj.hairs[hi];
              var b = shaveObj.balls[hr.ballIdx];
              var lx = Math.cos(hr.ang);
              var ly = Math.sin(hr.ang);
              var erx = b.rx || b.r;
              var ery = b.ry || b.r;
              var edgeR = (erx * ery) / Math.hypot(ery * lx, erx * ly);
              var worldAng = hr.ang + rot;
              hr.rx = b.x + Math.cos(worldAng) * (edgeR - 1.2);
              hr.ry = b.y + Math.sin(worldAng) * (edgeR - 1.2);
              hr.midX = b.x + Math.cos(worldAng) * (edgeR + 7.5);
              hr.midY = b.y + Math.sin(worldAng) * (edgeR + 7.5);
              hr.tipX = b.x + Math.cos(worldAng) * (edgeR + hr.len);
              hr.tipY = b.y + Math.sin(worldAng) * (edgeR + hr.len);
            }
          },
          checkContact: function () {
            if (!shaveObj.started) return false;
            var bx = shaveObj.clipX;
            var by = shaveObj.clipY - 8;

            for (var hi = 0; hi < shaveObj.hairs.length; hi++) {
              var hr = shaveObj.hairs[hi];
              if (hr.shaved) continue;
              if (
                Math.hypot(bx - hr.midX, by - hr.midY) <= 11 ||
                Math.hypot(bx - hr.tipX, by - hr.tipY) <= 11
              ) {
                hr.shaved = true;
                shaveObj.shaved += 1;
                shaveObj.trimParticles.push({
                  x: hr.tipX,
                  y: hr.tipY,
                  vx: hr.ballIdx === 0 ? -18 : 18,
                  vy: 28,
                  life: 0.45
                });
                shaveObj.flashIsBad = false;
                shaveObj.flashMsg = T('minigames.harvey_shave.trimmedFlash', { shaved: shaveObj.shaved, total: shaveObj.total });
                shaveObj.flashTimer = 0.42;
                playAudioList(['shave']);
                if (shaveObj.shaved >= shaveObj.total) {
                  drawActionScene();
                  finishActionScene(true);
                  return true;
                }
              }
            }

            if (shaveObj.invuln <= 0) {
              for (var bi = 0; bi < shaveObj.balls.length; bi++) {
                var b = shaveObj.balls[bi];
                if (Math.hypot(bx - b.x, by - b.y) <= b.hitR) {
                  shaveObj.nicks += 1;
                  shaveObj.invuln = 1.15;
                  shaveObj.punchTimer = 0.75;
                  var flashQuote = T('minigames.harvey_shave.shaftQuote');
                  if (bi < 2) {
                    var ballQuoteArr = TS('minigames.harvey_shave.ballQuotes') || [];
                    if (ballQuoteArr.length > 0) {
                      flashQuote = ballQuoteArr[(shaveObj.nicks - 1) % ballQuoteArr.length] || flashQuote;
                    }
                  }
                  shaveObj.flashIsBad = true;
                  shaveObj.flashMsg = flashQuote;
                  shaveObj.flashTimer = 0.95;
                  shaveObj.plasters.push({
                    ox: b.ox + ((shaveObj.nicks % 3) - 1) * 4,
                    oy: b.oy + ((shaveObj.nicks % 2 === 0) ? -3 : 3),
                    ang: ((shaveObj.nicks % 5) - 2) * 0.22
                  });
                  var hpBeforeNick = state.hp;
                  var dmgRes = applyDamage(state, 'harvey_punch', { keepDialog: false });
                  if (state.hp < hpBeforeNick) {
                    triggerHpFeedback('hurt');
                  }
                  var safeHp = Math.max(0, Math.min(state.maxHp || 100, state.hp || 0));
                  if (elHpNum) elHpNum.textContent = String(safeHp);
                  if (elHp) {
                    elHp.setAttribute('aria-valuenow', String(safeHp));
                    renderHpGraphic(safeHp, state.maxHp || 100);
                    elHp.classList.toggle('is-critical', safeHp <= 25);
                  }
                  playAudioList(dmgRes.sfx);
                  if (dmgRes.fatal) {
                    for (var oi = 0; oi < dmgRes.outputs.length; oi++) {
                      appendEntry(dmgRes.outputs[oi]);
                    }
                    finishActionScene(false, { alreadyFatal: true });
                    return true;
                  }
                  break;
                }
              }
            }
            return false;
          },
          moveClipper: function (nx, ny) {
            shaveObj.clipX = Math.max(10, Math.min(310, nx));
            shaveObj.clipY = Math.max(12, Math.min(172, ny));
            if (shaveObj.started) {
              shaveObj.checkContact();
            }
          },
          begin: function () {
            if (shaveObj.started) return;
            shaveObj.started = true;
            shaveObj.lastTs = performance.now();
            if (elInput) elInput.placeholder = T('minigames.harvey_shave.activePlaceholder');
            playAudioList(['shave']);
            drawActionScene();
            actionAnimRaf = requestAnimationFrame(stepHarvey);
          }
        };

        shaveObj.updateBalls(0);
        if (previewOnly) {
          shaveObj.previewOnly = true;
          activeAction = shaveObj;
          drawActionScene();
          var shavePreview = captureCanvasSnapshot(elActionCanvas);
          activeAction = prevAction;
          return shavePreview;
        }
        activeAction = shaveObj;
        window.HANGOVER_ACTIVE_SCENE = activeAction;

        if (elInput) {
          elInput.disabled = true;
          elInput.placeholder = T('minigames.common.readyPlaceholder');
        }
        if (elGameUi) elGameUi.classList.add('is-action-fullscreen');
        if (elPicPane) {
          elPicPane.classList.remove('is-collapsed');
          elPicPane.classList.remove('is-blind-up');
        }
        if (elSceneCanvas) elSceneCanvas.hidden = true;
        if (elEndingCanvas) elEndingCanvas.hidden = true;
        if (elEndingCaption) elEndingCaption.hidden = true;
        if (elActionViewport) elActionViewport.hidden = false;
        if (elActionHud) elActionHud.hidden = false;
        elActionCanvas.hidden = false;
        renderExitsBar();

        function stepHarvey(ts) {
          if (!activeAction || activeAction.id !== 'harvey_shave' || !activeAction.started) return;
          var dt = Math.min(0.05, Math.max(0.004, (ts - activeAction.lastTs) / 1000));
          activeAction.lastTs = ts;
          activeAction.elapsed += dt;
          if (activeAction.invuln > 0) activeAction.invuln = Math.max(0, activeAction.invuln - dt);
          if (activeAction.punchTimer > 0) activeAction.punchTimer = Math.max(0, activeAction.punchTimer - dt);
          if (activeAction.flashTimer > 0) activeAction.flashTimer = Math.max(0, activeAction.flashTimer - dt);

          for (var pi = activeAction.trimParticles.length - 1; pi >= 0; pi--) {
            var pt = activeAction.trimParticles[pi];
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.life -= dt;
            if (pt.life <= 0) activeAction.trimParticles.splice(pi, 1);
          }

          activeAction.updateBalls(activeAction.elapsed);
          if (activeAction.checkContact()) return;
          drawActionScene();
          actionAnimRaf = requestAnimationFrame(stepHarvey);
        }

        drawActionScene();
        return;
      }

      if (sceneId === 'f1_greeny') {
        var f1Sprites = [
          'assets/img/overlays/f1_player_straight.png',
          'assets/img/overlays/f1_player_left.png',
          'assets/img/overlays/f1_player_right.png',
          'assets/img/overlays/f1_rival_greeny.png',
          'assets/img/overlays/f1_rival_red.png',
          'assets/img/overlays/f1_tree.png',
          'assets/img/overlays/f1_sign.png'
        ];
        for (var spIdx = 0; spIdx < f1Sprites.length; spIdx++) {
          getSceneImageAsset(f1Sprites[spIdx]);
        }

        var initialProps = [];
        for (var rp = 0; rp < 8; rp++) {
          var initZ = 0.08 + rp * 0.12;
          initialProps.push({ z: initZ, side: -1, sprite: rp % 3 === 1 ? 'sign' : 'tree' });
          initialProps.push({ z: initZ + 0.04, side: 1, sprite: rp % 3 === 2 ? 'sign' : 'tree' });
        }

        var f1Obj = {
          id: 'f1_greeny',
          started: false,
          laneCenters: [98, 160, 222],
          lane: 1,
          playerLanePos: 0,
          steerBank: 0,
          playerX: 160,
          playerY: 152,
          progress: 0,
          hits: 0,
          maxHits: 3,
          invuln: 0,
          trackScroll: 0,
          roadZ: 0,
          curve: 0,
          horizonX: 0,
          speedMph: 198,
          spawnTimer: 0.53,
          propSpawnTimer: 0.11,
          waveCount: 0,
          propSeq: 0,
          cars: [],
          roadsideProps: initialProps,
          flashTimer: 0,
          flashMsg: '',
          lastTs: performance.now(),
          steer: function (delta) {
            if (!f1Obj.started) return;
            f1Obj.lane = Math.max(0, Math.min(2, f1Obj.lane + delta));
          },
          begin: function () {
            if (f1Obj.started) return;
            f1Obj.started = true;
            f1Obj.lastTs = performance.now();
            if (elInput) elInput.placeholder = T('minigames.f1_greeny.activePlaceholder');
            playAudioList(['menu']);
            drawActionScene();
            actionAnimRaf = requestAnimationFrame(stepF1);
          }
        };
        if (previewOnly) {
          f1Obj.previewOnly = true;
          activeAction = f1Obj;
          drawActionScene();
          var f1Preview = captureCanvasSnapshot(elActionCanvas);
          activeAction = prevAction;
          return f1Preview;
        }
        activeAction = f1Obj;
        window.HANGOVER_ACTIVE_SCENE = activeAction;

        if (elInput) {
          elInput.disabled = true;
          elInput.placeholder = T('minigames.common.readyPlaceholder');
        }
        if (elGameUi) elGameUi.classList.add('is-action-fullscreen');
        if (elPicPane) {
          elPicPane.classList.remove('is-collapsed');
          elPicPane.classList.remove('is-blind-up');
        }
        if (elSceneCanvas) elSceneCanvas.hidden = true;
        if (elEndingCanvas) elEndingCanvas.hidden = true;
        if (elEndingCaption) elEndingCaption.hidden = true;
        if (elActionViewport) elActionViewport.hidden = false;
        if (elActionHud) elActionHud.hidden = false;
        elActionCanvas.hidden = false;
        renderExitsBar();

        function stepF1(ts) {
          if (!activeAction || activeAction.id !== 'f1_greeny' || !activeAction.started) return;
          var dt = Math.min(0.05, Math.max(0.004, (ts - activeAction.lastTs) / 1000));
          activeAction.lastTs = ts;

          activeAction.speedMph = Math.min(198, (activeAction.speedMph || 198) + 92 * dt);
          var speedRatio = activeAction.speedMph / 198;

          activeAction.trackScroll += 300 * speedRatio * dt;
          activeAction.roadZ += 20.74 * speedRatio * dt;
          activeAction.curve = Math.sin(activeAction.roadZ * 0.055) * 0.92 + Math.cos(activeAction.roadZ * 0.024) * 0.48;
          activeAction.horizonX += activeAction.curve * 68.64 * speedRatio * dt;

          activeAction.progress += (100 / 22.0) * dt;
          if (activeAction.invuln > 0) activeAction.invuln = Math.max(0, activeAction.invuln - dt);
          if (activeAction.flashTimer > 0) activeAction.flashTimer = Math.max(0, activeAction.flashTimer - dt);

          var targetPos = activeAction.lane - 1;
          var posDiff = targetPos - activeAction.playerLanePos;
          activeAction.playerLanePos += posDiff * Math.min(1, dt * 15.5);
          activeAction.steerBank = posDiff < -0.06 ? -1 : (posDiff > 0.06 ? 1 : 0);
          activeAction.playerX = Math.round(160 + activeAction.playerLanePos * 62);

          activeAction.propSpawnTimer -= dt;
          if (activeAction.propSpawnTimer <= 0) {
            activeAction.propSeq += 1;
            activeAction.propSpawnTimer = 0.155;
            var useSign = (activeAction.propSeq % 4 === 0);
            activeAction.roadsideProps.push({ z: 0.02, side: -1, sprite: useSign ? 'sign' : 'tree' });
            activeAction.roadsideProps.push({ z: 0.04, side: 1, sprite: (!useSign && activeAction.propSeq % 5 === 0) ? 'sign' : 'tree' });
          }
          for (var pi = activeAction.roadsideProps.length - 1; pi >= 0; pi--) {
            var pr = activeAction.roadsideProps[pi];
            pr.z += (0.40 + Math.pow(Math.max(0.02, pr.z), 1.1) * 1.93) * speedRatio * dt;
            if (pr.z > 1.25) {
              activeAction.roadsideProps.splice(pi, 1);
            }
          }

          activeAction.spawnTimer -= dt;
          if (activeAction.spawnTimer <= 0 && activeAction.progress < 93) {
            activeAction.waveCount += 1;
            activeAction.spawnTimer = 0.73;
            var safeLane = (activeAction.waveCount * 2 + 1) % 3;
            var blockOne = Math.floor(Math.random() * 3);
            if (blockOne === safeLane) blockOne = (safeLane + 1) % 3;
            activeAction.cars.push({ lane: blockOne, z: 0.03, y: 67, isGreeny: activeAction.waveCount % 2 === 1 });
            if (activeAction.waveCount % 2 === 0) {
              var blockTwo = (blockOne + 1) % 3;
              if (blockTwo === safeLane) blockTwo = (blockOne + 2) % 3;
              if (blockTwo !== safeLane && blockTwo !== blockOne) {
                activeAction.cars.push({ lane: blockTwo, z: 0.03, y: 67, isGreeny: false });
              }
            }
          }

          for (var i = activeAction.cars.length - 1; i >= 0; i--) {
            var c = activeAction.cars[i];
            c.z += (0.343 + Math.pow(Math.max(0.02, c.z), 0.9) * 1.03) * speedRatio * dt;
            var ep = Math.max(0.02, Math.min(1.15, Math.pow(c.z, 1.45)));
            c.y = Math.round(66 + ep * (152 - 66));

            if (
              activeAction.invuln <= 0 &&
              c.z >= 0.90 && c.z <= 1.04 &&
              Math.abs((c.lane - 1) - activeAction.playerLanePos) < 0.38
            ) {
              activeAction.hits += 1;
              activeAction.invuln = 1.1;
              activeAction.speedMph = 112;
              activeAction.flashIsBad = true;
              activeAction.flashMsg = T('minigames.f1_greeny.shuntFlash', { hits: activeAction.hits });
              activeAction.flashTimer = 0.75;
              playAudioList(['hurt']);
              if (activeAction.hits >= activeAction.maxHits) {
                drawActionScene();
                finishActionScene(false);
                return;
              }
            }
            if (c.z > 1.22) {
              activeAction.cars.splice(i, 1);
            }
          }

          drawActionScene();
          if (activeAction.progress >= 100) {
            finishActionScene(true);
            return;
          }
          actionAnimRaf = requestAnimationFrame(stepF1);
        }

        drawActionScene();
        return;
      }

      // Kitchen Dropped Beans vs Fag Butts minigame
      var bgImg = getSceneImageAsset('assets/img/kitchen.png', previewOnly ? null : function () {
        if (activeAction && activeAction.id === 'kitchen_toast') drawActionScene();
      });

      var targets = [];
      for (var g = 0; g < 5; g++) {
        targets.push({
          kind: 'good',
          x: 42 + g * 58,
          y: 34 + ((g * 27) % 72),
          w: 16,
          h: 11,
          vx: (g % 2 === 0 ? 1 : -1) * (50 + g * 7),
          vy: -(68 + (g % 3) * 18)
        });
      }
      for (var b = 0; b < 4; b++) {
        targets.push({
          kind: 'bad',
          x: 50 + b * 66,
          y: 28 + ((b * 33) % 86),
          w: 24,
          h: 9,
          vx: (b % 2 === 0 ? -1 : 1) * (42 + b * 5),
          vy: (b % 2 === 0 ? 1 : -1) * (30 + b * 5),
          rot: b * 0.85,
          vrot: (b % 2 === 0 ? 1 : -1) * 2.1
        });
      }

      var beansObj = {
        id: sceneId,
        started: false,
        bgImg: bgImg,
        hits: 0,
        needed: 8,
        badHits: 0,
        maxBadHits: 3,
        timeLeftMs: 18000,
        flashTimer: 0,
        flashMsg: '',
        lastTs: performance.now(),
        targets: targets,
        begin: function () {
          if (beansObj.started) return;
          beansObj.started = true;
          beansObj.lastTs = performance.now();
          if (elInput) elInput.placeholder = T('minigames.kitchen_toast.activePlaceholder');
          playAudioList(['menu']);
          drawActionScene();
          actionAnimRaf = requestAnimationFrame(stepBeans);
        }
      };
      if (previewOnly) {
        beansObj.previewOnly = true;
        activeAction = beansObj;
        drawActionScene();
        var beansPreview = captureCanvasSnapshot(elActionCanvas);
        activeAction = prevAction;
        return beansPreview;
      }
      activeAction = beansObj;
      window.HANGOVER_ACTIVE_SCENE = activeAction;

      if (elInput) {
        elInput.disabled = true;
        elInput.placeholder = T('minigames.common.readyPlaceholder');
      }
      if (elGameUi) elGameUi.classList.add('is-action-fullscreen');
      if (elPicPane) {
        elPicPane.classList.remove('is-collapsed');
        elPicPane.classList.remove('is-blind-up');
      }
      if (elSceneCanvas) elSceneCanvas.hidden = true;
      if (elEndingCanvas) elEndingCanvas.hidden = true;
      if (elEndingCaption) elEndingCaption.hidden = true;
      if (elActionViewport) elActionViewport.hidden = false;
      if (elActionHud) elActionHud.hidden = false;
      elActionCanvas.hidden = false;
      renderExitsBar();

      function stepBeans(ts) {
        if (!activeAction || activeAction.id !== 'kitchen_toast' || !activeAction.started) return;
        var dt = Math.min(0.05, Math.max(0.004, (ts - activeAction.lastTs) / 1000));
        activeAction.lastTs = ts;
        activeAction.timeLeftMs -= dt * 1000;
        if (activeAction.flashTimer > 0) activeAction.flashTimer = Math.max(0, activeAction.flashTimer - dt);

        for (var i = 0; i < activeAction.targets.length; i++) {
          var tg = activeAction.targets[i];
          if (tg.kind === 'good') {
            tg.vy += 135 * dt;
            tg.x += tg.vx * dt;
            tg.y += tg.vy * dt;
            if (tg.x < 14) { tg.x = 14; tg.vx = Math.abs(tg.vx); }
            if (tg.x > 306) { tg.x = 306; tg.vx = -Math.abs(tg.vx); }
            if (tg.y < 16) { tg.y = 16; tg.vy = Math.abs(tg.vy) * 0.75; }
            if (tg.y > 140) { tg.y = 140; tg.vy = -(135 + (i % 3) * 14); }
          } else {
            tg.x += tg.vx * dt;
            tg.y += tg.vy * dt;
            tg.rot = (tg.rot || 0) + (tg.vrot || 1.8) * dt;
            if (tg.x < 18) { tg.x = 18; tg.vx = Math.abs(tg.vx); }
            if (tg.x > 302) { tg.x = 302; tg.vx = -Math.abs(tg.vx); }
            if (tg.y < 18) { tg.y = 18; tg.vy = Math.abs(tg.vy); }
            if (tg.y > 138) { tg.y = 138; tg.vy = -Math.abs(tg.vy); }
          }
        }

        drawActionScene();
        if (activeAction.timeLeftMs <= 0) {
          finishActionScene(false);
          return;
        }
        actionAnimRaf = requestAnimationFrame(stepBeans);
      }

      drawActionScene();
    }

    if (elActionCanvas) {
      elActionCanvas.addEventListener('pointerdown', function (ev) {
        if (!activeAction) return;
        ev.preventDefault();
        if (HANGOVER.AUDIO) HANGOVER.AUDIO.unlock();

        if (!activeAction.started) {
          activeAction.begin();
          return;
        }

        var rect = elActionCanvas.getBoundingClientRect();
        var cx = (ev.clientX - rect.left) * (320 / rect.width);
        var cy = (ev.clientY - rect.top) * (180 / rect.height);

        if (activeAction.id === 'harvey_shave') {
          activeAction.moveClipper(cx, cy);
          drawActionScene();
          return;
        }

        if (activeAction.id === 'f1_greeny') {
          activeAction.steer(cx < 160 ? -1 : 1);
          playAudioList(['step']);
          drawActionScene();
          return;
        }

        var hitGood = null;
        var hitBad = null;
        for (var i = activeAction.targets.length - 1; i >= 0; i--) {
          var tg = activeAction.targets[i];
          if (tg.kind === 'good') {
            if (!hitGood && Math.hypot((cx - tg.x) / 16, (cy - tg.y) / 13) <= 1.0) hitGood = tg;
          } else {
            if (!hitBad && Math.hypot((cx - tg.x) / 15, (cy - tg.y) / 10) <= 1.0) hitBad = tg;
          }
        }

        if (hitGood) {
          activeAction.hits += 1;
          activeAction.flashIsBad = false;
          activeAction.flashMsg = T('minigames.kitchen_toast.beanFlash', { hits: activeAction.hits, needed: activeAction.needed });
          activeAction.flashTimer = 0.55;
          var goRight = hitGood.x < 160;
          hitGood.x = goRight ? 284 : 36;
          hitGood.y = 132;
          hitGood.vx = goRight ? -68 : 68;
          hitGood.vy = -148;
          playAudioList(['cook']);
          drawActionScene();
          if (activeAction.hits >= activeAction.needed) {
            finishActionScene(true);
          }
        } else if (hitBad) {
          activeAction.badHits += 1;
          activeAction.timeLeftMs = Math.max(0, activeAction.timeLeftMs - 2000);
          activeAction.flashIsBad = true;
          activeAction.flashMsg = T('minigames.kitchen_toast.fagFlash', { badHits: activeAction.badHits, maxBadHits: activeAction.maxBadHits });
          activeAction.flashTimer = 0.7;
          hitBad.vx = -hitBad.vx;
          hitBad.vy = -hitBad.vy;
          hitBad.x = Math.max(18, Math.min(302, hitBad.x + hitBad.vx * 0.25));
          hitBad.y = Math.max(18, Math.min(138, hitBad.y + hitBad.vy * 0.25));
          playAudioList(['hurt']);
          drawActionScene();
          if (activeAction.badHits >= activeAction.maxBadHits || activeAction.timeLeftMs <= 0) {
            finishActionScene(false);
          }
        }
      });

      elActionCanvas.addEventListener('pointermove', function (ev) {
        if (!activeAction || activeAction.id !== 'harvey_shave' || !activeAction.started) return;
        var rect = elActionCanvas.getBoundingClientRect();
        var cx = (ev.clientX - rect.left) * (320 / rect.width);
        var cy = (ev.clientY - rect.top) * (180 / rect.height);
        activeAction.moveClipper(cx, cy);
        drawActionScene();
      });
    }

    // 16-Bit Compact Stepped Victory Animation on ending-canvas (320x180) + crisp native caption
    function stopEndingAnimation() {
      if (endingAnimRaf) {
        cancelAnimationFrame(endingAnimRaf);
        endingAnimRaf = null;
      }
      if (elEndingCanvas) elEndingCanvas.hidden = true;
      if (elEndingCaption) {
        elEndingCaption.textContent = '';
        elEndingCaption.hidden = true;
      }
      if (elSceneCanvas && !activeAction) elSceneCanvas.hidden = false;
    }

    function tracePaddleBlade(ctx, ang, innerR, outerR) {
      var aLead = ang - 0.16;
      var aTrail = ang + 0.16;
      var aShoulderL = ang - 0.44;
      var aShoulderT = ang + 0.44;
      var aTipL = ang - 0.34;
      var aTipT = ang + 0.34;
      var midR = outerR * 0.58;
      var tipRimR = outerR * 0.96;

      ctx.beginPath();
      ctx.moveTo(Math.cos(aLead) * innerR, Math.sin(aLead) * innerR);
      ctx.quadraticCurveTo(
        Math.cos(aShoulderL) * midR, Math.sin(aShoulderL) * midR,
        Math.cos(aTipL) * tipRimR, Math.sin(aTipL) * tipRimR
      );
      ctx.quadraticCurveTo(
        Math.cos(ang) * (outerR + 1.2), Math.sin(ang) * (outerR + 1.2),
        Math.cos(aTipT) * tipRimR, Math.sin(aTipT) * tipRimR
      );
      ctx.quadraticCurveTo(
        Math.cos(aShoulderT) * midR, Math.sin(aShoulderT) * midR,
        Math.cos(aTrail) * innerR, Math.sin(aTrail) * innerR
      );
      ctx.closePath();
    }

    function drawVictorySceneOnContext(ctx, bgImg, frameNum) {
      if (!ctx) return;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 320, 180);

      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, 320, 180);
      }

      var cageCx = 62;
      var cageCy = 56;
      var cageRx = 15.5;
      var cageRy = 26.5;
      var bladeCx = 61.5;
      var bladeCy = 56;
      var hubX = 67.5;
      var hubY = 55.5;
      var hubRx = 4.2;
      var hubRy = 6.2;

      // Clip interior of wire cage to paint animated rotor behind front grille
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cageCx, cageCy, cageRx, cageRy, 0, 0, Math.PI * 2);
      ctx.clip();

      // Layer 1: Warm curtain-lit cage interior
      var bgGrad = ctx.createLinearGradient(46, 56, 78, 56);
      bgGrad.addColorStop(0.0, '#847358');
      bgGrad.addColorStop(0.5, '#A89470');
      bgGrad.addColorStop(1.0, '#CBB58A');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(45, 28, 35, 58);

      ctx.fillStyle = 'rgba(116, 102, 76, 0.25)';
      ctx.fillRect(50, 29, 2, 56);
      ctx.fillRect(60, 29, 2, 56);
      ctx.fillRect(72, 29, 2, 56);

      ctx.fillStyle = 'rgba(68, 60, 48, 0.72)';
      ctx.beginPath();
      ctx.ellipse(52, 56, 7.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(64, 56, 46, 0.28)';
      ctx.lineWidth = 1;
      for (var rw = 0; rw < 10; rw++) {
        var rAng = rw * ((Math.PI * 2) / 10);
        ctx.beginPath();
        ctx.moveTo(54, 56);
        ctx.lineTo(cageCx + Math.cos(rAng) * cageRx, cageCy + Math.sin(rAng) * cageRy);
        ctx.stroke();
      }

      // Layer 2: Foreshortened 3D spinning rotor blades + motion-blur sweeps
      ctx.save();
      ctx.translate(bladeCx, bladeCy);
      ctx.rotate(-0.06);
      ctx.scale(0.57, 1.0);

      var baseAng = frameNum * 0.48;

      ctx.fillStyle = 'rgba(150, 145, 132, 0.18)';
      ctx.beginPath();
      ctx.arc(0, 0, 23.5, 0, Math.PI * 2);
      ctx.fill();

      for (var gb = 0; gb < 3; gb++) {
        var gAng = baseAng + gb * ((Math.PI * 2) / 3);
        ctx.fillStyle = 'rgba(154, 150, 138, 0.22)';
        tracePaddleBlade(ctx, gAng - 0.34, 4.5, 23.5);
        ctx.fill();

        ctx.fillStyle = 'rgba(154, 150, 138, 0.42)';
        tracePaddleBlade(ctx, gAng - 0.17, 4.5, 23.5);
        ctx.fill();
      }

      for (var b = 0; b < 3; b++) {
        var a = baseAng + b * ((Math.PI * 2) / 3);
        var lit = Math.cos(a) * 0.5 + 0.5;
        ctx.fillStyle = lit > 0.66 ? '#AAA69A' : lit > 0.33 ? '#8A867C' : '#6E6A62';
        tracePaddleBlade(ctx, a, 4.5, 23.5);
        ctx.fill();
        ctx.strokeStyle = '#46423A';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.strokeStyle = '#D6D2C6';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.16) * 5.2, Math.sin(a - 0.16) * 5.2);
        ctx.quadraticCurveTo(
          Math.cos(a - 0.42) * 13.6, Math.sin(a - 0.42) * 13.6,
          Math.cos(a - 0.30) * 22.0, Math.sin(a - 0.30) * 22.0
        );
        ctx.stroke();
      }
      ctx.restore();

      // Layer 3: Front silver wire grille
      ctx.lineWidth = 1;
      for (var gw = 0; gw < 14; gw++) {
        var wt = gw * ((Math.PI * 2) / 14);
        var gx = cageCx + Math.cos(wt) * 17;
        var gy = cageCy + Math.sin(wt) * 28;
        ctx.strokeStyle = 'rgba(58, 52, 44, 0.55)';
        ctx.beginPath();
        ctx.moveTo(hubX + 0.6, hubY + 0.6);
        ctx.lineTo(gx + 0.6, gy + 0.6);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(218, 212, 198, 0.65)';
        ctx.beginPath();
        ctx.moveTo(hubX, hubY);
        ctx.lineTo(gx, gy);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(210, 204, 190, 0.58)';
      ctx.beginPath();
      ctx.ellipse(63, 56, 9.5, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(62.5, 56, 13.5, 22.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

      // Layer 4: Outer chrome cage rim + hub cap
      ctx.strokeStyle = 'rgba(66, 60, 50, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(61.5, 56, 15.2, 26, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#DDD6C6';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cageCx, cageCy, 16, 27, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#E6E0D2';
      ctx.beginPath();
      ctx.ellipse(hubX, hubY, hubRx, hubRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C4BCB0';
      ctx.beginPath();
      ctx.ellipse(hubX + 0.8, hubY + 1.1, hubRx * 0.68, hubRy * 0.68, 0, 0.1, Math.PI * 0.85);
      ctx.fill();
      ctx.strokeStyle = '#4A443C';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(hubX, hubY, hubRx, hubRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Layer 5: Airflow wisps drifting right
      ctx.fillStyle = 'rgba(244, 240, 224, 0.65)';
      for (var w = 0; w < 6; w++) {
        var progress = ((frameNum * 4 + w * 13) % 78);
        var wx = 80 + progress;
        var baseY = 42 + ((w * 7) % 30);
        var diverge = (baseY - 56) * (progress / 110);
        var wy = Math.round(baseY + diverge);
        var len = 6 + (w % 3) * 2;
        if (wy >= 34 && wy <= 82 && wx + len <= 162) {
          ctx.fillRect(wx, wy, len, 1);
        }
      }

      var slowFrame = Math.floor(frameNum / 2);

      // Rising beans steam
      ctx.fillStyle = '#E8E8E8';
      for (var s = 0; s < 4; s++) {
        var sy = 122 - ((slowFrame * 2 + s * 6) % 24);
        var sx = 258 + s * 3 + Math.round(Math.sin((slowFrame + s) * 0.6) * 2);
        ctx.fillRect(sx, sy, 2, 2);
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '10px monospace';
      var zOff = slowFrame % 12;
      ctx.fillText(T('commands.sys.sleepZ1'), 208, 92 - Math.floor(zOff / 2));
      if (zOff > 3) ctx.fillText(T('commands.sys.sleepZ2'), 216, 84 - Math.floor(zOff / 2));

      if (hasOrStaged(state, 'mars_milkshake') && frameNum % 6 < 3) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(298, 108, 3, 1);
        ctx.fillRect(299, 107, 1, 3);
      }
    }

    function drawEndingFrame() {
      if (!elEndingCanvas) return;
      var ctx = elEndingCanvas.getContext('2d');
      if (!ctx) return;

      drawVictorySceneOnContext(ctx, endingBgImg, endingFrame);

      if (elEndingCaption) {
        var messages = TS('ui.endingCaptions') || ['POORLY TROTTER : HANGOVER 0% CURED!'];
        var txt = messages[Math.floor(endingFrame / 42) % messages.length];
        if (elEndingCaption.textContent !== txt) elEndingCaption.textContent = txt;
      }
    }

    function drawWipeCanvas(ctx, prevImg, nextImg, progress, wipeType, slide, frameNum) {
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 320, 180);

      function isDrawable(src) {
        return !!(src && ((src.complete && src.naturalWidth > 0) || (src.tagName === 'CANVAS' && src.width > 0)));
      }

      function paintTarget() {
        if (slide && slide.liveVictory) {
          drawVictorySceneOnContext(ctx, nextImg, frameNum);
        } else if (isDrawable(nextImg)) {
          ctx.drawImage(nextImg, 0, 0, 320, 180);
        }
      }

      if (progress >= 1) {
        paintTarget();
        return;
      }

      if (isDrawable(prevImg)) {
        ctx.drawImage(prevImg, 0, 0, 320, 180);
      }

      var stepP = Math.max(0.1, Math.ceil(progress * 10) / 10);
      var cw = 0;
      var cx = 0;
      var holeW = 0;
      var holeH = 0;
      var hx = 0;
      var hy = 0;
      var bandH = 15;
      var visH = Math.max(1, Math.ceil(bandH * stepP));

      ctx.save();
      ctx.beginPath();
      if (wipeType === 'curtain') {
        cw = Math.max(2, Math.ceil(320 * stepP));
        cx = Math.floor((320 - cw) / 2);
        ctx.rect(cx, 0, cw, 180);
      } else if (wipeType === 'checker') {
        for (var gy = 0; gy < 9; gy++) {
          for (var gx = 0; gx < 16; gx++) {
            if (((gx * 7 + gy * 13) % 16) / 16 < stepP) {
              ctx.rect(gx * 20, gy * 20, 20, 20);
            }
          }
        }
      } else if (wipeType === 'scanline') {
        var sw = Math.max(2, Math.ceil(320 * stepP));
        for (var sy = 0; sy < 180; sy += 2) {
          if ((sy & 2) === 0) {
            ctx.rect(0, sy, sw, 2);
          } else {
            ctx.rect(320 - sw, sy, sw, 2);
          }
        }
      } else if (wipeType === 'iris_close') {
        holeW = Math.max(0, Math.floor(320 * (1 - stepP)));
        holeH = Math.max(0, Math.floor(180 * (1 - stepP)));
        hx = Math.floor((320 - holeW) / 2);
        hy = Math.floor((180 - holeH) / 2);
        if (hy > 0) ctx.rect(0, 0, 320, hy);
        if (hy + holeH < 180) ctx.rect(0, hy + holeH, 320, 180 - (hy + holeH));
        if (hx > 0 && holeH > 0) ctx.rect(0, hy, hx, holeH);
        if (hx + holeW < 320 && holeH > 0) ctx.rect(hx + holeW, hy, 320 - (hx + holeW), holeH);
      } else {
        // 1988 Amiga venetian blind 12-band wipe
        for (var by = 0; by < 180; by += bandH) {
          ctx.rect(0, by, 320, visH);
        }
      }
      ctx.clip();
      paintTarget();
      ctx.restore();

      // Crisp 1px Amiga copper edge highlights along active wipe boundaries
      if (wipeType === 'curtain') {
        ctx.fillStyle = '#FFDD44';
        ctx.fillRect(cx, 0, 1, 180);
        ctx.fillRect(Math.min(319, cx + cw - 1), 0, 1, 180);
        if (cw > 4) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cx + 1, 0, 1, 180);
          ctx.fillRect(Math.max(0, cx + cw - 2), 0, 1, 180);
        }
      } else if (wipeType === 'checker') {
        ctx.strokeStyle = '#FFDD44';
        ctx.lineWidth = 1;
        for (var hgy = 0; hgy < 9; hgy++) {
          for (var hgx = 0; hgx < 16; hgx++) {
            var tileT = ((hgx * 7 + hgy * 13) % 16) / 16;
            if (tileT >= stepP - 0.1 && tileT < stepP) {
              ctx.strokeRect(hgx * 20 + 0.5, hgy * 20 + 0.5, 19, 19);
            }
          }
        }
      } else if (wipeType === 'iris_close' && holeW > 0 && holeH > 0) {
        ctx.fillStyle = '#FFDD44';
        ctx.fillRect(hx, hy, holeW, 1);
        ctx.fillRect(hx, hy + holeH - 1, holeW, 1);
        ctx.fillRect(hx, hy, 1, holeH);
        ctx.fillRect(hx + holeW - 1, hy, 1, holeH);
        if (holeW > 4 && holeH > 4) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(hx + 1, hy + 1, holeW - 2, 1);
          ctx.fillRect(hx + 1, hy + holeH - 2, holeW - 2, 1);
        }
      } else if (wipeType === 'venetian' || !wipeType) {
        for (var ey = 0; ey < 180; ey += bandH) {
          var edgeY = Math.min(179, ey + visH - 1);
          ctx.fillStyle = '#FFDD44';
          ctx.fillRect(0, edgeY, 320, 1);
          if (visH > 2) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, Math.max(ey, edgeY - 1), 320, 1);
          }
        }
      }
    }

    var AMIGA_5X7 = {
      ' ': [0, 0, 0, 0, 0, 0, 0],
      'A': [14, 17, 17, 31, 17, 17, 17],
      'B': [30, 17, 17, 30, 17, 17, 30],
      'C': [14, 17, 16, 16, 16, 17, 14],
      'D': [28, 18, 17, 17, 17, 18, 28],
      'E': [31, 16, 16, 30, 16, 16, 31],
      'F': [31, 16, 16, 30, 16, 16, 16],
      'G': [14, 17, 16, 23, 17, 17, 15],
      'H': [17, 17, 17, 31, 17, 17, 17],
      'I': [14, 4, 4, 4, 4, 4, 14],
      'J': [7, 2, 2, 2, 18, 18, 12],
      'K': [17, 18, 20, 24, 20, 18, 17],
      'L': [16, 16, 16, 16, 16, 16, 31],
      'M': [17, 27, 21, 21, 17, 17, 17],
      'N': [17, 25, 21, 19, 17, 17, 17],
      'O': [14, 17, 17, 17, 17, 17, 14],
      'P': [30, 17, 17, 30, 16, 16, 16],
      'Q': [14, 17, 17, 17, 21, 18, 13],
      'R': [30, 17, 17, 30, 20, 18, 17],
      'S': [15, 16, 16, 14, 1, 1, 30],
      'T': [31, 4, 4, 4, 4, 4, 4],
      'U': [17, 17, 17, 17, 17, 17, 14],
      'V': [17, 17, 17, 17, 17, 10, 4],
      'W': [17, 17, 17, 21, 21, 27, 17],
      'X': [17, 17, 10, 4, 10, 17, 17],
      'Y': [17, 17, 10, 4, 4, 4, 4],
      'Z': [31, 1, 2, 4, 8, 16, 31],
      '0': [14, 19, 21, 21, 25, 17, 14],
      '1': [4, 12, 4, 4, 4, 4, 14],
      '2': [14, 17, 1, 6, 8, 16, 31],
      '3': [30, 1, 1, 14, 1, 1, 30],
      '4': [2, 6, 10, 18, 31, 2, 2],
      '5': [31, 16, 30, 1, 1, 17, 14],
      '6': [6, 8, 16, 30, 17, 17, 14],
      '7': [31, 1, 2, 4, 8, 8, 8],
      '8': [14, 17, 17, 14, 17, 17, 14],
      '9': [14, 17, 17, 15, 1, 2, 12],
      '.': [0, 0, 0, 0, 0, 12, 12],
      ',': [0, 0, 0, 0, 0, 4, 8],
      ':': [0, 12, 12, 0, 12, 12, 0],
      ';': [0, 12, 12, 0, 12, 4, 8],
      '!': [4, 4, 4, 4, 4, 0, 4],
      '?': [14, 17, 2, 4, 4, 0, 4],
      '\'': [4, 4, 8, 0, 0, 0, 0],
      '"': [10, 10, 0, 0, 0, 0, 0],
      '-': [0, 0, 0, 30, 0, 0, 0],
      '+': [0, 4, 4, 31, 4, 4, 0],
      '/': [1, 2, 2, 4, 8, 8, 16],
      '(': [2, 4, 8, 8, 8, 4, 2],
      ')': [8, 4, 2, 2, 2, 4, 8],
      '%': [24, 25, 2, 4, 8, 19, 3],
      '&': [12, 18, 20, 8, 21, 18, 13],
      '£': [6, 9, 8, 28, 8, 17, 31]
    };

    function normalizeCutsceneAscii(str) {
      return String(str || '')
        .replace(/[\u2018\u2019]/g, '\'')
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2013\u2014]/g, '-')
        .replace(/\u2026/g, '...')
        .toUpperCase();
    }

    function drawPixelTextLine(ctx, str, startX, startY, col, shadowCol, scale) {
      var s = scale || 1;
      var txt = normalizeCutsceneAscii(str);
      for (var ci = 0; ci < txt.length; ci++) {
        var ch = txt.charAt(ci);
        var rows = AMIGA_5X7[ch] || AMIGA_5X7[' '];
        var gx = startX + ci * 6 * s;
        for (var ry = 0; ry < 7; ry++) {
          var bits = rows[ry];
          if (!bits) continue;
          for (var rx = 0; rx < 5; rx++) {
            if ((bits & (16 >> rx)) !== 0) {
              if (shadowCol) {
                ctx.fillStyle = shadowCol;
                ctx.fillRect(gx + rx * s + 1, startY + ry * s + 1, s, s);
              }
              ctx.fillStyle = col;
              ctx.fillRect(gx + rx * s, startY + ry * s, s, s);
            }
          }
        }
      }
    }

    function wrapPixelText(str, maxChars) {
      var words = normalizeCutsceneAscii(str).split(/\s+/);
      var lines = [];
      var cur = '';
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (!w) continue;
        var candidate = cur ? (cur + ' ' + w) : w;
        if (candidate.length > maxChars && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = candidate;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    }

    function drawAmigaCutsceneTextSlide(ctx, beat, revealRatio, frameNum) {
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 320, 180);

      // Top & bottom 1988 Amiga OCS copper-split rules + bevel corner studs
      ctx.fillStyle = '#335588';
      ctx.fillRect(16, 18, 288, 2);
      ctx.fillRect(16, 160, 288, 2);
      ctx.fillStyle = '#FFCC44';
      ctx.fillRect(16, 21, 288, 1);
      ctx.fillRect(16, 158, 288, 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(16, 17, 4, 4);
      ctx.fillRect(300, 17, 4, 4);
      ctx.fillRect(16, 159, 4, 4);
      ctx.fillRect(300, 159, 4, 4);

      var titleTxt = normalizeCutsceneAscii(beat.title || '');
      var tw = Math.max(0, titleTxt.length * 6 - 1);
      var tx = Math.floor((320 - tw) / 2);
      drawPixelTextLine(ctx, titleTxt, tx, 30, '#FFDD44', '#223355', 1);
      ctx.fillStyle = '#5577AA';
      ctx.fillRect(Math.max(24, tx - 6), 41, Math.min(272, tw + 12), 1);

      var lines = wrapPixelText(beat.caption || '', 42);
      var lineH = 14;
      var blockH = lines.length * lineH;
      var topY = Math.max(52, Math.floor(46 + (108 - blockH) / 2));
      var visibleCharsBudget = Math.floor(
        Math.max(1, Math.min(1, revealRatio) * (normalizeCutsceneAscii(beat.caption || '').length + 12))
      );
      var drawnChars = 0;

      for (var li = 0; li < lines.length; li++) {
        var ln = lines[li];
        var lw = Math.max(0, ln.length * 6 - 1);
        var lx = Math.floor((320 - lw) / 2);
        var ly = topY + li * lineH;
        var remain = visibleCharsBudget - drawnChars;
        if (remain <= 0) break;
        var part = remain >= ln.length ? ln : ln.slice(0, remain);
        drawPixelTextLine(ctx, part, lx, ly, '#EEEECC', '#1C283C', 1);
        drawnChars += ln.length + 1;
      }

      // Blinking retro Amiga square cursor
      if (Math.floor(frameNum / 5) % 2 === 0) {
        ctx.fillStyle = '#FFCC44';
        ctx.fillRect(290, 146, 5, 7);
      }
    }

    function stopCutscene() {
      if (cutsceneAnimRaf) {
        cancelAnimationFrame(cutsceneAnimRaf);
        cutsceneAnimRaf = null;
      }
      activeCutscene = null;
      window.HANGOVER_CUTSCENE = null;
      if (elGameUi) elGameUi.classList.remove('is-cutscene-fullscreen');
      if (elCutsceneStage) elCutsceneStage.hidden = true;
      if (elCutsceneFoot) elCutsceneFoot.hidden = false;
      if (elCutsceneSkipBtn) elCutsceneSkipBtn.hidden = false;
    }

    function finishCutscene() {
      if (!activeCutscene) return;
      var cb = activeCutscene.onDone;
      stopCutscene();
      if (typeof cb === 'function') cb();
    }

    function startCutscene(kind, onDone) {
      stopPendingActionTransition();
      stopCutscene();
      stopActionScene();
      stopEndingAnimation();

      var slides = (kind === 'outro' ? HANGOVER.CONFIG.outroSlides : HANGOVER.CONFIG.introSlides) || [];
      if (slides.length === 0) {
        if (typeof onDone === 'function') onDone();
        return;
      }

      // Interleave into 8 beats: Pic 1 -> Text 1 -> Pic 2 -> Text 2 -> Pic 3 -> Text 3 -> Pic 4 -> Text 4
      var beats = [];
      for (var s = 0; s < slides.length; s++) {
        var sl = slides[s];
        getSceneImageAsset(sl.image);
        beats.push({
          type: 'image',
          slideIndex: s,
          title: sl.title || '',
          image: sl.image,
          wipe: sl.wipe || 'venetian',
          liveVictory: !!sl.liveVictory,
          durationMs: sl.durationMs || 3500
        });
        beats.push({
          type: 'text',
          slideIndex: s,
          title: sl.title || '',
          caption: sl.caption || '',
          wipe: 'curtain',
          durationMs: 4800
        });
      }

      var totalMs = 0;
      var beatStarts = [];
      for (var i = 0; i < beats.length; i++) {
        beatStarts.push(totalMs);
        totalMs += beats[i].durationMs;
      }

      if (elCutscenePips) {
        elCutscenePips.innerHTML = '';
        for (var p = 0; p < beats.length; p++) {
          var pip = document.createElement('span');
          pip.className = 'cs-pip';
          elCutscenePips.appendChild(pip);
        }
      }

      if (elCutsceneFoot) elCutsceneFoot.hidden = true;
      if (elCutsceneSkipBtn) elCutsceneSkipBtn.hidden = false;
      if (elCutsceneCaption) elCutsceneCaption.textContent = '';
      if (elGameUi) elGameUi.classList.add('is-cutscene-fullscreen');
      if (elCutsceneStage) elCutsceneStage.hidden = false;

      activeCutscene = {
        kind: kind,
        slides: slides,
        beats: beats,
        beatStarts: beatStarts,
        totalMs: totalMs,
        startTs: performance.now(),
        beatIndex: -1,
        slideIndex: -1,
        onDone: onDone
      };

      function jumpToBeat(targetBeatIdx) {
        if (!activeCutscene) return;
        var bi = Math.max(0, Math.min(activeCutscene.beats.length - 1, targetBeatIdx | 0));
        var offsetMs = activeCutscene.beats[bi].type === 'text' ? 1900 : 680;
        activeCutscene.startTs = performance.now() - (activeCutscene.beatStarts[bi] + offsetMs);
        tick(performance.now());
      }

      function syncPublicCutsceneState(bIdx, curBeat, elapsedMs, wipeProg) {
        window.HANGOVER_CUTSCENE = {
          kind: kind,
          slideIndex: curBeat ? curBeat.slideIndex : 0,
          totalSlides: slides.length,
          beatIndex: bIdx,
          totalBeats: beats.length,
          beatType: curBeat ? curBeat.type : 'image',
          elapsedMs: elapsedMs,
          totalMs: totalMs,
          wipeProgress: wipeProg,
          jumpToBeat: jumpToBeat,
          skip: finishCutscene
        };
      }

      syncPublicCutsceneState(0, beats[0], 0, 0);
      syncAudioMood();
      if (HANGOVER.AUDIO && activeCutscene) HANGOVER.AUDIO.playSfx('picture');

      var WIPE_MS = 640;

      function tick(ts) {
        if (!activeCutscene) return;
        var elapsed = Math.max(0, ts - activeCutscene.startTs);
        if (elapsed >= activeCutscene.totalMs) {
          finishCutscene();
          return;
        }

        var bIdx = activeCutscene.beats.length - 1;
        for (var k = 0; k < activeCutscene.beats.length; k++) {
          var nextStart = k + 1 < activeCutscene.beatStarts.length ? activeCutscene.beatStarts[k + 1] : activeCutscene.totalMs;
          if (elapsed < nextStart) {
            bIdx = k;
            break;
          }
        }

        var beatChanged = bIdx !== activeCutscene.beatIndex;
        activeCutscene.beatIndex = bIdx;
        var curBeat = activeCutscene.beats[bIdx];
        activeCutscene.slideIndex = curBeat.slideIndex;
        var beatElapsed = elapsed - activeCutscene.beatStarts[bIdx];
        var wipeProg = Math.min(1, beatElapsed / WIPE_MS);

        if (beatChanged) {
          if (bIdx > 0 && HANGOVER.AUDIO) {
            HANGOVER.AUDIO.playSfx(curBeat.type === 'text' ? 'menu' : 'picture');
          }
          if (elCutsceneTitle) elCutsceneTitle.textContent = curBeat.title || '';
          if (elCutscenePips) {
            var pips = elCutscenePips.children;
            for (var pi = 0; pi < pips.length; pi++) {
              pips[pi].classList.toggle('is-done', pi < bIdx);
              pips[pi].classList.toggle('is-active', pi === bIdx);
            }
          }
        }

        var ctx = elCutsceneCanvas ? elCutsceneCanvas.getContext('2d') : null;
        if (ctx) {
          var frameNum = Math.floor(elapsed / 55);
          if (curBeat.type === 'text') {
            var reveal = Math.min(1, beatElapsed / Math.max(900, curBeat.durationMs * 0.55));
            drawAmigaCutsceneTextSlide(ctx, curBeat, reveal, frameNum);
          } else {
            var nextImg = getSceneImageAsset(curBeat.image);
            drawWipeCanvas(ctx, null, nextImg, wipeProg, curBeat.wipe || 'venetian', curBeat, frameNum);
          }
        }

        syncPublicCutsceneState(bIdx, curBeat, elapsed, wipeProg);
        cutsceneAnimRaf = requestAnimationFrame(tick);
      }

      tick(activeCutscene.startTs);
      if (activeCutscene) {
        cutsceneAnimRaf = requestAnimationFrame(tick);
      }
    }

    function startEndingAnimation() {
      if (endingAnimRaf) return;
      stopActionScene();
      if (elSceneCanvas) elSceneCanvas.hidden = true;
      if (elEndingCanvas) elEndingCanvas.hidden = false;
      if (elEndingCaption) elEndingCaption.hidden = false;

      if (!endingBgImg || endingBgImg.getAttribute('data-src-key') !== HANGOVER.CONFIG.winImage) {
        endingBgImg = new Image();
        endingBgImg.setAttribute('data-src-key', HANGOVER.CONFIG.winImage);
        endingBgImg.src = resolveImageSrc(HANGOVER.CONFIG.winImage);
      }
      endingFrame = 0;
      endingLastTick = 0;

      function loop(ts) {
        if (!state.won) {
          stopEndingAnimation();
          return;
        }
        if (ts - endingLastTick >= 55) {
          endingLastTick = ts;
          endingFrame += 1;
          drawEndingFrame();
        }
        endingAnimRaf = requestAnimationFrame(loop);
      }
      drawEndingFrame();
      endingAnimRaf = requestAnimationFrame(loop);
    }

    function closeMenus() {
      openMenu = null;
      for (var i = 0; i < elTabs.length; i++) {
        elTabs[i].setAttribute('aria-expanded', 'false');
      }
      Object.keys(elMenus).forEach(function (k) {
        if (elMenus[k]) elMenus[k].hidden = true;
      });
    }

    function buildMenuEntries(menuKey) {
      var list = [];
      if (menuKey === 'files') {
        var musicOn = HANGOVER.AUDIO ? HANGOVER.AUDIO.isMusicEnabled() : false;
        var sfxOn = HANGOVER.AUDIO ? HANGOVER.AUDIO.isSfxEnabled() : false;
        list.push({ label: T('ui.menus.undo'), cmd: 'undo' });
        list.push({ label: T('ui.menus.save'), cmd: 'save' });
        list.push({ label: T('ui.menus.loadGame'), cmd: 'restore' });
        list.push({ label: T('ui.menus.exitToTitle'), cmd: 'restart' });
        list.push({ sep: true });
        list.push({ label: musicOn ? T('ui.menus.musicOn') : T('ui.menus.musicOff'), cmd: 'music' });
        list.push({ label: sfxOn ? T('ui.menus.sfxOn') : T('ui.menus.sfxOff'), cmd: 'sfx' });
      } else if (menuKey === 'actions') {
        if (state.dead || state.won) {
          list.push({ label: T('ui.menus.exit'), cmd: 'restart' });
        } else {
          list.push({ label: T('ui.menus.look'), cmd: 'look' });
          list.push({ label: T('ui.menus.inventory'), cmd: 'inv' });
          if (hasItem(state, 'paracetamol')) {
            list.push({ label: T('ui.menus.useParacetamol'), cmd: 'use paracetamol' });
          }
          if (hasItem(state, 'ready_salted')) {
            list.push({ label: T('ui.menus.eatReadySalted'), cmd: 'eat ready salted' });
          }
          var curRoom = getRoom(state);
          if (typeof curRoom.quickActions === 'function') {
            var ctx = curRoom.quickActions(state) || [];
            if (ctx.length > 0) list.push({ sep: true });
            for (var c = 0; c < ctx.length; c++) {
              list.push({ label: ctx[c].label, cmd: ctx[c].cmd });
            }
          }
        }
      } else if (menuKey === 'goodies') {
        list.push({
          label: hasItem(state, 'mobile') ? T('ui.menus.textTom') : T('ui.menus.checkPockets'),
          cmd: hasItem(state, 'mobile') ? 'text tom' : 'check phone'
        });
        if (hasItem(state, 'mobile')) {
          list.push({ label: T('ui.menus.callSte'), cmd: 'call ste' });
        }
        list.push({ label: getTextSpeedLabel(), cmd: 'text speed' });
        list.push({ label: isFullscreenActive() ? T('ui.menus.fullscreenOn') : T('ui.menus.fullscreenOff'), cmd: 'fullscreen' });
        list.push({ label: T('ui.menus.help'), cmd: 'help' });
      }
      return list;
    }

    function renderMenu(menuKey) {
      var container = elMenus[menuKey];
      if (!container) return;
      container.innerHTML = '';
      var barRect = elFilofaxBar.getBoundingClientRect();
      container.style.maxHeight = Math.max(100, window.innerHeight - barRect.bottom - 6) + 'px';
      container.style.overflowY = 'auto';

      var items = buildMenuEntries(menuKey);
      for (var i = 0; i < items.length; i++) {
        (function (spec) {
          if (spec.sep) {
            var sep = document.createElement('div');
            sep.className = 'ff-sep';
            container.appendChild(sep);
            return;
          }
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ff-item';
          btn.textContent = spec.label;
          btn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (introRevealActive || activeAction || activeCutscene || pendingActionLeadIn || activeActionWipe || slotModalMode) return;
            if (HANGOVER.AUDIO) {
              HANGOVER.AUDIO.unlock();
              HANGOVER.AUDIO.playSfx('menu');
            }
            closeMenus();
            runCommand(spec.cmd);
            if (
              state.phase === 'playing' &&
              window.matchMedia &&
              window.matchMedia('(pointer: fine)').matches &&
              elInput &&
              !elInput.disabled &&
              !activeAction &&
              !activeCutscene &&
              !pendingActionLeadIn &&
              !activeActionWipe &&
              !slotModalMode &&
              !state.dead &&
              !state.won
            ) {
              elInput.focus();
            }
          });
          container.appendChild(btn);
        })(items[i]);
      }
    }

    function appendEntry(entry) {
      if ((entry.type === 'chat' || entry.type === 'sms' || entry.type === 'alert') && entry.speakerId) {
        if (entry.type === 'chat') {
          var existing = elOutput.querySelector('.npc-dialog-panel');
          if (existing) {
            var exHead = existing.querySelector('.talk-head');
            var exBadge = existing.querySelector('.chat-speaker');
            var exMsg = existing.querySelector('.chat-text');
            var exBox = existing.querySelector('.dialog-box');
            var exBody = existing.querySelector('.chat-body');

            if (exMsg) {
              pruneTypewriterForEl(exMsg);
            } else if (exBody) {
              exMsg = document.createElement('div');
              exMsg.className = 'chat-text';
              exBody.insertBefore(exMsg, exBox || null);
            }
            if (exBadge) {
              exBadge.textContent = entry.speakerName || '';
            }
            if (exBox) {
              exBox.innerHTML = '';
            } else if (exBody) {
              exBox = document.createElement('div');
              exBox.className = 'dialog-box';
              exBody.appendChild(exBox);
            }
            if (exBox && entry.options && entry.options.length > 0) {
              for (var ei = 0; ei < entry.options.length; ei++) {
                (function (opt) {
                  var btn = document.createElement('button');
                  btn.type = 'button';
                  btn.className = 'dialog-opt';
                  btn.setAttribute('data-topic-id', opt.topicId || '');
                  btn.setAttribute('data-opt-index', String(opt.index));
                  btn.textContent = opt.label;
                  btn.addEventListener('click', function (ev) {
                    ev.stopPropagation();
                    if (btn.disabled || activeAction || activeCutscene) return;
                    runCommand(String(opt.index + 1));
                  });
                  exBox.appendChild(btn);
                })(entry.options[ei]);
              }
            }
            elOutput.insertBefore(existing, elPromptForm);
            clearHeadTimers();
            if (exMsg) {
              exMsg.classList.toggle('is-hurt', !!entry.isHurt);
              enqueueTypeText(exMsg, entry.text || '', { hideUntilActive: false });
            }
            if (exHead) animateTalkHead(exHead, entry.speakerId, exMsg);
            scrollOutputToBottom();
            return;
          }
        }

        var panel = document.createElement('div');
        var panelCls = entry.type === 'chat'
          ? 'npc-dialog-panel'
          : (entry.type === 'alert' ? 'alert-panel transient-chat-panel' : 'sms-panel transient-chat-panel');
        panel.className = 'chat-panel ' + panelCls;

        var head = document.createElement('canvas');
        head.className = 'talk-head';
        head.width = 96;
        head.height = 96;
        panel.appendChild(head);

        var body = document.createElement('div');
        body.className = 'chat-body';

        if (entry.speakerName) {
          var badge = document.createElement('div');
          badge.className = 'chat-speaker';
          badge.textContent = entry.speakerName;
          body.appendChild(badge);
        }

        var msgDiv = document.createElement('div');
        msgDiv.className = 'chat-text' + (entry.isHurt ? ' is-hurt' : '');
        body.appendChild(msgDiv);

        if (entry.options && entry.options.length > 0) {
          var box = document.createElement('div');
          box.className = 'dialog-box';
          for (var i = 0; i < entry.options.length; i++) {
            (function (opt) {
              var btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'dialog-opt';
              btn.setAttribute('data-topic-id', opt.topicId || '');
              btn.setAttribute('data-opt-index', String(opt.index));
              btn.textContent = opt.label;
              btn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                if (btn.disabled || activeAction || activeCutscene) return;
                runCommand(String(opt.index + 1));
              });
              box.appendChild(btn);
            })(entry.options[i]);
          }
          body.appendChild(box);
        } else if (entry.type === 'sms' || entry.type === 'alert') {
          var dismissBox = document.createElement('div');
          dismissBox.className = 'dialog-box';
          var dismissBtn = document.createElement('button');
          dismissBtn.type = 'button';
          dismissBtn.className = 'dialog-opt';
          dismissBtn.setAttribute('data-topic-id', 'dismiss_' + entry.type);
          dismissBtn.textContent = entry.type === 'sms' ? T('ui.chat.closeSms') : T('ui.chat.dismissAlert');
          dismissBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            dismissTransientChatPanels();
          });
          dismissBox.appendChild(dismissBtn);
          body.appendChild(dismissBox);
        }

        panel.appendChild(body);
        elOutput.insertBefore(panel, elPromptForm);
        enqueueTypeText(msgDiv, entry.text || '', { hideUntilActive: false });
        animateTalkHead(head, entry.speakerId, msgDiv);
        scrollOutputToBottom();
        return;
      }

      if (entry.type === 'win' || entry.type === 'death') {
        lastEndingHeadline = entry;
      }

      if (entry.type === 'report' && entry.report) {
        lastReport = entry.report;
        if (elOutput) elOutput.hidden = true;
        if (elResultsPane) {
          elResultsPane.hidden = false;
          renderResultsPane(entry.report, lastEndingHeadline);
        }
        return;
      }

      if (entry.type === 'score_card' && entry.scoreSnap) {
        var sDiv = renderMiniScoreCardEl(entry.scoreSnap, entry.text);
        elOutput.insertBefore(sDiv, elPromptForm);
        scrollOutputToBottom();
        return;
      }

      var div = document.createElement('div');
      div.className = 'entry';

      if (entry.type === 'banner') div.className += ' entry-banner';
      else if (entry.type === 'cmd') div.className += ' entry-cmd';
      else if (entry.type === 'sys') div.className += ' entry-sys';
      else if (entry.type === 'sms') div.className += ' entry-sms';
      else if (entry.type === 'hurt') div.className += ' entry-hurt';
      else if (entry.type === 'minigame') div.className += ' entry-minigame';
      else if (entry.type === 'death') div.className += ' entry-death';
      else if (entry.type === 'win') div.className += ' entry-win';

      if (entry.type === 'cmd' && entry.isDialogCmd) {
        div.setAttribute('data-dialog-cmd', '1');
      }

      if (entry.type === 'cmd') {
        div.textContent = '>' + entry.text;
        elOutput.insertBefore(div, elPromptForm);
        scrollOutputToBottom();
      } else {
        elOutput.insertBefore(div, elPromptForm);
        enqueueTypeText(div, entry.text || '', { hideUntilActive: true });
      }
    }

    function drawPixIconCanvas(canvas, kind, col) {
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, 16, 16);
      ctx.save();
      ctx.scale(2, 2);
      if (kind === 'clock') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(2, 0, 4, 8);
        ctx.fillRect(0, 2, 8, 4);
        ctx.fillRect(1, 1, 6, 6);
        ctx.fillStyle = '#DD9922';
        ctx.fillRect(2, 1, 4, 6);
        ctx.fillRect(1, 2, 6, 4);
        ctx.fillStyle = '#FFEEAA';
        ctx.fillRect(2, 2, 4, 4);
        ctx.fillStyle = '#112244';
        ctx.fillRect(3, 2, 1, 3);
        ctx.fillRect(4, 4, 2, 1);
      } else if (kind === 'hurt') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(2, 0, 4, 8);
        ctx.fillRect(0, 2, 8, 4);
        ctx.fillStyle = '#CC2222';
        ctx.fillRect(3, 0, 2, 8);
        ctx.fillRect(1, 3, 6, 2);
        ctx.fillStyle = '#FFEE44';
        ctx.fillRect(3, 1, 2, 3);
        ctx.fillRect(2, 3, 4, 2);
        ctx.fillRect(3, 5, 2, 2);
      } else if (kind === 'heal') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, 8, 8);
        ctx.fillStyle = '#EEEEEE';
        ctx.fillRect(1, 1, 6, 6);
        ctx.fillStyle = '#22AA22';
        ctx.fillRect(3, 2, 2, 4);
        ctx.fillRect(2, 3, 4, 2);
      } else if (kind === 'hp') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 1, 8, 4);
        ctx.fillRect(1, 5, 6, 2);
        ctx.fillRect(3, 7, 2, 1);
        ctx.fillStyle = '#DD2233';
        ctx.fillRect(1, 1, 2, 4);
        ctx.fillRect(5, 1, 2, 4);
        ctx.fillRect(2, 2, 4, 4);
        ctx.fillRect(3, 6, 2, 1);
        ctx.fillStyle = '#FF9999';
        ctx.fillRect(1, 2, 1, 1);
      } else if (kind === 'death') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(1, 0, 6, 8);
        ctx.fillStyle = '#EEAAAA';
        ctx.fillRect(2, 1, 4, 5);
        ctx.fillStyle = '#FFCCCC';
        ctx.fillRect(2, 4, 4, 2);
        ctx.fillStyle = '#111111';
        ctx.fillRect(2, 2, 1, 1);
        ctx.fillRect(5, 2, 1, 1);
        ctx.fillRect(3, 4, 1, 1);
        ctx.fillRect(4, 4, 1, 1);
      } else if (kind === 'room') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(1, 0, 6, 8);
        ctx.fillStyle = '#884422';
        ctx.fillRect(2, 1, 4, 7);
        ctx.fillStyle = '#AA6633';
        ctx.fillRect(2, 2, 3, 2);
        ctx.fillStyle = '#FFDD44';
        ctx.fillRect(5, 4, 1, 1);
      } else if (kind === 'cast') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(2, 0, 4, 4);
        ctx.fillRect(1, 4, 6, 4);
        ctx.fillStyle = '#EEBB88';
        ctx.fillRect(3, 1, 2, 2);
        ctx.fillStyle = '#2266BB';
        ctx.fillRect(2, 5, 4, 3);
      } else if (kind === 'sms') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(2, 0, 4, 8);
        ctx.fillStyle = '#224477';
        ctx.fillRect(2, 1, 4, 6);
        ctx.fillStyle = '#77EE77';
        ctx.fillRect(3, 2, 2, 3);
      } else {
        ctx.fillStyle = col || '#181818';
        ctx.fillRect(1, 2, 6, 4);
      }
      ctx.restore();
    }

    function drawAmigaMeterCanvas(canvas, ratio, cTop, cMid, cBot) {
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      var w = canvas.width;
      var h = canvas.height;
      var clamped = Math.max(0, Math.min(1, ratio));
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
      for (var gy = 1; gy < h - 1; gy++) {
        for (var gx = 1; gx < w - 1; gx++) {
          ctx.fillStyle = ((gx + gy) & 1) === 0 ? '#181818' : '#2C2C2C';
          ctx.fillRect(gx, gy, 1, 1);
        }
      }
      var innerW = w - 2;
      var fillW = clamped > 0 ? Math.max(1, Math.round(clamped * innerW)) : 0;
      if (fillW > 0) {
        ctx.fillStyle = cTop;
        ctx.fillRect(1, 1, fillW, 2);
        ctx.fillStyle = cMid;
        ctx.fillRect(1, 3, fillW, Math.max(1, h - 5));
        ctx.fillStyle = cBot;
        ctx.fillRect(1, h - 2, fillW, 1);
      }
      for (var t = 1; t <= 4; t++) {
        var tx = 1 + Math.floor((innerW * t) / 5);
        ctx.fillStyle = tx < 1 + fillW ? 'rgba(0,0,0,0.45)' : '#000000';
        ctx.fillRect(tx, 1, 1, h - 2);
      }
    }

    function makeEl(tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text !== undefined) el.textContent = text;
      return el;
    }

    function renderMiniScoreCardEl(snap, plainText) {
      var card = makeEl('div', 'mini-score-card');
      card.setAttribute('data-score-text', plainText || '');

      var hdr = makeEl('div', 'mini-score-hdr');
      hdr.appendChild(makeEl('span', '', T('ui.miniScore.header')));
      hdr.appendChild(makeEl('span', 'mini-score-meta', T('ui.miniScore.meta', { clock: snap.clock, money: snap.money || 0 })));
      card.appendChild(hdr);

      var bars = makeEl('div', 'mini-score-bars');
      var hpRatio = (snap.hp || 0) / (snap.maxHp || 100);
      var scRatio = (snap.totalScore || 0) / 100;

      var hpRow = makeEl('div', 'mini-score-bar-row');
      hpRow.appendChild(makeEl('span', '', T('ui.miniScore.hpRow', { hp: snap.hp, maxHp: snap.maxHp })));
      var hpCan = document.createElement('canvas');
      hpCan.width = 110;
      hpCan.height = 10;
      drawAmigaMeterCanvas(
        hpCan, hpRatio,
        hpRatio <= 0.25 ? '#FF7755' : '#77EE55',
        hpRatio <= 0.25 ? '#CC2222' : '#22AA22',
        hpRatio <= 0.25 ? '#660000' : '#0E550E'
      );
      hpRow.appendChild(hpCan);
      bars.appendChild(hpRow);

      var scRow = makeEl('div', 'mini-score-bar-row');
      scRow.appendChild(makeEl('span', '', T('ui.miniScore.scoreRow', { score: snap.totalScore })));
      var scCan = document.createElement('canvas');
      scCan.width = 110;
      scCan.height = 10;
      drawAmigaMeterCanvas(scCan, scRatio, '#77CCFF', '#2277CC', '#0E3366');
      scRow.appendChild(scCan);
      bars.appendChild(scRow);
      card.appendChild(bars);

      var tags = makeEl('div', 'mini-score-tags');
      var list = [
        { k: 'fan', lbl: T('ui.miniScore.tags.fan') },
        { k: 'duvet', lbl: T('ui.miniScore.tags.duvet') },
        { k: 'powerade', lbl: T('ui.miniScore.tags.powerade') },
        { k: 'beans', lbl: T('ui.miniScore.tags.beans') },
        { k: 'milkshake', lbl: T('ui.miniScore.tags.milkshake') }
      ];
      for (var i = 0; i < list.length; i++) {
        var got = !!(snap.itemsFound && snap.itemsFound[list[i].k]);
        var tCls = 'mini-score-tag' + (list[i].k === 'milkshake' ? ' is-mars' : '') + (got ? ' is-got' : '');
        tags.appendChild(makeEl('div', tCls, (got ? '+' : '.') + list[i].lbl));
      }
      card.appendChild(tags);
      return card;
    }

    function renderResultsPane(rep, headlineEntry) {
      if (!elResultsPane || !rep) return;
      flushTypewriter();
      elResultsPane.innerHTML = '';

      if (headlineEntry && headlineEntry.text) {
        var storyText = String(headlineEntry.text)
          .replace(/\n*(Type UNDO.*|Select EXIT.*|Already cured.*)$/i, '')
          .trim();
        if (storyText) {
          elResultsPane.appendChild(
            makeEl('div', 'results-story' + (rep.dead ? ' is-death' : ''), storyText)
          );
        }
      }

      var card = makeEl('div', 'results-card');
      card.setAttribute('data-report-text', rep.text || '');

      var hdr = makeEl('div', 'results-header');
      var holes = makeEl('span', 'results-holes');
      for (var h = 0; h < 3; h++) holes.appendChild(makeEl('span', 'results-hole'));
      hdr.appendChild(holes);
      hdr.appendChild(makeEl('span', 'results-title' + (rep.dead ? ' is-dead' : ''), rep.dead ? T('ui.report.titleDead') : T('ui.report.titleWin')));
      hdr.appendChild(makeEl('span', 'results-brand', rep.dead ? T('ui.report.brandDead') : T('ui.report.brandWin')));
      card.appendChild(hdr);

      var hero = makeEl('div', 'results-hero');
      var left = makeEl('div', 'results-hero-left');

      if (rep.dead) {
        var dRow = makeEl('div', 'results-dead-row');
        var ripImg = document.createElement('img');
        ripImg.className = 'results-rip-img';
        ripImg.width = 76;
        ripImg.height = 76;
        ripImg.alt = T('ui.report.deadAlt');
        ripImg.src = resolveImageSrc(HANGOVER.CONFIG.ripSeanImage || 'assets/img/rip_sean_pig.png');
        dRow.appendChild(ripImg);

        var dInfo = makeEl('div', 'results-dead-info');
        dInfo.appendChild(makeEl('div', 'results-dead-banner', T('ui.report.deadBanner')));
        dInfo.appendChild(makeEl('div', 'results-epitaph', rep.deathEpitaph || T('ui.report.defaultEpitaph')));
        dRow.appendChild(dInfo);
        left.appendChild(dRow);
      } else {
        left.appendChild(makeEl('div', 'results-kit-title', T('ui.report.kitTitle')));
        var kitTray = makeEl('div', 'results-kit-sprites');
        var kitSlots = [
          { k: 'fan', lbl: T('ui.report.kit.fan'), img: 'assets/img/overlays/sean_fan.png', opt: false },
          { k: 'duvet', lbl: T('ui.report.kit.duvet'), img: 'assets/img/overlays/sean_duvet.png', opt: false },
          { k: 'powerade', lbl: T('ui.report.kit.powerade'), img: 'assets/img/overlays/item_powerade_pack.png', opt: false },
          { k: 'beans', lbl: T('ui.report.kit.beans'), img: 'assets/img/overlays/item_beans_plate.png', opt: false },
          { k: 'milkshake', lbl: T('ui.report.kit.milkshake'), img: 'assets/img/overlays/item_milkshake.png', opt: true }
        ];
        for (var ki = 0; ki < kitSlots.length; ki++) {
          var ks = kitSlots[ki];
          var owned = !!(rep.itemsFound && rep.itemsFound[ks.k]);
          var slotCls = 'results-kit-slot' + (ks.opt ? ' is-mars' : '') + (owned ? ' is-got' : '');
          var slotEl = makeEl('div', slotCls);
          var spImg = document.createElement('img');
          spImg.className = 'results-kit-sprite-img';
          spImg.width = 32;
          spImg.height = 24;
          spImg.alt = ks.lbl;
          spImg.src = resolveImageSrc(ks.img);
          slotEl.appendChild(spImg);
          slotEl.appendChild(makeEl('div', 'results-kit-lbl', ks.lbl));
          slotEl.appendChild(
            makeEl(
              'div',
              'results-kit-tag',
              ks.opt ? (owned ? T('ui.report.tagBonus') : T('ui.report.tagOpt')) : (owned ? T('ui.report.tagOk') : T('ui.report.tagNo'))
            )
          );
          kitTray.appendChild(slotEl);
        }
        left.appendChild(kitTray);
      }
      hero.appendChild(left);

      var gradeCls = 'results-grade-box';
      if (rep.grade === 'A+' || rep.grade === 'A') gradeCls += ' is-gold';
      else if (rep.grade === 'C') gradeCls += ' is-blue';
      else if (rep.grade === 'D' || rep.grade === 'F') gradeCls += ' is-red';
      var gBox = makeEl('div', gradeCls);
      gBox.appendChild(makeEl('div', 'results-grade-hdr', T('ui.report.overallGrade')));
      var gBody = makeEl('div', 'results-grade-body');
      var badgeImg = document.createElement('img');
      badgeImg.className = 'results-grade-badge';
      badgeImg.width = 40;
      badgeImg.height = 40;
      var usePigBadge = !!(rep.dead || rep.grade === 'F');
      badgeImg.alt = usePigBadge ? T('ui.report.pigStampAlt') : T('ui.report.trophyAlt');
      badgeImg.src = resolveImageSrc(
        usePigBadge ? 'assets/img/overlays/score_pig_stamp.png' : 'assets/img/overlays/score_trophy.png'
      );
      gBody.appendChild(badgeImg);
      gBody.appendChild(makeEl('div', 'results-grade-letter', rep.grade || 'C'));
      gBox.appendChild(gBody);
      gBox.appendChild(makeEl('div', 'results-grade-pts', T('ui.report.ptsSuffix', { pts: rep.totalScore })));
      hero.appendChild(gBox);
      card.appendChild(hero);

      var gaugesBox = makeEl('div', 'results-gauges');
      var gSpecs = [
        { lbl: T('ui.report.grid.completion'), val: rep.completionPct + '%', r: rep.completionPct / 100, c: ['#FFE066', '#D69E24', '#7A540E'] },
        { lbl: T('ui.report.grid.gameScore'), val: rep.totalScore + '/' + (rep.maxScore || 100), r: rep.totalScore / (rep.maxScore || 100), c: ['#77CCFF', '#2277CC', '#0E3366'] },
        { lbl: T('ui.report.grid.endHealth'), val: rep.hp + '/' + rep.maxHp + ' ' + T('ui.topBar.hpLabel'), r: rep.hp / (rep.maxHp || 100), c: ['#77EE55', '#22AA22', '#0E550E'] }
      ];
      for (var gi = 0; gi < gSpecs.length; gi++) {
        var gr = makeEl('div', 'results-gauge-row');
        gr.appendChild(makeEl('span', 'results-gauge-lbl', gSpecs[gi].lbl));
        var gCan = document.createElement('canvas');
        gCan.className = 'results-gauge-bar';
        gCan.width = 180;
        gCan.height = 12;
        drawAmigaMeterCanvas(gCan, gSpecs[gi].r, gSpecs[gi].c[0], gSpecs[gi].c[1], gSpecs[gi].c[2]);
        gr.appendChild(gCan);
        gr.appendChild(makeEl('span', 'results-gauge-val', gSpecs[gi].val));
        gaugesBox.appendChild(gr);
      }
      card.appendChild(gaugesBox);

      var statsGrid = makeEl('div', 'results-stats-grid');
      var cells = [
        { icon: 'clock', k: T('ui.report.grid.realTime'), v: rep.elapsedText },
        { icon: 'clock', k: T('ui.report.grid.clockMoves'), v: rep.clock + ' (' + rep.moves + 'm)' },
        { icon: 'hurt', k: T('ui.report.grid.dmgTaken'), v: rep.totalDamageTaken + ' HP (' + rep.damageEvents + 'x)' },
        { icon: 'heal', k: T('ui.report.grid.hpHealed'), v: '+' + rep.totalHealed + ' HP' },
        { icon: 'hp', k: T('ui.report.grid.lowestHp'), v: rep.lowestHp + ' HP' },
        { icon: 'death', k: T('ui.report.grid.pigDeaths'), v: String(rep.deaths) },
        { icon: 'room', k: T('ui.report.grid.roomsSeen'), v: rep.roomsVisited + '/' + rep.totalRooms },
        { icon: 'cast', k: T('ui.report.grid.castSms'), v: rep.castSpoken + '/' + rep.totalCast + ' (' + rep.hintsUsed + 'h)' }
      ];
      for (var ci = 0; ci < cells.length; ci++) {
        var cell = makeEl('div', 'results-stat-cell' + (Math.floor(ci / 2) % 2 === 1 ? ' is-alt' : ''));
        var icCan = document.createElement('canvas');
        icCan.className = 'results-pix-icon';
        icCan.width = 16;
        icCan.height = 16;
        drawPixIconCanvas(icCan, cells[ci].icon, '#181818');
        cell.appendChild(icCan);
        cell.appendChild(makeEl('span', 'results-stat-lbl', cells[ci].k));
        cell.appendChild(makeEl('span', 'results-stat-val', cells[ci].v));
        statsGrid.appendChild(cell);
      }
      card.appendChild(statsGrid);

      card.appendChild(
        makeEl('div', 'results-footer' + (rep.dead ? ' is-dead' : ''), String(rep.verdict || '').toUpperCase())
      );

      elResultsPane.appendChild(card);
      elResultsPane.scrollTop = 0;
    }

    function clearTransientChatPanels() {
      var toRemove = elOutput.querySelectorAll('.transient-chat-panel');
      for (var i = 0; i < toRemove.length; i++) {
        if (toRemove[i].parentNode === elOutput) {
          elOutput.removeChild(toRemove[i]);
        }
      }
      pruneTypewriter();
      if (!elOutput.querySelector('.npc-dialog-panel')) {
        clearHeadTimers();
      }
    }

    function hasTransientChatPanel() {
      return !!(elOutput && elOutput.querySelector('.transient-chat-panel'));
    }

    function dismissTransientChatPanels() {
      if (!hasTransientChatPanel()) return;
      clearTransientChatPanels();
      if (HANGOVER.AUDIO) HANGOVER.AUDIO.playSfx('menu');
      if (
        state.phase === 'playing' &&
        !activeAction &&
        !activeCutscene &&
        !pendingActionLeadIn &&
        !activeActionWipe &&
        !slotModalMode &&
        !state.dead &&
        !state.won &&
        window.matchMedia &&
        window.matchMedia('(pointer: fine)').matches &&
        elInput
      ) {
        elInput.focus();
      }
    }

    function clearNpcChatPanels() {
      clearHeadTimers();
      var toRemove = elOutput.querySelectorAll('.npc-dialog-panel, [data-dialog-cmd="1"]');
      for (var i = 0; i < toRemove.length; i++) {
        if (toRemove[i].parentNode === elOutput) {
          elOutput.removeChild(toRemove[i]);
        }
      }
      pruneTypewriter();
    }

    function clearTranscript() {
      cancelTypewriter();
      clearHeadTimers();
      var children = Array.prototype.slice.call(elOutput.children);
      for (var i = 0; i < children.length; i++) {
        if (children[i] !== elPromptForm) {
          elOutput.removeChild(children[i]);
        }
      }
    }

    function renderHpGraphic(hp, maxHp) {
      if (!elHpCanvas || !elHpCanvas.getContext) return;
      var ctx = elHpCanvas.getContext('2d');
      if (!ctx) return;

      var max = maxHp || 100;
      var safe = Math.max(0, Math.min(max, hp || 0));
      var pct = safe / max;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 100, 14);

      // 11x10 pixel-art heart icon at (x=1..11, y=2..11)
      var heartRows = [
        '..XXX.XXX..',
        '.XXXXXXXXX.',
        'XXXXXXXXXXX',
        'XXXXXXXXXXX',
        'XXXXXXXXXXX',
        '.XXXXXXXXX.',
        '..XXXXXXX..',
        '...XXXXX...',
        '....XXX....',
        '.....X.....'
      ];
      if (safe <= 0) {
        for (var hr = 0; hr < heartRows.length; hr++) {
          var rowStr = heartRows[hr];
          for (var hc = 0; hc < rowStr.length; hc++) {
            if (rowStr[hc] !== 'X') continue;
            var isEdge = hr === 0 || hr === 9 || hc === 0 || hc === 10 ||
              heartRows[hr - 1][hc] !== 'X' || heartRows[hr + 1][hc] !== 'X' ||
              rowStr[hc - 1] !== 'X' || rowStr[hc + 1] !== 'X';
            ctx.fillStyle = isEdge ? '#666666' : '#111111';
            ctx.fillRect(1 + hc, 2 + hr, 1, 1);
          }
        }
      } else {
        ctx.fillStyle = safe <= 25 ? '#FF3322' : '#DD2222';
        for (var hr2 = 0; hr2 < heartRows.length; hr2++) {
          var row2 = heartRows[hr2];
          for (var hc2 = 0; hc2 < row2.length; hc2++) {
            if (row2[hc2] === 'X') {
              ctx.fillRect(1 + hc2, 2 + hr2, 1, 1);
            }
          }
        }
        // Bottom-right bevel shade along right/lower diagonal
        ctx.fillStyle = '#881111';
        for (var hr3 = 3; hr3 < heartRows.length; hr3++) {
          var row3 = heartRows[hr3];
          for (var hc3 = 5; hc3 < row3.length; hc3++) {
            if (row3[hc3] !== 'X') continue;
            var rightEmpty = hc3 === 10 || row3[hc3 + 1] !== 'X';
            var downEmpty = hr3 === 9 || heartRows[hr3 + 1][hc3] !== 'X';
            if (rightEmpty || downEmpty) {
              ctx.fillRect(1 + hc3, 2 + hr3, 1, 1);
            }
          }
        }
        // Retro specular pixel highlight
        ctx.fillStyle = safe <= 25 ? '#FFBBAA' : '#FF8877';
        ctx.fillRect(3, 4, 1, 1);
        ctx.fillRect(4, 3, 1, 1);
      }

      // 1988 Amiga metallic 1px beveled trough (x=15..98, y=1..12)
      ctx.fillStyle = '#CCCCCC';
      ctx.fillRect(15, 1, 83, 1); // top edge
      ctx.fillRect(15, 1, 1, 11); // left edge
      ctx.fillStyle = '#555555';
      ctx.fillRect(16, 12, 83, 1); // bottom edge
      ctx.fillRect(98, 2, 1, 11);  // right edge
      ctx.fillStyle = '#888888';
      ctx.fillRect(98, 1, 1, 1);
      ctx.fillRect(15, 12, 1, 1);

      // Inner 1px black channel
      ctx.fillStyle = '#000000';
      ctx.fillRect(16, 2, 82, 10);

      // Empty trough interior (x=17..96, y=3..10 -> 80x8) with 1x1 Amiga checkerboard
      for (var ey = 3; ey <= 10; ey++) {
        for (var ex = 17; ex <= 96; ex++) {
          ctx.fillStyle = ((ex + ey) & 1) === 0 ? '#111111' : '#262626';
          ctx.fillRect(ex, ey, 1, 1);
        }
      }

      // Stepped 12-bit Amiga bar fill
      var fillW = safe > 0 ? Math.max(1, Math.round(pct * 80)) : 0;
      var topCol = '#77EE55';
      var midCol = '#22BB22';
      var botCol = '#116611';
      var divCol = '#004400';
      if (pct <= 0.25) {
        topCol = '#FF7755';
        midCol = '#DD2222';
        botCol = '#770000';
        divCol = '#440000';
      } else if (pct <= 0.5) {
        topCol = '#FFEE55';
        midCol = '#DD9911';
        botCol = '#884400';
        divCol = '#552200';
      }

      if (fillW > 0) {
        ctx.fillStyle = topCol;
        ctx.fillRect(17, 3, fillW, 2);
        ctx.fillStyle = midCol;
        ctx.fillRect(17, 5, fillW, 4);
        ctx.fillStyle = botCol;
        ctx.fillRect(17, 9, fillW, 2);
      }

      // 9 crisp vertical 10-percent segment divider grooves
      for (var s = 1; s <= 9; s++) {
        var gx = 17 + s * 8;
        ctx.fillStyle = gx < 17 + fillW ? divCol : '#000000';
        ctx.fillRect(gx, 3, 1, 8);
      }
    }

    function returnToTitleScreen() {
      stopPendingActionTransition();
      closeSlotModal();
      stopCutscene();
      stopEndingAnimation();
      stopActionScene();
      clearTranscript();
      lastReport = null;
      lastEndingHeadline = null;
      if (elGameUi) elGameUi.classList.remove('is-ended');
      if (elResultsPane) {
        elResultsPane.innerHTML = '';
        elResultsPane.hidden = true;
      }
      if (elOutput) elOutput.hidden = false;
      state = createInitialState();
      undoStack = [];
      lastImagePath = null;
      closeMenus();
      showTitleScreen();
    }

    function updateStatusAndPicture() {
      if (activeCutscene || activeActionWipe) return;
      if (elGameUi) {
        elGameUi.classList.toggle('is-ended', !!(state.dead || state.won));
      }
      var room = getRoom(state);
      elLoc.textContent = state.dead ? T('ui.topBar.ripLoc') : state.won ? T('rooms.seans_room.shortName') : room.shortName;
      var safeHp = Math.max(0, Math.min(state.maxHp || 100, state.hp || 0));
      if (elHpNum) elHpNum.textContent = String(safeHp);
      elHp.setAttribute('aria-valuenow', String(safeHp));
      elHp.setAttribute('aria-valuemax', String(state.maxHp || 100));
      renderHpGraphic(safeHp, state.maxHp || 100);
      elHp.classList.toggle('is-critical', safeHp <= 25);
      if (elMoney) elMoney.textContent = T('ui.topBar.cash', { money: state.money || 0 });
      elClock.textContent = state.dead ? T('ui.topBar.ripClock') : formatClock(state.moves);

      hoveredMapRoomId = null;
      if (elMinimapCanvas) elMinimapCanvas.classList.remove('is-clickable');
      elMinimapBox.hidden = false;
      renderMinimap();
      renderExitsBar();

      // Sync room picture for dynamic state changes (bald Marc, stripped duvet, etc.)
      if (!state.dead && !state.won) {
        var resolvedImg = getRoomImage(state);
        if (resolvedImg) state.activeImage = resolvedImg;
      }

      elMediaRow.classList.remove('is-empty');

      if (activeAction) {
        elPicPane.classList.remove('is-collapsed');
        elPicPane.classList.remove('is-blind-up');
        if (elResultsPane) elResultsPane.hidden = true;
        if (elOutput) elOutput.hidden = false;
        syncActionDom();
        return;
      }

      if (state.dead || state.won) {
        if (elOutput) elOutput.hidden = true;
        if (elResultsPane) {
          elResultsPane.hidden = false;
          if (!elResultsPane.querySelector('.results-card')) {
            renderResultsPane(lastReport || computeFinalReport(state), lastEndingHeadline);
          }
        }
      } else {
        if (elResultsPane) elResultsPane.hidden = true;
        if (elOutput) elOutput.hidden = false;
      }

      var hasPic = !!state.activeImage;
      if (!hasPic) {
        stopEndingAnimation();
        elPicPane.classList.add('is-collapsed');
        elPicPane.classList.remove('is-blind-up');
        lastImagePath = null;
      } else {
        lastImagePath = state.activeImage;
        elPicPane.classList.remove('is-collapsed');
        elPicPane.classList.remove('is-blind-up');
        if (state.won) {
          startEndingAnimation();
        } else {
          stopEndingAnimation();
          if (elSceneCanvas) elSceneCanvas.hidden = false;
          renderSceneCanvas();
        }
      }
      scheduleScrollSync();
    }

    function readSaveSlots() {
      var slots = [null, null, null];
      try {
        var raw = localStorage.getItem(SAVE_SLOTS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            for (var i = 0; i < 3; i++) {
              slots[i] = parsed[i] && parsed[i].state ? parsed[i] : null;
            }
          }
          return slots;
        }
        // One-time migration from legacy v4 single-slot save
        var legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
        if (legacyRaw) {
          var legacyState = JSON.parse(legacyRaw);
          if (legacyState && legacyState.location) {
            var legReport = computeFinalReport(legacyState);
            var legRoom = HANGOVER.ROOMS[legacyState.location];
            slots[0] = {
              slotVersion: 1,
              savedAt: Date.now(),
              roomId: legacyState.location,
              roomName: (legRoom && legRoom.shortName) || legacyState.location,
              clock: formatClock(legacyState.moves || 0),
              hp: Math.max(0, Math.min(legacyState.maxHp || 100, legacyState.hp || 0)),
              maxHp: legacyState.maxHp || 100,
              completionPct: legReport.completionPct || 0,
              elapsedText: legReport.elapsedText || '0s',
              thumbImageKey: legacyState.activeImage || (legRoom && legRoom.image) || HANGOVER.CONFIG.titleImage,
              thumbDataUrl: null,
              state: legacyState
            };
            try {
              localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
              localStorage.removeItem(LEGACY_SAVE_KEY);
            } catch (migErr) {}
          }
        }
      } catch (e) {}
      return slots;
    }

    function writeSaveSlots(slots) {
      var payload = JSON.stringify(slots);
      try {
        localStorage.setItem(SAVE_SLOTS_KEY, payload);
        return true;
      } catch (e) {
        // Fallback if browser localStorage quota is tight: drop embedded JPEG thumbnails, keep thumbImageKey
        try {
          var slim = slots.map(function (s) {
            if (!s) return null;
            var copy = cloneState(s);
            copy.thumbDataUrl = null;
            return copy;
          });
          localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slim));
          return true;
        } catch (e2) {
          return false;
        }
      }
    }

    function hasAnySaveSlot() {
      var slots = readSaveSlots();
      for (var i = 0; i < slots.length; i++) {
        if (slots[i] && slots[i].state) return true;
      }
      return false;
    }

    function formatSavedTimestamp(ms) {
      if (!ms) return T('ui.slotModal.justNow');
      var d = new Date(ms);
      if (isNaN(d.getTime())) return T('ui.slotModal.savedFallback');
      var months = TS('ui.slotModal.months') || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      var hh = d.getHours();
      var mm = d.getMinutes();
      return d.getDate() + ' ' + months[d.getMonth()] + ' ' + (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    }

    function captureSceneThumbDataUrl() {
      if (!elSceneCanvas || !elSceneCanvas.width || !elSceneCanvas.height) return null;
      try {
        renderSceneCanvas();
        var off = document.createElement('canvas');
        off.width = 160;
        off.height = 90;
        var octx = off.getContext('2d');
        if (!octx) return null;
        octx.imageSmoothingEnabled = false;
        octx.fillStyle = '#000000';
        octx.fillRect(0, 0, 160, 90);
        octx.drawImage(elSceneCanvas, 0, 0, 160, 90);
        return off.toDataURL('image/jpeg', 0.78);
      } catch (e) {
        return null;
      }
    }

    function closeSlotModal() {
      slotModalMode = null;
      if (elSlotModal) elSlotModal.hidden = true;
      if (elSlotModalGrid) elSlotModalGrid.innerHTML = '';
      if (
        state.phase === 'playing' &&
        window.matchMedia &&
        window.matchMedia('(pointer: fine)').matches &&
        elInput &&
        !elInput.disabled &&
        !activeAction &&
        !activeCutscene &&
        !pendingActionLeadIn &&
        !activeActionWipe &&
        !state.dead &&
        !state.won
      ) {
        elInput.focus();
      }
    }

    function saveToSlot(slotIdx) {
      if (slotIdx < 0 || slotIdx > 2) return;
      var slots = readSaveSlots();
      var room = getRoom(state);
      var report = computeFinalReport(state);
      var saveState = cloneState(state);
      saveState.phase = 'playing';
      saveState.pendingActionScene = null;
      saveState.pictureOpen = true;

      slots[slotIdx] = {
        slotVersion: 1,
        savedAt: Date.now(),
        roomId: state.location,
        roomName: (room && room.shortName) || state.location,
        clock: formatClock(state.moves || 0),
        hp: Math.max(0, Math.min(state.maxHp || 100, state.hp || 0)),
        maxHp: state.maxHp || 100,
        completionPct: report.completionPct || 0,
        elapsedText: report.elapsedText || '0s',
        thumbImageKey: state.activeImage || (room && room.image) || HANGOVER.CONFIG.titleImage,
        thumbDataUrl: captureSceneThumbDataUrl(),
        state: saveState
      };

      var ok = writeSaveSlots(slots);
      closeSlotModal();
      updateTitleButtons();
      if (ok) {
        appendEntry({ type: 'sys', text: T('commands.sys.savedToSlot', { slot: slotIdx + 1, room: (room && room.shortName) || state.location, hp: slots[slotIdx].hp, pct: slots[slotIdx].completionPct }) });
        playAudioList(['menu']);
      } else {
        appendEntry({ type: 'sys', text: T('commands.sys.saveFailed') });
        playAudioList(['error']);
      }
    }

    function loadFromSlot(slotIdx) {
      var slots = readSaveSlots();
      var slot = slots[slotIdx];
      if (!slot || !slot.state) return;
      try {
        var wasPlaying = state.phase === 'playing';
        var prevSnapshot = cloneState(state);
        stopPendingActionTransition();
        closeSlotModal();
        stopCutscene();
        stopEndingAnimation();
        stopActionScene();
        clearTranscript();
        lastReport = null;
        lastEndingHeadline = null;
        if (elGameUi) elGameUi.classList.remove('is-ended');
        if (elResultsPane) {
          elResultsPane.innerHTML = '';
          elResultsPane.hidden = true;
        }
        if (elOutput) elOutput.hidden = false;

        state = cloneState(slot.state);
        state.phase = 'playing';
        state.pendingActionScene = null;
        state.pictureOpen = true;
        undoStack = wasPlaying ? [prevSnapshot] : [];
        lastImagePath = null;
        closeMenus();
        if (elTitleScreen) elTitleScreen.hidden = true;
        if (elGameUi) elGameUi.hidden = false;
        syncFullscreenUi();
        clearTransientChatPanels();
        if (!state.activeDialog) clearNpcChatPanels();

        appendEntry({ type: 'sys', text: T('commands.sys.loadedSlot', { slot: slotIdx + 1, room: slot.roomName || 'HQ' }) });
        var rLook = buildLookOutputs(state);
        for (var j = 0; j < rLook.length; j++) appendEntry(rLook[j]);
        updateStatusAndPicture();
        syncAudioMood();
        playAudioList(['menu']);
        if (window.matchMedia && window.matchMedia('(pointer: fine)').matches && elInput) {
          elInput.focus();
        }
      } catch (err2) {
        appendEntry({ type: 'sys', text: T('commands.sys.loadFailed') });
      }
    }

    function openSlotModal(mode) {
      if (!elSlotModal || !elSlotModalGrid) return;
      closeMenus();
      slotModalMode = mode === 'save' ? 'save' : 'load';
      if (elSlotModalTitle) {
        elSlotModalTitle.textContent = slotModalMode === 'save' ? T('ui.slotModal.saveTitle') : T('ui.slotModal.loadTitle');
      }
      if (elSlotModalFoot) {
        elSlotModalFoot.textContent = slotModalMode === 'save' ? T('ui.slotModal.saveFoot') : T('ui.slotModal.loadFoot');
      }

      var slots = readSaveSlots();
      elSlotModalGrid.innerHTML = '';
      var firstFocus = null;

      for (var i = 0; i < 3; i++) {
        (function (idx, slot) {
          var card = document.createElement('div');
          card.className = 'slot-card' + (slot ? ' is-filled' : '');
          card.setAttribute('data-slot', String(idx + 1));

          var hdr = document.createElement('div');
          hdr.className = 'slot-hdr-row';
          var lbl = document.createElement('span');
          lbl.textContent = T('ui.slotModal.slotLabel', { n: idx + 1 });
          var tag = document.createElement('span');
          tag.textContent = slot ? (slot.clock || '') : T('ui.slotModal.emptyTag');
          hdr.appendChild(lbl);
          hdr.appendChild(tag);
          card.appendChild(hdr);

          var thumbWrap = document.createElement('div');
          thumbWrap.className = 'slot-thumb-wrap';
          if (slot && (slot.thumbDataUrl || slot.thumbImageKey)) {
            var img = document.createElement('img');
            img.className = 'slot-thumb';
            img.alt = T('ui.slotModal.altScreen', { n: idx + 1 });
            var primarySrc = slot.thumbDataUrl || resolveImageSrc(slot.thumbImageKey);
            img.src = primarySrc;
            if (slot.thumbDataUrl && slot.thumbImageKey) {
              img.onerror = function () {
                img.onerror = null;
                img.src = resolveImageSrc(slot.thumbImageKey);
              };
            }
            thumbWrap.appendChild(img);
          } else {
            var emptyLbl = document.createElement('span');
            emptyLbl.className = 'slot-empty-lbl';
            emptyLbl.textContent = T('ui.slotModal.emptyThumb');
            thumbWrap.appendChild(emptyLbl);
          }
          card.appendChild(thumbWrap);

          var meta = document.createElement('div');
          meta.className = 'slot-meta';
          if (slot) {
            var roomEl = document.createElement('div');
            roomEl.className = 'slot-room';
            roomEl.textContent = slot.roomName || 'HQ';
            var hpPctEl = document.createElement('div');
            hpPctEl.textContent = T('ui.slotModal.hpPct', { hp: slot.hp, maxHp: slot.maxHp || 100, pct: slot.completionPct });
            var timeEl = document.createElement('div');
            timeEl.textContent = T('ui.slotModal.clockLine', { clock: slot.clock || '11:42AM' });
            var savedEl = document.createElement('div');
            savedEl.textContent = T('ui.slotModal.savedLine', { date: formatSavedTimestamp(slot.savedAt) });
            meta.appendChild(roomEl);
            meta.appendChild(hpPctEl);
            meta.appendChild(timeEl);
            meta.appendChild(savedEl);
          } else {
            var eRoom = document.createElement('div');
            eRoom.className = 'slot-room';
            eRoom.textContent = T('ui.slotModal.noSaveData');
            var eSub = document.createElement('div');
            eSub.textContent = slotModalMode === 'save' ? T('ui.slotModal.clickToSave') : T('ui.slotModal.saveInGameHint');
            meta.appendChild(eRoom);
            meta.appendChild(eSub);
          }
          card.appendChild(meta);

          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'slot-act-btn';
          btn.setAttribute('data-slot', String(idx + 1));
          if (slotModalMode === 'save') {
            btn.textContent = slot ? T('ui.slotModal.overwriteBtn', { n: idx + 1 }) : T('ui.slotModal.saveBtn', { n: idx + 1 });
            btn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              saveToSlot(idx);
            });
          } else {
            btn.textContent = slot ? T('ui.slotModal.loadBtn', { n: idx + 1 }) : T('ui.slotModal.emptyThumb');
            btn.disabled = !slot;
            btn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              if (!slot) return;
              loadFromSlot(idx);
            });
          }
          card.appendChild(btn);
          if (!firstFocus && !btn.disabled) firstFocus = btn;
          elSlotModalGrid.appendChild(card);
        })(i, slots[i]);
      }

      elSlotModal.hidden = false;
      if (firstFocus) {
        firstFocus.focus();
      } else if (elSlotModalClose) {
        elSlotModalClose.focus();
      }
    }

    function updateTitleButtons() {
      elBtnContinue.hidden = !hasAnySaveSlot();
      var soundOn = HANGOVER.AUDIO ? (HANGOVER.AUDIO.isMusicEnabled() || HANGOVER.AUDIO.isSfxEnabled()) : true;
      elBtnTitleSound.textContent = soundOn ? T('ui.titleScreen.soundOn') : T('ui.titleScreen.soundOff');
      syncFullscreenUi();
    }

    function stopIntroReveal() {
      for (var i = 0; i < introRevealTimers.length; i++) {
        clearTimeout(introRevealTimers[i]);
      }
      introRevealTimers = [];
      introRevealActive = false;
      if (elGameUi) {
        elGameUi.classList.remove(
          'is-intro-reveal',
          'reveal-pic',
          'reveal-map',
          'reveal-hud',
          'reveal-menus',
          'reveal-text',
          'reveal-prompt'
        );
      }
      if (elPromptForm) elPromptForm.classList.remove('is-cursor-flash');
      if (elInput && !activeAction && !pendingActionLeadIn && !activeActionWipe) {
        elInput.disabled = false;
      }
    }

    function runAmigaIntroReveal(onReady) {
      stopIntroReveal();
      introRevealActive = true;
      if (elInput) elInput.disabled = true;
      if (elGameUi) elGameUi.classList.add('is-intro-reveal');

      updateStatusAndPicture();
      syncAudioMood();

      // 1. Scene image wipes in (0ms)
      introRevealTimers.push(setTimeout(function () {
        if (!introRevealActive || !elGameUi) return;
        elGameUi.classList.add('reveal-pic');
        playAudioList(['picture']);
      }, 60));

      // 2. Minimap opens in (520ms)
      introRevealTimers.push(setTimeout(function () {
        if (!introRevealActive || !elGameUi) return;
        elGameUi.classList.add('reveal-map');
        playAudioList(['menu']);
      }, 540));

      // 3. Top HUD slides down (940ms)
      introRevealTimers.push(setTimeout(function () {
        if (!introRevealActive || !elGameUi) return;
        elGameUi.classList.add('reveal-hud');
        playAudioList(['menu']);
      }, 960));

      // 4. Filofax tabs & Exits bar appear (1360ms)
      introRevealTimers.push(setTimeout(function () {
        if (!introRevealActive || !elGameUi) return;
        elGameUi.classList.add('reveal-menus');
        playAudioList(['menu']);
      }, 1380));

      // 5. Opening transcript types out, then cursor flashes and unlocks GUI (1780ms)
      introRevealTimers.push(setTimeout(function () {
        if (!introRevealActive || !elGameUi) return;
        elGameUi.classList.add('reveal-text');
        appendEntry({ type: 'banner', text: HANGOVER.CONFIG.introBanner });
        appendEntry({ type: 'text', text: HANGOVER.CONFIG.introText });
        var startLooks = buildLookOutputs(state);
        for (var i = 0; i < startLooks.length; i++) appendEntry(startLooks[i]);
        elOutput.scrollTop = elOutput.scrollHeight;

        function unlockAfterIntroTyping() {
          if (!introRevealActive) return;
          if (typeQueue.length > 0 || window.HANGOVER_IS_TYPING) {
            introRevealTimers.push(setTimeout(unlockAfterIntroTyping, 60));
            return;
          }
          if (elGameUi) elGameUi.classList.add('reveal-prompt');
          if (elPromptForm) elPromptForm.classList.add('is-cursor-flash');
          playAudioList(['menu']);
          introRevealTimers.push(setTimeout(function () {
            stopIntroReveal();
            renderExitsBar();
            if (typeof onReady === 'function') onReady();
          }, 420));
        }
        unlockAfterIntroTyping();
      }, 1780));
    }

    function showTitleScreen() {
      stopIntroReveal();
      stopPendingActionTransition();
      closeSlotModal();
      cancelTypewriter();
      stopCutscene();
      stopEndingAnimation();
      stopActionScene();
      state.phase = 'title';
      if (elGameUi) elGameUi.classList.remove('is-ended');
      elGameUi.hidden = true;
      elTitleScreen.hidden = false;
      updateTitleButtons();
      syncAudioMood();
    }

    function startFreshGame(clearLog) {
      stopIntroReveal();
      stopPendingActionTransition();
      closeSlotModal();
      stopCutscene();
      stopEndingAnimation();
      stopActionScene();
      if (clearLog) clearTranscript();
      lastReport = null;
      lastEndingHeadline = null;
      if (elGameUi) elGameUi.classList.remove('is-ended');
      if (elResultsPane) {
        elResultsPane.innerHTML = '';
        elResultsPane.hidden = true;
      }
      if (elOutput) elOutput.hidden = false;
      state = createInitialState();
      state.phase = 'playing';
      undoStack = [];
      lastImagePath = null;
      closeMenus();
      elTitleScreen.hidden = true;
      elGameUi.hidden = false;
      syncFullscreenUi();

      startCutscene('intro', function () {
        runAmigaIntroReveal(function () {
          if (window.matchMedia && window.matchMedia('(pointer: fine)').matches && elInput) {
            elInput.focus();
          }
        });
      });
    }

    function runCommand(rawInput) {
      if (introRevealActive || activeAction || activeCutscene || pendingActionLeadIn || activeActionWipe || slotModalMode) return;
      var trimmed = String(rawInput || '').trim();
      if (!trimmed) return;

      if (HANGOVER.AUDIO) HANGOVER.AUDIO.unlock();
      flushTypewriter();
      closeMenus();

      var hadTransient = hasTransientChatPanel();
      var hadDialog = !!state.activeDialog;
      var parsed = HANGOVER.parseCommand(trimmed);

      if (
        hadTransient &&
        !hadDialog &&
        (
          (parsed.verb === 'dialog_choice' && parsed.index === 0) ||
          parsed.verb === 'dialog_leave' ||
          /^(close|close sms|dismiss|ok|okay|done|put phone away)$/i.test(trimmed)
        )
      ) {
        dismissTransientChatPanels();
        return;
      }

      clearTransientChatPanels();
      var isDialogCmd = hadDialog && (parsed.verb === 'dialog_choice' || parsed.verb === 'dialog_leave');

      if (!isDialogCmd) {
        disablePastDialogButtons();
        appendEntry({ type: 'cmd', text: trimmed, isDialogCmd: false });
      }
      cmdHistory.unshift(trimmed);
      if (cmdHistory.length > 50) cmdHistory.pop();
      historyIdx = -1;

      if (
        parsed.verb === 'restart' ||
        ((state.dead || state.won) && parsed.verb === 'go' && parsed.dir === 'out')
      ) {
        returnToTitleScreen();
        return;
      }

      if (parsed.verb === 'fullscreen') {
        toggleFullscreen();
        appendEntry({ type: 'sys', text: isFullscreenActive() ? T('commands.sys.fullscreenEnabled') : T('commands.sys.fullscreenDisabled') });
        return;
      }

      if (parsed.verb === 'text_speed') {
        var nextSpd = cycleTextSpeed();
        var spdWord = nextSpd.charAt(0).toUpperCase() + nextSpd.slice(1);
        appendEntry({ type: 'sys', text: T('commands.sys.textSpeedChanged', { speed: spdWord }) });
        return;
      }

      if (parsed.verb === 'minimap' || parsed.verb === 'picture') {
        state.pictureOpen = true;
        appendEntry({ type: 'sys', text: T('commands.sys.permanentPic') });
        updateStatusAndPicture();
        return;
      }

      if (parsed.verb === 'undo') {
        if (undoStack.length === 0) {
          appendEntry({ type: 'sys', text: T('commands.sys.nothingToUndo') });
          return;
        }
        stopPendingActionTransition();
        closeSlotModal();
        stopCutscene();
        stopEndingAnimation();
        stopActionScene();
        lastReport = null;
        lastEndingHeadline = null;
        if (elGameUi) elGameUi.classList.remove('is-ended');
        if (elResultsPane) {
          elResultsPane.innerHTML = '';
          elResultsPane.hidden = true;
        }
        if (elOutput) elOutput.hidden = false;
        var prevDeaths = state.deaths;
        state = undoStack.pop();
        state.phase = 'playing';
        state.pendingActionScene = null;
        state.pictureOpen = true;
        if (prevDeaths > state.deaths) state.deaths = prevDeaths;
        clearTransientChatPanels();
        if (!state.activeDialog) clearNpcChatPanels();
        appendEntry({ type: 'sys', text: T('commands.sys.rewoundTurn') });
        var lookOut = buildLookOutputs(state);
        for (var i = 0; i < lookOut.length; i++) appendEntry(lookOut[i]);
        updateStatusAndPicture();
        syncAudioMood();
        return;
      }

      if (parsed.verb === 'save') {
        if (state.dead || state.won) {
          appendEntry({ type: 'sys', text: T('commands.sys.cantSaveEnded') });
          playAudioList(['error']);
          return;
        }
        openSlotModal('save');
        return;
      }

      if (parsed.verb === 'restore') {
        if (!hasAnySaveSlot()) {
          appendEntry({ type: 'sys', text: T('commands.sys.noSavedGame') });
          return;
        }
        openSlotModal('load');
        return;
      }

      var wasWon = !!state.won;
      var snapshot = cloneState(state);
      var result = processTurn(state, trimmed);
      if (result.recordUndo) {
        undoStack.push(snapshot);
        if (undoStack.length > 30) undoStack.shift();
      }

      if (hadDialog && !state.activeDialog) {
        clearNpcChatPanels();
      }

      for (var k = 0; k < result.outputs.length; k++) {
        appendEntry(result.outputs[k]);
      }

      if (result.actionScene) {
        var mgControls = T('minigames.' + result.actionScene + '.controlsHint');
        if (mgControls) {
          appendEntry({ type: 'minigame', text: mgControls });
        }
        queueActionSceneWithLeadIn(result.actionScene);
      }

      if (!wasWon && state.won) {
        startCutscene('outro', function () {
          updateStatusAndPicture();
          syncAudioMood();
        });
        playAudioList(result.sfx);
        return;
      }

      var turnSfx = (result.sfx || []).slice();
      if (state.hp < snapshot.hp) {
        triggerHpFeedback('hurt');
        if (turnSfx.indexOf('hurt') === -1 && turnSfx.indexOf('oink_death') === -1) {
          turnSfx.push('hurt');
        }
      } else if (state.hp > snapshot.hp) {
        triggerHpFeedback('heal');
        if (turnSfx.indexOf('heal') === -1) {
          turnSfx.push('heal');
        }
      }

      updateStatusAndPicture();
      syncAudioMood();
      playAudioList(turnSfx);
    }

    // Title Screen Listeners
    elBtnStartNew.addEventListener('click', function () {
      if (HANGOVER.AUDIO) {
        HANGOVER.AUDIO.unlock();
        HANGOVER.AUDIO.playSfx('menu');
      }
      startFreshGame(true);
    });

    elBtnContinue.addEventListener('click', function () {
      if (HANGOVER.AUDIO) {
        HANGOVER.AUDIO.unlock();
        HANGOVER.AUDIO.playSfx('menu');
      }
      openSlotModal('load');
    });

    elBtnTitleSound.addEventListener('click', function () {
      if (HANGOVER.AUDIO) {
        HANGOVER.AUDIO.unlock();
        HANGOVER.AUDIO.toggleMute();
        HANGOVER.AUDIO.playSfx('menu');
      }
      updateTitleButtons();
      syncAudioMood();
    });

    if (elBtnTitleFullscreen) {
      elBtnTitleFullscreen.addEventListener('click', function () {
        if (HANGOVER.AUDIO) {
          HANGOVER.AUDIO.unlock();
          HANGOVER.AUDIO.playSfx('menu');
        }
        toggleFullscreen();
      });
    }

    ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach(function (evt) {
      document.addEventListener(evt, function () {
        if (!isNativeFullscreen()) browserFsPreferred = false;
        syncFullscreenUi();
      });
    });

    if (elCutsceneSkipBtn) {
      elCutsceneSkipBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (activeCutscene) {
          if (HANGOVER.AUDIO) {
            HANGOVER.AUDIO.unlock();
            HANGOVER.AUDIO.playSfx('menu');
          }
          finishCutscene();
        }
      });
    }

    if (elSlotModalClose) {
      elSlotModalClose.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (HANGOVER.AUDIO) {
          HANGOVER.AUDIO.unlock();
          HANGOVER.AUDIO.playSfx('menu');
        }
        closeSlotModal();
      });
    }

    if (elSlotModal) {
      elSlotModal.addEventListener('click', function (ev) {
        if (ev.target === elSlotModal) {
          closeSlotModal();
        }
      });
    }

    if (elActionStartBtn) {
      elActionStartBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (HANGOVER.AUDIO) HANGOVER.AUDIO.unlock();
        if (activeAction && !activeAction.started) {
          activeAction.begin();
        }
      });
    }

    if (elActionGate) {
      elActionGate.addEventListener('pointerdown', function (ev) {
        if (activeAction && !activeAction.started) {
          ev.preventDefault();
          if (HANGOVER.AUDIO) HANGOVER.AUDIO.unlock();
          activeAction.begin();
        }
      });
    }

    if (elActionBailBtn) {
      elActionBailBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (activeAction) {
          finishActionScene(false);
        }
      });
    }

    if (elActionLeftBtn) {
      elActionLeftBtn.addEventListener('pointerdown', function (ev) {
        if (!activeAction || activeAction.id !== 'f1_greeny' || !activeAction.started) return;
        ev.preventDefault();
        activeAction.steer(-1);
        playAudioList(['step']);
        drawActionScene();
      });
    }

    if (elActionRightBtn) {
      elActionRightBtn.addEventListener('pointerdown', function (ev) {
        if (!activeAction || activeAction.id !== 'f1_greeny' || !activeAction.started) return;
        ev.preventDefault();
        activeAction.steer(1);
        playAudioList(['step']);
        drawActionScene();
      });
    }

    // Filofax Tab Listeners
    for (var t = 0; t < elTabs.length; t++) {
      (function (tabBtn) {
        tabBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (introRevealActive || activeAction || activeCutscene || pendingActionLeadIn || activeActionWipe || slotModalMode) return;
          if (HANGOVER.AUDIO) {
            HANGOVER.AUDIO.unlock();
            HANGOVER.AUDIO.playSfx('menu');
          }
          var key = tabBtn.getAttribute('data-menu');
          if (!elMenus[key]) return;
          if (openMenu === key) {
            closeMenus();
            return;
          }
          closeMenus();
          openMenu = key;
          renderMenu(key);
          elMenus[key].hidden = false;
          tabBtn.setAttribute('aria-expanded', 'true');
        });
      })(elTabs[t]);
    }

    document.addEventListener('click', function (ev) {
      if (openMenu && !elFilofaxBar.contains(ev.target)) closeMenus();
    });

    document.addEventListener('keydown', function (ev) {
      if (HANGOVER.AUDIO) HANGOVER.AUDIO.unlock();
      if (slotModalMode) {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          if (HANGOVER.AUDIO) HANGOVER.AUDIO.playSfx('menu');
          closeSlotModal();
        }
        return;
      }
      if (activeActionWipe) {
        if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'Escape') {
          ev.preventDefault();
          if (HANGOVER.AUDIO) HANGOVER.AUDIO.playSfx('menu');
          activeActionWipe.finishNow();
        }
        return;
      }
      if (pendingActionLeadIn) {
        if (ev.key === ' ' || ev.key === 'Enter') {
          ev.preventDefault();
          pendingActionLeadIn.startNow();
        }
        return;
      }
      if (activeCutscene) {
        if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'Escape') {
          ev.preventDefault();
          if (HANGOVER.AUDIO) HANGOVER.AUDIO.playSfx('menu');
          finishCutscene();
        }
        return;
      }
      if (activeAction && !activeAction.started) {
        if (ev.key === ' ' || ev.key === 'Enter') {
          ev.preventDefault();
          activeAction.begin();
        }
        return;
      }
      if (activeAction && activeAction.id === 'harvey_shave' && activeAction.started) {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          finishActionScene(false);
          return;
        }
        var dx = 0;
        var dy = 0;
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') dx = -9;
        else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') dx = 9;
        else if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') dy = -9;
        else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') dy = 9;
        if (dx !== 0 || dy !== 0) {
          ev.preventDefault();
          activeAction.moveClipper(activeAction.clipX + dx, activeAction.clipY + dy);
          drawActionScene();
          return;
        }
      }
      if (activeAction && activeAction.id === 'f1_greeny' && activeAction.started) {
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
          ev.preventDefault();
          activeAction.steer(-1);
          playAudioList(['step']);
          drawActionScene();
          return;
        }
        if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
          ev.preventDefault();
          activeAction.steer(1);
          playAudioList(['step']);
          drawActionScene();
          return;
        }
      }
      if (
        state.phase === 'title' &&
        ev.key === 'Enter' &&
        document.activeElement !== elBtnTitleSound &&
        document.activeElement !== elBtnTitleFullscreen &&
        document.activeElement !== elBtnContinue
      ) {
        ev.preventDefault();
        startFreshGame(true);
        return;
      }
      if (ev.key === 'Escape') {
        if (openMenu) {
          closeMenus();
          return;
        }
        if (hasTransientChatPanel()) {
          ev.preventDefault();
          dismissTransientChatPanels();
          return;
        }
      }
      if (
        ev.key === 'Enter' &&
        state.phase === 'playing' &&
        !state.dead &&
        !state.won &&
        !openMenu &&
        document.activeElement !== elInput &&
        (!document.activeElement || !document.activeElement.closest('#exits-bar, #filofax-bar')) &&
        hasTransientChatPanel()
      ) {
        ev.preventDefault();
        if (typeQueue.length > 0) {
          flushTypewriter();
        } else {
          dismissTransientChatPanels();
        }
        return;
      }
    });

    document.addEventListener('pointerdown', function () {
      if (HANGOVER.AUDIO) HANGOVER.AUDIO.unlock();
    }, { once: true });

    elOutput.addEventListener('click', function () {
      if (introRevealActive) return;
      if (typeQueue.length > 0 && !pendingActionLeadIn) flushTypewriter();
      if (state.phase === 'playing' && !activeAction && !activeCutscene && !pendingActionLeadIn && !activeActionWipe && !slotModalMode && !state.dead && !state.won) {
        elInput.focus();
      }
    });

    elPromptForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (introRevealActive || activeAction || activeCutscene || pendingActionLeadIn || activeActionWipe || slotModalMode) return;
      var val = elInput.value;
      if (!String(val || '').trim()) {
        if (typeQueue.length > 0) {
          flushTypewriter();
          return;
        }
        if (hasTransientChatPanel()) {
          dismissTransientChatPanels();
        }
        return;
      }
      elInput.value = '';
      runCommand(val);
      if (window.matchMedia && window.matchMedia('(pointer: fine)').matches && !activeAction && !activeCutscene && !pendingActionLeadIn && !activeActionWipe && !slotModalMode) {
        elInput.focus();
      }
    });

    elInput.addEventListener('keydown', function (e) {
      if (e.key === ' ' && typeQueue.length > 0 && !elInput.value) {
        e.preventDefault();
        flushTypewriter();
        return;
      }
      if (e.key === 'ArrowUp') {
        if (cmdHistory.length > 0 && historyIdx < cmdHistory.length - 1) {
          historyIdx += 1;
          elInput.value = cmdHistory[historyIdx];
          e.preventDefault();
        }
      } else if (e.key === 'ArrowDown') {
        if (historyIdx > 0) {
          historyIdx -= 1;
          elInput.value = cmdHistory[historyIdx];
          e.preventDefault();
        } else if (historyIdx === 0) {
          historyIdx = -1;
          elInput.value = '';
          e.preventDefault();
        }
      }
    });

    showTitleScreen();
  });
})();