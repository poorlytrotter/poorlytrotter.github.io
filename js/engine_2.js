(function () {
  'use strict';

  var HANGOVER = (window.HANGOVER = window.HANGOVER || {});

  function T(path, vars) {
    return HANGOVER.T ? HANGOVER.T(path, vars) : '';
  }

  function TS(path) {
    return HANGOVER.TS ? HANGOVER.TS(path) : undefined;
  }

  function mulberry32(seed) {
    var t = (seed >>> 0) || 1;
    return function () {
      t += 0x6D2B79F5;
      var x = Math.imul(t ^ (t >>> 15), 1 | t);
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function createRunConfig(seedInput) {
    var seed = typeof seedInput === 'number' && !isNaN(seedInput)
      ? (seedInput >>> 0)
      : ((Date.now() ^ ((Math.random() * 0xFFFFFFFF) >>> 0)) >>> 0);
    var rng = mulberry32(seed);

    var mobileSpot = pick(rng, ['toaster', 'kebab', 'kettle']);
    var fiverHolder = pick(rng, ['stu', 'wez']);
    var paracetamolRoom = pick(rng, ['bathroom', 'kitchen']);
    var shopHealItem = pick(rng, ['berocca', 'ribena']);

    var allAmbient = ['stairs_stumble', 'uk_plug', 'sunlight_glare', 'slug_slip'];
    // Fisher-Yates shuffle to enable 3 of 4 ambient hazards per run
    for (var i = allAmbient.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = allAmbient[i];
      allAmbient[i] = allAmbient[j];
      allAmbient[j] = tmp;
    }
    var ambientHazards = {};
    for (var k = 0; k < 3; k++) {
      ambientHazards[allAmbient[k]] = true;
    }

    return {
      seed: seed,
      mobileSpot: mobileSpot,
      fiverHolder: fiverHolder,
      paracetamolRoom: paracetamolRoom,
      shopHealItem: shopHealItem,
      ambientHazards: ambientHazards
    };
  }

  HANGOVER.createRunConfig = createRunConfig;

  var INTRO_SLIDE_SPECS = [
    { image: 'assets/img/intro_1.png', durationMs: 3700, wipe: 'venetian' },
    { image: 'assets/img/intro_2.png', durationMs: 3700, wipe: 'scanline' },
    { image: 'assets/img/intro_3.png', durationMs: 3700, wipe: 'curtain' },
    { image: 'assets/img/intro_4.png', durationMs: 3700, wipe: 'checker' }
  ];

  var OUTRO_SLIDE_SPECS = [
    { image: 'assets/img/outro_1.png', durationMs: 3800, wipe: 'venetian' },
    { image: 'assets/img/outro_2.png', durationMs: 3800, wipe: 'curtain' },
    { image: 'assets/img/outro_3.png', durationMs: 3800, wipe: 'scanline' },
    { image: 'assets/img/victory_cure.png', durationMs: 4200, wipe: 'checker', liveVictory: true }
  ];

  function mapSlides(specs, groupKey) {
    return specs.map(function (sp, idx) {
      var slide = {
        image: sp.image,
        durationMs: sp.durationMs,
        wipe: sp.wipe,
        get title() { return T('cutscenes.' + groupKey + '.' + idx + '.title'); },
        get caption() { return T('cutscenes.' + groupKey + '.' + idx + '.caption'); }
      };
      if (sp.liveVictory) slide.liveVictory = true;
      return slide;
    });
  }

  HANGOVER.CONFIG = {
    get title() { return T('meta.title'); },
    get subtitle() { return T('meta.subtitle'); },
    maxScore: 100,
    bonusMax: 25,
    startHp: 100,
    maxHp: 100,
    titleImage: 'assets/img/title_screen.png',
    ripImage: 'assets/img/rip_pig.png',
    ripSeanImage: 'assets/img/rip_sean_pig.png',
    winImage: 'assets/img/victory_cure.png',
    get introSlides() { return mapSlides(INTRO_SLIDE_SPECS, 'intro'); },
    get outroSlides() { return mapSlides(OUTRO_SLIDE_SPECS, 'outro'); },
    get introBanner() { return T('meta.introBanner'); },
    get introText() { return T('meta.introText'); }
  };

  function makeHazard(id, damage) {
    return {
      id: id,
      damage: damage,
      get title() { return T('hazards.' + id + '.title'); },
      get epitaph() { return T('hazards.' + id + '.epitaph'); },
      get hitText() { return T('hazards.' + id + '.hitText'); },
      get fatalText() { return T('hazards.' + id + '.fatalText'); }
    };
  }

  HANGOVER.HAZARDS = {
    tony_crisps: makeHazard('tony_crisps', 40),
    jamie_foosball: makeHazard('jamie_foosball', 35),
    estonian_malware: makeHazard('estonian_malware', 30),
    beer_pong_swill: makeHazard('beer_pong_swill', 25),
    toilet_ubend: makeHazard('toilet_ubend', 30),
    greeny_hard_work: makeHazard('greeny_hard_work', 30),
    tom_lindsay_slug: makeHazard('tom_lindsay_slug', 25),
    dan_taylor_pill: makeHazard('dan_taylor_pill', 35),
    shop_mr_porky: makeHazard('shop_mr_porky', 40),
    toaster_fork: makeHazard('toaster_fork', 35),
    pig_combust: makeHazard('pig_combust', 25),
    stairs_stumble: makeHazard('stairs_stumble', 15),
    uk_plug: makeHazard('uk_plug', 15),
    sunlight_glare: makeHazard('sunlight_glare', 10),
    slug_slip: makeHazard('slug_slip', 15),
    dialog_stu_spanner: makeHazard('dialog_stu_spanner', 15),
    dialog_greeny_blast: makeHazard('dialog_greeny_blast', 15),
    dialog_wez_lecture: makeHazard('dialog_wez_lecture', 15),
    dialog_tony_clip: makeHazard('dialog_tony_clip', 10),
    dialog_jamie_slap: makeHazard('dialog_jamie_slap', 20),
    grease_splash: makeHazard('grease_splash', 15),
    cokehead_corner: makeHazard('cokehead_corner', 20),
    f1_crash: makeHazard('f1_crash', 15),
    dropped_beans: makeHazard('dropped_beans', 20),
    harvey_punch: makeHazard('harvey_punch', 10),
    ste_pig_insult: makeHazard('ste_pig_insult', 15),
    jack_sunburn: makeHazard('jack_sunburn', 10)
  };

  function makeItem(id, aliases) {
    return {
      id: id,
      aliases: aliases,
      get name() { return T('items.' + id + '.name'); },
      get desc() { return T('items.' + id + '.desc'); }
    };
  }

  HANGOVER.ITEMS = {
    mobile: makeItem('mobile', ['mobile', 'phone', 'cell', 'nokia', 'mobile phone', 'handset']),
    stella: makeItem('stella', ['stella', 'beer', 'lager', 'artois', 'can', 'bottle', 'stella artois', 'cold stella']),
    clippers: makeItem('clippers', ['clippers', 'hair clippers', 'shaver', 'razor', 'trimmer', 'babyliss']),
    tin_opener: makeItem('tin_opener', ['opener', 'tin opener', 'can opener', 'camping opener', 'camping tin opener']),
    bread: makeItem('bread', ['bread', 'loaf', 'white bread', 'sliced bread', 'warburtons', 'toast bread', 'slices', '2 slices', 'two slices', 'slice']),
    beans: makeItem('beans', ['beans', 'heinz', 'heinz beans', 'baked beans', 'tin', 'can', 'bean tin', 'tin of beans', 'heinz tin', 'heinz bean tin', 'sealed beans', 'unopened beans']),
    opened_beans: makeItem('opened_beans', ['beans', 'opened beans', 'open beans', 'cold beans', 'uncooked beans', 'heinz', 'baked beans', 'tin', 'can', 'bean tin', 'tin of beans']),
    cooked_beans: makeItem('cooked_beans', ['beans', 'cooked beans', 'hot beans', 'warm beans', 'microwaved beans', 'pan of beans', 'bowl of beans', 'baked beans', 'heinz']),
    toast: makeItem('toast', ['toast', 'hot toast', 'golden toast', 'slices of toast', 'toasted bread', 'two slices of toast']),
    fiver: makeItem('fiver', ['fiver', 'five', '5', '£5', 'five pounds', 'crumpled fiver', 'money', 'cash', 'note', 'pound', 'pounds']),
    albany_fiver: makeItem('albany_fiver', ['fiver', 'sticky fiver', 'albany fiver', 'five', '5', '£5', 'five pounds', 'money', 'cash', 'note', 'pound', 'pounds']),
    chips: makeItem('chips', ['chips', 'gravy', 'chips and gravy', 'tray of chips']),
    paracetamol: makeItem('paracetamol', ['paracetamol', 'painkillers', 'painkiller', 'tablets', 'nurofen', 'ibuprofen']),
    ready_salted: makeItem('ready_salted', ['ready salted', 'ready salted crisps', 'salted crisps', 'open crisps', 'crisps', 'walkers']),
    berocca: makeItem('berocca', ['berocca', 'fizz', 'vitamins', 'cure']),
    ribena: makeItem('ribena', ['ribena', 'blackcurrant', 'juice', 'cure']),
    fan: makeItem('fan', ['fan', 'pedestal fan', 'floorstanding fan', 'floorstanding pedestal fan', 'stand fan']),
    duvet: makeItem('duvet', ['duvet', 'quilt', 'blanket', 'cover', 'bedding', 'seans duvet']),
    beans_on_toast: makeItem('beans_on_toast', ['beans', 'toast', 'beans on toast', 'plate', 'plate of beans', 'food']),
    powerade: makeItem('powerade', ['powerade', '4-pack', 'four pack', 'drinks', 'sports drink', 'blue powerade']),
    mars_milkshake: makeItem('mars_milkshake', ['milkshake', 'mars', 'mars milkshake', 'shake']),
    highland_toffee: makeItem('highland_toffee', ['highland toffee', 'toffee', 'toffee bar', 'sweet', 'sweets', 'chew', 'bar']),
    wrench: makeItem('wrench', ['wrench', 'pipe wrench', 'spanner', 'stus wrench', 'heavy wrench'])
  };

  function hasItem(state, id) {
    return state.inventory.indexOf(id) !== -1;
  }

  function roomHasItem(state, roomId, id) {
    return (state.roomItems[roomId] || []).indexOf(id) !== -1;
  }

  function hasOrStaged(state, id) {
    return hasItem(state, id) || roomHasItem(state, 'seans_room', id);
  }

  function remainingMandatoryCash(state) {
    var needBread = !state.flags.breadBought && !state.flags.beansMade ? 2 : 0;
    var needPowerade = !state.flags.poweradeBought ? 4 : 0;
    return needBread + needPowerade;
  }

  function totalAvailableCash(state) {
    var potential = state.money || 0;
    if (!state.flags.fiverGiven) potential += 5;
    if (!state.flags.albanyFiverTaken) potential += 5;
    if (!state.flags.tonyFiverGiven) potential += 5;
    return potential;
  }

  function giveFiverSuccess(state, giverName) {
    if (state.flags.fiverGiven) {
      return { text: T('shop.fiverAlready', { giver: giverName }), closeDialog: false };
    }
    state.flags.fiverGiven = true;
    if (!hasItem(state, 'fiver')) state.inventory.push('fiver');
    state.money = (state.money || 0) + 5;
    return {
      text: T('shop.fiverGiven', { giver: giverName }),
      sfx: ['pickup'],
      closeDialog: false
    };
  }

  function bumpNpcTalkCount(state, id) {
    var k = 'talk_' + id;
    var c = state.flags[k] || 0;
    state.flags[k] = c + 1;
    return c;
  }

  function pickScriptLine(path, index) {
    var arr = TS(path);
    if (!Array.isArray(arr) || arr.length === 0) return '';
    return String(arr[index % arr.length]);
  }

  HANGOVER.NPCS = {
    wez: {
      id: 'wez',
      get name() { return T('npcs.wez.name'); },
      aliases: ['wez', 'wes'],
      get desc() { return T('npcs.wez.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'wez');
        var greetings = (TS('npcs.wez.greetings') || []).slice();
        if (state.hp <= 30) {
          greetings[0] = T('npcs.wez.greetingLowHp');
        }
        var opts = [
          {
            topicId: 'wez_stern',
            label: T('npcs.wez.topics.wez_stern.label'),
            run: function (st) {
              if (st.runConfig.fiverHolder === 'wez' && !st.flags.fiverGiven) {
                return giveFiverSuccess(st, T('npcs.wez.name'));
              }
              var r = (st.flags.wezPraiseCount || 0);
              st.flags.wezPraiseCount = r + 1;
              return { text: pickScriptLine('npcs.wez.topics.wez_stern.quips', r), closeDialog: false };
            }
          },
          {
            topicId: 'wez_clues',
            label: T('npcs.wez.topics.wez_clues.label'),
            run: function (st) {
              var holder = st.runConfig.fiverHolder === 'wez'
                ? T('npcs.wez.topics.wez_clues.holderWez')
                : T('npcs.wez.topics.wez_clues.holderStu');
              return {
                text: T('npcs.wez.topics.wez_clues.replyTemplate', { holder: holder }),
                closeDialog: false
              };
            }
          },
          {
            topicId: 'wez_insult',
            label: T('npcs.wez.topics.wez_insult.label'),
            run: function () {
              return { damageId: 'dialog_wez_lecture', closeDialog: true };
            }
          },
          {
            topicId: 'leave',
            label: T('npcs.wez.topics.leave.label'),
            run: function () { return { text: T('npcs.wez.topics.leave.reply'), closeDialog: true }; }
          }
        ];
        return { greeting: greetings[idx % greetings.length] || '', options: opts };
      },
      talk: function (state) { return this.getDialog(state).options[1].run(state).text; }
    },

    jamie: {
      id: 'jamie',
      get name() { return T('npcs.jamie.name'); },
      aliases: ['jamie', 'jamie found', 'para', 'paratrooper', 'soldier'],
      get desc() { return T('npcs.jamie.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'jamie');
        return {
          greeting: pickScriptLine('npcs.jamie.greetings', idx),
          options: [
            {
              topicId: 'jamie_last_night',
              label: T('npcs.jamie.topics.jamie_last_night.label'),
              run: function (st) {
                var r = st.flags.jamieStoryCount || 0;
                st.flags.jamieStoryCount = r + 1;
                return { text: pickScriptLine('npcs.jamie.topics.jamie_last_night.stories', r), closeDialog: false };
              }
            },
            {
              topicId: 'jamie_play',
              label: T('npcs.jamie.topics.jamie_play.label'),
              run: function () { return { damageId: 'jamie_foosball', closeDialog: true }; }
            },
            {
              topicId: 'jamie_calm',
              label: T('npcs.jamie.topics.jamie_calm.label'),
              run: function () { return { damageId: 'dialog_jamie_slap', closeDialog: true }; }
            },
            {
              topicId: 'leave',
              label: T('npcs.jamie.topics.leave.label'),
              run: function () { return { text: T('npcs.jamie.topics.leave.reply'), closeDialog: true }; }
            }
          ]
        };
      },
      talk: function (state) { return this.getDialog(state).greeting; }
    },

    marc: {
      id: 'marc',
      get name() { return T('npcs.marc.name'); },
      aliases: ['marc', 'marc herring', 'herring'],
      get desc() { return T('npcs.marc.desc'); },
      getDialog: function (state) {
        if (state.flags.marcShaved) {
          var bIdx = bumpNpcTalkCount(state, 'marc');
          return {
            greeting: pickScriptLine('npcs.marc.baldGreetings', bIdx),
            options: [
              {
                topicId: 'marc_run_talk',
                label: T('npcs.marc.topics.marc_run_talk.label'),
                run: function () {
                  return {
                    text: T('npcs.marc.topics.marc_run_talk.reply'),
                    closeDialog: false
                  };
                }
              },
              {
                topicId: 'leave',
                scriptKey: 'leaveBald',
                label: T('npcs.marc.topics.leaveBald.label'),
                run: function () { return { text: T('npcs.marc.topics.leaveBald.reply'), closeDialog: true }; }
              }
            ]
          };
        }
        var idx = bumpNpcTalkCount(state, 'marc');
        var opts = [];
        if (hasItem(state, 'clippers')) {
          opts.push({
            topicId: 'marc_give_clippers',
            label: T('npcs.marc.topics.marc_give_clippers.label'),
            run: function (st) {
              st.inventory = st.inventory.filter(function (id) { return id !== 'clippers'; });
              st.flags.marcShaved = true;
              return {
                text: T('npcs.marc.topics.marc_give_clippers.reply'),
                sfx: ['shave'],
                closeDialog: true
              };
            }
          });
        } else {
          opts.push({
            topicId: 'marc_fan',
            label: T('npcs.marc.topics.marc_fan.label'),
            run: function () {
              return {
                text: T('npcs.marc.topics.marc_fan.reply'),
                closeDialog: false
              };
            }
          });
        }
        opts.push({
          topicId: 'marc_potato',
          label: T('npcs.marc.topics.marc_potato.label'),
          run: function (st) {
            var r = st.flags.marcSpudCount || 0;
            st.flags.marcSpudCount = r + 1;
            return { text: pickScriptLine('npcs.marc.topics.marc_potato.replies', r), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'leave',
          label: T('npcs.marc.topics.leave.label'),
          run: function () { return { text: T('npcs.marc.topics.leave.reply'), closeDialog: true }; }
        });
        return { greeting: pickScriptLine('npcs.marc.greetings', idx), options: opts };
      },
      talk: function (state) { return this.getDialog(state).options[0].run(state).text; }
    },

    greeny: {
      id: 'greeny',
      get name() { return T('npcs.greeny.name'); },
      aliases: ['greeny', 'chris', 'chris green', 'green'],
      get desc() { return T('npcs.greeny.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'greeny');
        var opts = [];
        if (state.flags.duvetGiven) {
          opts.push({
            topicId: 'greeny_duvet_done',
            label: T('npcs.greeny.topics.greeny_duvet_done.label'),
            run: function () {
              return { text: T('npcs.greeny.topics.greeny_duvet_done.reply'), closeDialog: false };
            }
          });
        } else if (state.flags.stellaGivenToGreeny) {
          opts.push({
            topicId: 'greeny_f1_rematch',
            label: T('npcs.greeny.topics.greeny_f1_rematch.label'),
            run: function (st) {
              st.pendingActionScene = 'f1_greeny';
              return {
                text: T('npcs.greeny.topics.greeny_f1_rematch.reply'),
                sfx: ['menu'],
                actionScene: 'f1_greeny',
                closeDialog: true
              };
            }
          });
        } else if (hasItem(state, 'stella')) {
          opts.push({
            topicId: 'greeny_stella',
            label: T('npcs.greeny.topics.greeny_stella.label'),
            run: function (st) {
              st.inventory = st.inventory.filter(function (id) { return id !== 'stella'; });
              st.flags.stellaGivenToGreeny = true;
              st.pendingActionScene = 'f1_greeny';
              return {
                text: T('npcs.greeny.topics.greeny_stella.reply'),
                sfx: ['talk', 'menu'],
                actionScene: 'f1_greeny',
                closeDialog: true
              };
            }
          });
        } else {
          opts.push({
            topicId: 'greeny_duvet',
            label: T('npcs.greeny.topics.greeny_duvet.label'),
            run: function () {
              return { text: T('npcs.greeny.topics.greeny_duvet.reply'), closeDialog: false };
            }
          });
        }
        opts.push({
          topicId: 'greeny_hockey',
          label: T('npcs.greeny.topics.greeny_hockey.label'),
          run: function (st) {
            var r = st.flags.greenyRantCount || 0;
            st.flags.greenyRantCount = r + 1;
            return { text: pickScriptLine('npcs.greeny.topics.greeny_hockey.rants', r), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'greeny_insult',
          label: T('npcs.greeny.topics.greeny_insult.label'),
          run: function () { return { damageId: 'dialog_greeny_blast', closeDialog: true }; }
        });
        opts.push({
          topicId: 'leave',
          label: T('npcs.greeny.topics.leave.label'),
          run: function () { return { text: T('npcs.greeny.topics.leave.reply'), closeDialog: true }; }
        });
        return { greeting: pickScriptLine('npcs.greeny.greetings', idx), options: opts };
      },
      talk: function (state) { return this.getDialog(state).options[0].run(state).text; }
    },

    tom_lindsay: {
      id: 'tom_lindsay',
      get name() { return T('npcs.tom_lindsay.name'); },
      aliases: ['tom lindsay', 'lindsay', 'slug', 'human slug'],
      get desc() { return T('npcs.tom_lindsay.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'tom_lindsay');
        return {
          greeting: pickScriptLine('npcs.tom_lindsay.greetings', idx),
          options: [
            {
              topicId: 'slug_chat',
              label: T('npcs.tom_lindsay.topics.slug_chat.label'),
              run: function (st) {
                var r = st.flags.slugTalkCount || 0;
                st.flags.slugTalkCount = r + 1;
                return { text: pickScriptLine('npcs.tom_lindsay.topics.slug_chat.replies', r), closeDialog: false };
              }
            },
            {
              topicId: 'slug_look',
              label: T('npcs.tom_lindsay.topics.slug_look.label'),
              run: function (st) {
                var items = st.roomItems.bathroom || [];
                var names = items.map(function (id) { return HANGOVER.ITEMS[id].name; });
                if (!st.flags.toffeeTaken) {
                  st.flags.toffeeFound = true;
                  st.flags.toffeeTaken = true;
                  if (!hasItem(st, 'highland_toffee')) st.inventory.push('highland_toffee');
                  if (names.length > 0) {
                    return {
                      text: T('npcs.tom_lindsay.topics.slug_look.toffeeAndItemsReply', {
                        items: names.join(T('npcs.tom_lindsay.topics.slug_look.joinWord'))
                      }),
                      sfx: ['pickup'],
                      closeDialog: false
                    };
                  }
                  return {
                    text: T('npcs.tom_lindsay.topics.slug_look.toffeeFoundReply'),
                    sfx: ['pickup'],
                    closeDialog: false
                  };
                }
                if (items.length === 0) return { text: T('npcs.tom_lindsay.topics.slug_look.emptyReply'), closeDialog: false };
                return {
                  text: T('npcs.tom_lindsay.topics.slug_look.foundReply', {
                    items: names.join(T('npcs.tom_lindsay.topics.slug_look.joinWord'))
                  }),
                  closeDialog: false
                };
              }
            },
            {
              topicId: 'slug_poke',
              label: T('npcs.tom_lindsay.topics.slug_poke.label'),
              run: function () { return { damageId: 'tom_lindsay_slug', closeDialog: true }; }
            },
            {
              topicId: 'leave',
              label: T('npcs.tom_lindsay.topics.leave.label'),
              run: function () { return { text: T('npcs.tom_lindsay.topics.leave.reply'), closeDialog: true }; }
            }
          ]
        };
      },
      talk: function (state) { return this.getDialog(state).options[0].run(state).text; }
    },

    kim: {
      id: 'kim',
      get name() { return T('npcs.kim.name'); },
      aliases: ['kim'],
      get desc() { return T('npcs.kim.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'kim');
        var opts = [];
        if (!state.flags.openerTaken) {
          opts.push({
            topicId: 'kim_opener',
            label: T('npcs.kim.topics.kim_opener.label'),
            run: function (st) {
              st.flags.openerGiven = true;
              st.flags.openerTaken = true;
              if (!hasItem(st, 'tin_opener')) st.inventory.push('tin_opener');
              return {
                text: T('npcs.kim.topics.kim_opener.reply'),
                sfx: ['pickup'],
                closeDialog: false
              };
            }
          });
        }
        opts.push({
          topicId: 'kim_tea',
          label: state.flags.kimTeaUsed ? T('npcs.kim.topics.kim_tea.labelEmpty') : T('npcs.kim.topics.kim_tea.labelOffer'),
          run: function (st) {
            if (st.flags.kimTeaUsed) {
              return { text: T('npcs.kim.topics.kim_tea.emptyReply'), closeDialog: false };
            }
            st.flags.kimTeaUsed = true;
            return {
              text: T('npcs.kim.topics.kim_tea.giveReply'),
              healAmount: 20,
              healLabel: T('npcs.kim.topics.kim_tea.healLabel'),
              closeDialog: false
            };
          }
        });
        opts.push({
          topicId: 'kim_yarmouth',
          label: T('npcs.kim.topics.kim_yarmouth.label'),
          run: function (st) {
            var r = st.flags.kimStoryCount || 0;
            st.flags.kimStoryCount = r + 1;
            return { text: pickScriptLine('npcs.kim.topics.kim_yarmouth.stories', r), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'leave',
          label: T('npcs.kim.topics.leave.label'),
          run: function () { return { text: T('npcs.kim.topics.leave.reply'), closeDialog: true }; }
        });
        return { greeting: pickScriptLine('npcs.kim.greetings', idx), options: opts };
      },
      talk: function (state) { return this.getDialog(state).options[0].run(state).text; }
    },

    stu: {
      id: 'stu',
      get name() { return T('npcs.stu.name'); },
      aliases: ['stu', 'stuart', 'stuart atkin', 'atkin'],
      get desc() { return T('npcs.stu.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'stu');
        var opts = [];
        if (hasItem(state, 'highland_toffee') && !state.flags.stuWrenchGiven) {
          opts.push({
            topicId: 'stu_give_toffee',
            label: T('npcs.stu.topics.stu_give_toffee.label'),
            run: function (st) {
              st.inventory = st.inventory.filter(function (id) { return id !== 'highland_toffee'; });
              if (!hasItem(st, 'wrench')) st.inventory.push('wrench');
              st.flags.stuWrenchGiven = true;
              return {
                text: T('npcs.stu.topics.stu_give_toffee.reply'),
                sfx: ['pickup'],
                closeDialog: false
              };
            }
          });
        }
        opts.push({
          topicId: 'stu_london',
          label: T('npcs.stu.topics.stu_london.label'),
          run: function (st) {
            if (st.runConfig.fiverHolder === 'stu') {
              if (!st.flags.fiverGiven) {
                return giveFiverSuccess(st, T('npcs.stu.name'));
              }
              return { text: T('npcs.stu.topics.stu_london.alreadyGiven'), closeDialog: false };
            }
            return { text: T('npcs.stu.topics.stu_london.withWez'), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'stu_tintin',
          label: T('npcs.stu.topics.stu_tintin.label'),
          run: function (st) {
            var r = st.flags.stuTintinCount || 0;
            st.flags.stuTintinCount = r + 1;
            return { text: pickScriptLine('npcs.stu.topics.stu_tintin.replies', r), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'stu_insult',
          label: T('npcs.stu.topics.stu_insult.label'),
          run: function () { return { damageId: 'dialog_stu_spanner', closeDialog: true }; }
        });
        opts.push({
          topicId: 'leave',
          scriptKey: state.flags.stuWrenchGiven ? 'leaveNoWrench' : 'leave',
          label: state.flags.stuWrenchGiven ? T('npcs.stu.topics.leaveNoWrench.label') : T('npcs.stu.topics.leave.label'),
          run: function () {
            return {
              text: state.flags.stuWrenchGiven ? T('npcs.stu.topics.leaveNoWrench.reply') : T('npcs.stu.topics.leave.reply'),
              closeDialog: true
            };
          }
        });
        return {
          greeting: pickScriptLine('npcs.stu.greetings', idx),
          options: opts
        };
      },
      talk: function (state) { return this.getDialog(state).options[0].run(state).text; }
    },

    dan: {
      id: 'dan',
      get name() { return T('npcs.dan.name'); },
      aliases: ['dan', 'dan taylor', 'taylor'],
      get desc() { return T('npcs.dan.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'dan');
        var opts = [];
        if (hasItem(state, 'wrench') && !state.flags.danHasWrench) {
          opts.push({
            topicId: 'dan_give_wrench',
            label: T('npcs.dan.topics.dan_give_wrench.label'),
            run: function (st) {
              st.inventory = st.inventory.filter(function (id) { return id !== 'wrench'; });
              st.flags.danHasWrench = true;
              return {
                text: T('npcs.dan.topics.dan_give_wrench.reply'),
                sfx: ['pickup'],
                closeDialog: false
              };
            }
          });
        }
        if (state.flags.danHasWrench) {
          opts.push({
            topicId: 'dan_wrench_head',
            label: T('npcs.dan.topics.dan_wrench_head.label'),
            run: function () {
              return { text: T('npcs.dan.topics.dan_wrench_head.reply'), closeDialog: false };
            }
          });
        }
        opts.push({
          topicId: 'dan_job',
          label: T('npcs.dan.topics.dan_job.label'),
          run: function (st) {
            var r = st.flags.danJobCount || 0;
            st.flags.danJobCount = r + 1;
            return { text: pickScriptLine('npcs.dan.topics.dan_job.lies', r), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'dan_call_out',
          label: T('npcs.dan.topics.dan_call_out.label'),
          run: function () {
            return { text: T('npcs.dan.topics.dan_call_out.reply'), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'dan_vomit',
          label: T('npcs.dan.topics.dan_vomit.label'),
          run: function (st) {
            var r = st.flags.danVomitCount || 0;
            st.flags.danVomitCount = r + 1;
            return { text: pickScriptLine('npcs.dan.topics.dan_vomit.lies', r), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'dan_pill',
          label: T('npcs.dan.topics.dan_pill.label'),
          run: function () { return { damageId: 'dan_taylor_pill', closeDialog: true }; }
        });
        opts.push({
          topicId: 'leave',
          label: T('npcs.dan.topics.leave.label'),
          run: function () { return { text: T('npcs.dan.topics.leave.reply'), closeDialog: true }; }
        });
        return {
          greeting: state.flags.danHasWrench
            ? pickScriptLine('npcs.dan.wrenchGreetings', idx)
            : pickScriptLine('npcs.dan.greetings', idx),
          options: opts
        };
      },
      talk: function (state) { return this.getDialog(state).options[0].run(state).text; }
    },

    tony: {
      id: 'tony',
      get name() { return T('npcs.tony.name'); },
      aliases: ['tony', 'dad', 'father', 'sean dad'],
      get desc() { return T('npcs.tony.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'tony');
        return {
          greeting: pickScriptLine('npcs.tony.greetings', idx),
          options: [
            {
              topicId: 'tony_wba',
              label: T('npcs.tony.topics.tony_wba.label'),
              run: function (st) {
                if (!st.flags.tonyFiverGiven) {
                  st.flags.tonyFiverGiven = true;
                  st.money = (st.money || 0) + 5;
                  st.score += 10;
                  return {
                    text: T('npcs.tony.topics.tony_wba.giftReply'),
                    sfx: ['cash'],
                    closeDialog: false
                  };
                }
                var r = st.flags.tonyWbaCount || 0;
                st.flags.tonyWbaCount = r + 1;
                return { text: pickScriptLine('npcs.tony.topics.tony_wba.replies', r), closeDialog: false };
              }
            },
            {
              topicId: 'tony_crisps',
              label: T('npcs.tony.topics.tony_crisps.label'),
              run: function () {
                return { text: T('npcs.tony.topics.tony_crisps.reply'), closeDialog: false };
              }
            },
            {
              topicId: 'tony_mock',
              label: T('npcs.tony.topics.tony_mock.label'),
              run: function () { return { damageId: 'dialog_tony_clip', closeDialog: true }; }
            },
            {
              topicId: 'leave',
              label: T('npcs.tony.topics.leave.label'),
              run: function () { return { text: T('npcs.tony.topics.leave.reply'), closeDialog: true }; }
            }
          ]
        };
      },
      talk: function (state) { return this.getDialog(state).options[1].run(state).text; }
    },

    jim: {
      id: 'jim',
      get name() { return T('npcs.jim.name'); },
      aliases: ['jim', 'laser beam', 'jim laser beam', 'beam'],
      get desc() { return T('npcs.jim.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'jim');
        var opts = [
          {
            topicId: 'jim_advice',
            label: state.flags.jimHealUsed ? T('npcs.jim.topics.jim_advice.labelUsed') : T('npcs.jim.topics.jim_advice.labelOffer'),
            run: function (st) {
              if (st.flags.jimHealUsed) {
                return { text: T('npcs.jim.topics.jim_advice.usedReply'), closeDialog: false };
              }
              st.flags.jimHealUsed = true;
              return {
                text: T('npcs.jim.topics.jim_advice.giveReply'),
                healAmount: 10,
                healLabel: T('npcs.jim.topics.jim_advice.healLabel'),
                closeDialog: false
              };
            }
          }
        ];
        if (!state.flags.poweradeBought) {
          opts.push({
            topicId: 'jim_buy_powerade',
            label: T('npcs.jim.topics.jim_buy_powerade.label'),
            run: function (st) { return HANGOVER.buyShopItem(st, 'powerade'); }
          });
        }
        if (!state.flags.milkshakeBought) {
          opts.push({
            topicId: 'jim_buy_milkshake',
            label: T('npcs.jim.topics.jim_buy_milkshake.label'),
            run: function (st) { return HANGOVER.buyShopItem(st, 'milkshake'); }
          });
        }
        var healKey = state.runConfig.shopHealItem;
        if (!state.flags.shopHealBought) {
          var healName = HANGOVER.ITEMS[healKey].name;
          opts.push({
            topicId: 'jim_buy_heal',
            label: T('npcs.jim.topics.jim_buy_heal.label', { healName: healName }),
            run: function (st) { return HANGOVER.buyShopItem(st, healKey); }
          });
        }
        opts.push({
          topicId: 'jim_bread',
          label: T('npcs.jim.topics.jim_bread.label'),
          run: function () {
            return { text: T('npcs.jim.topics.jim_bread.reply'), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'jim_aura',
          label: T('npcs.jim.topics.jim_aura.label'),
          run: function (st) {
            var r = st.flags.jimAuraCount || 0;
            st.flags.jimAuraCount = r + 1;
            return { text: pickScriptLine('npcs.jim.topics.jim_aura.replies', r), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'jim_why_shop',
          label: T('npcs.jim.topics.jim_why_shop.label'),
          run: function () { return { text: T('npcs.jim.topics.jim_why_shop.reply'), closeDialog: false }; }
        });
        opts.push({
          topicId: 'leave',
          label: T('npcs.jim.topics.leave.label'),
          run: function () { return { text: T('npcs.jim.topics.leave.reply'), closeDialog: true }; }
        });
        return { greeting: pickScriptLine('npcs.jim.greetings', idx), options: opts };
      },
      talk: function (state) { return this.getDialog(state).options[0].run(state).text; }
    },

    chippy_boss: {
      id: 'chippy_boss',
      get name() { return T('npcs.chippy_boss.name'); },
      aliases: ['boss', 'chippy boss', 'chippy', 'owner', 'bloke', 'man', 'cook', 'frier'],
      get desc() { return T('npcs.chippy_boss.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'chippy_boss');
        var opts = [];
        if (!state.flags.breadBought) {
          opts.push({
            topicId: 'chip_buy_bread',
            label: T('npcs.chippy_boss.topics.chip_buy_bread.label'),
            run: function (st) { return HANGOVER.buyChippyItem(st, 'bread'); }
          });
        }
        if (!state.flags.chipsBought) {
          opts.push({
            topicId: 'chip_buy_chips',
            label: T('npcs.chippy_boss.topics.chip_buy_chips.label'),
            run: function (st) { return HANGOVER.buyChippyItem(st, 'chips'); }
          });
        }
        opts.push({
          topicId: 'chip_gravy_chat',
          label: T('npcs.chippy_boss.topics.chip_gravy_chat.label'),
          run: function (st) {
            var r = st.flags.chippyChatCount || 0;
            st.flags.chippyChatCount = r + 1;
            return { text: pickScriptLine('npcs.chippy_boss.topics.chip_gravy_chat.replies', r), closeDialog: false };
          }
        });
        opts.push({
          topicId: 'leave',
          label: T('npcs.chippy_boss.topics.leave.label'),
          run: function () { return { text: T('npcs.chippy_boss.topics.leave.reply'), closeDialog: true }; }
        });
        return { greeting: pickScriptLine('npcs.chippy_boss.greetings', idx), options: opts };
      },
      talk: function (state) { return this.getDialog(state).options[0].run(state).text; }
    },

    harvey: {
      id: 'harvey',
      get name() { return T('npcs.harvey.name'); },
      aliases: ['harvey', 'harv', 'flames', 'calgary', 'hockey', 'hockey lad', 'boiler', 'heating', 'engineer'],
      get desc() { return T('npcs.harvey.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'harvey');
        if (state.flags.harveyShaved) {
          return {
            greeting: T('npcs.harvey.shavedGreeting'),
            options: [
              {
                topicId: 'harvey_boiler',
                scriptKey: 'harvey_boiler_shaved',
                label: T('npcs.harvey.topics.harvey_boiler_shaved.label'),
                run: function () { return { text: T('npcs.harvey.topics.harvey_boiler_shaved.reply'), closeDialog: false }; }
              },
              {
                topicId: 'harvey_hockey',
                scriptKey: 'harvey_hockey_shaved',
                label: T('npcs.harvey.topics.harvey_hockey_shaved.label'),
                run: function () { return { text: T('npcs.harvey.topics.harvey_hockey_shaved.reply'), closeDialog: false }; }
              },
              {
                topicId: 'harvey_doctor',
                label: T('npcs.harvey.topics.harvey_doctor.label'),
                run: function () { return { text: T('npcs.harvey.topics.harvey_doctor.reply'), closeDialog: false }; }
              },
              {
                topicId: 'leave',
                scriptKey: 'leaveShaved',
                label: T('npcs.harvey.topics.leaveShaved.label'),
                run: function () { return { text: T('npcs.harvey.topics.leaveShaved.reply'), closeDialog: true }; }
              }
            ]
          };
        }
        var stage = state.flags.harveyStage || 0;
        var leadOption;
        if (stage === 0) {
          leadOption = {
            topicId: 'harvey_ask_clippers',
            label: T('npcs.harvey.topics.harvey_ask_clippers.label'),
            run: function (st) {
              st.flags.harveyStage = Math.max(st.flags.harveyStage || 0, 1);
              return { text: T('npcs.harvey.topics.harvey_ask_clippers.reply'), closeDialog: false };
            }
          };
        } else if (stage === 1) {
          leadOption = {
            topicId: 'harvey_offer_shave',
            label: T('npcs.harvey.topics.harvey_offer_shave.label'),
            run: function (st) {
              st.flags.harveyStage = 2;
              return { text: T('npcs.harvey.topics.harvey_offer_shave.reply'), closeDialog: false };
            }
          };
        } else {
          leadOption = {
            topicId: 'harvey_go_gents',
            label: T('npcs.harvey.topics.harvey_go_gents.label'),
            run: function (st) {
              st.location = 'albany_gents';
              if (!st.visitedRooms) st.visitedRooms = {};
              st.visitedRooms.albany_gents = true;
              st.pendingActionScene = 'harvey_shave';
              return {
                actionScene: 'harvey_shave',
                sfx: ['step', 'menu'],
                closeDialog: true,
                text: T('npcs.harvey.topics.harvey_go_gents.reply')
              };
            }
          };
        }
        return {
          greeting: stage >= 2
            ? T('npcs.harvey.stage2Greeting')
            : (stage === 1 ? T('npcs.harvey.stage1Greeting') : pickScriptLine('npcs.harvey.greetings', idx)),
          options: [
            leadOption,
            {
              topicId: 'harvey_boiler',
              label: T('npcs.harvey.topics.harvey_boiler.label'),
              run: function (st) {
                var r = st.flags.harveyBoilerCount || 0;
                st.flags.harveyBoilerCount = r + 1;
                return { text: pickScriptLine('npcs.harvey.topics.harvey_boiler.replies', r), closeDialog: false };
              }
            },
            {
              topicId: 'harvey_booth',
              label: T('npcs.harvey.topics.harvey_booth.label'),
              run: function () { return { text: T('npcs.harvey.topics.harvey_booth.reply'), closeDialog: false }; }
            },
            {
              topicId: 'leave',
              label: T('npcs.harvey.topics.leave.label'),
              run: function () { return { text: T('npcs.harvey.topics.leave.reply'), closeDialog: true }; }
            }
          ]
        };
      },
      talk: function (state) { return this.getDialog(state).greeting; }
    },

    little_jack: {
      id: 'little_jack',
      get name() { return T('npcs.little_jack.name'); },
      aliases: ['little jack', 'jack', 'ginger', 'lotus', 'exige'],
      get desc() { return T('npcs.little_jack.desc'); },
      getDialog: function (state) {
        var idx = bumpNpcTalkCount(state, 'little_jack');
        return {
          greeting: pickScriptLine('npcs.little_jack.greetings', idx),
          options: [
            {
              topicId: 'jack_lotus',
              label: state.flags.jackWaterUsed ? T('npcs.little_jack.topics.jack_lotus.labelAgain') : T('npcs.little_jack.topics.jack_lotus.labelOffer'),
              run: function (st) {
                if (!st.flags.jackWaterUsed) {
                  st.flags.jackWaterUsed = true;
                  return {
                    text: T('npcs.little_jack.topics.jack_lotus.waterReply'),
                    healAmount: 10,
                    healLabel: T('npcs.little_jack.topics.jack_lotus.healLabel'),
                    closeDialog: false
                  };
                }
                var r = st.flags.jackLotusCount || 0;
                st.flags.jackLotusCount = r + 1;
                return { text: pickScriptLine('npcs.little_jack.topics.jack_lotus.replies', r), closeDialog: false };
              }
            },
            {
              topicId: 'jack_socks',
              label: T('npcs.little_jack.topics.jack_socks.label'),
              run: function (st) {
                var r = st.flags.jackSocksCount || 0;
                st.flags.jackSocksCount = r + 1;
                return { text: pickScriptLine('npcs.little_jack.topics.jack_socks.replies', r), closeDialog: false };
              }
            },
            {
              topicId: 'jack_sunburn',
              label: T('npcs.little_jack.topics.jack_sunburn.label'),
              run: function () { return { damageId: 'jack_sunburn', closeDialog: true }; }
            },
            {
              topicId: 'jack_street',
              label: T('npcs.little_jack.topics.jack_street.label'),
              run: function () { return { text: T('npcs.little_jack.topics.jack_street.reply'), closeDialog: false }; }
            },
            {
              topicId: 'leave',
              label: T('npcs.little_jack.topics.leave.label'),
              run: function () { return { text: T('npcs.little_jack.topics.leave.reply'), closeDialog: true }; }
            }
          ]
        };
      },
      talk: function (state) { return this.getDialog(state).greeting; }
    },

    ste: {
      id: 'ste',
      get name() { return T('npcs.ste.name'); },
      aliases: ['ste', 'steve', 'australia', 'aussie'],
      get desc() { return T('npcs.ste.desc'); },
      getDialog: function () {
        return {
          greeting: T('npcs.ste.greeting'),
          options: [
            {
              topicId: 'ste_deny',
              label: T('npcs.ste.topics.ste_deny.label'),
              run: function (st) {
                var c = st.flags.steRoastCount || 0;
                st.flags.steRoastCount = c + 1;
                return { damageId: 'ste_pig_insult', keepDialog: true, customText: pickScriptLine('npcs.ste.roasts', c) };
              }
            },
            {
              topicId: 'ste_weather',
              label: T('npcs.ste.topics.ste_weather.label'),
              run: function () {
                return {
                  damageId: 'ste_pig_insult',
                  keepDialog: true,
                  customText: T('npcs.ste.topics.ste_weather.reply')
                };
              }
            },
            {
              topicId: 'ste_hangover',
              label: T('npcs.ste.topics.ste_hangover.label'),
              run: function () {
                return {
                  damageId: 'ste_pig_insult',
                  keepDialog: true,
                  customText: T('npcs.ste.topics.ste_hangover.reply')
                };
              }
            },
            {
              topicId: 'leave',
              label: T('npcs.ste.topics.leave.label'),
              run: function () { return { text: T('npcs.ste.topics.leave.reply'), closeDialog: true }; }
            }
          ]
        };
      },
      talk: function (state) { return this.getDialog(state).greeting; }
    }
  };

  HANGOVER.buyShopItem = function (state, kind) {
    if (state.location !== 'alcobox') {
      return { text: T('shop.alcobox.notInside'), sfx: ['error'], closeDialog: false };
    }
    if (kind === 'bread') {
      return {
        text: T('shop.alcobox.breadSold'),
        sfx: ['talk'],
        closeDialog: false
      };
    }
    if (kind === 'powerade') {
      if (state.flags.poweradeBought) return { text: T('shop.alcobox.poweradeAlready'), closeDialog: false };
      if ((state.money || 0) < 4) {
        return {
          text: T('shop.alcobox.poweradeNoCash', { money: state.money || 0 }),
          sfx: ['error'],
          closeDialog: false
        };
      }
      state.money -= 4;
      state.flags.poweradeBought = true;
      if (!hasItem(state, 'powerade')) state.inventory.push('powerade');
      var award1 = 0;
      if (!state.flags.scoredPowerade) { state.flags.scoredPowerade = true; award1 = 20; }
      return {
        text: T('shop.alcobox.poweradeBought'),
        sfx: ['cash', 'score'],
        scoreAwarded: award1,
        closeDialog: false
      };
    }
    if (kind === 'milkshake') {
      if (state.flags.milkshakeBought) return { text: T('shop.alcobox.milkshakeAlready'), closeDialog: false };
      if ((state.money || 0) < 2) {
        return { text: T('shop.alcobox.milkshakeNoCash'), sfx: ['error'], closeDialog: false };
      }
      if (totalAvailableCash(state) - 2 < remainingMandatoryCash(state)) {
        return {
          text: T('shop.alcobox.milkshakeSaveCash'),
          sfx: ['error'],
          closeDialog: false
        };
      }
      state.money -= 2;
      state.flags.milkshakeBought = true;
      if (!hasItem(state, 'mars_milkshake')) state.inventory.push('mars_milkshake');
      var bAward = 0;
      if (!state.flags.scoredMilkshake) { state.flags.scoredMilkshake = true; bAward = 25; }
      return {
        text: T('shop.alcobox.milkshakeBought'),
        sfx: ['cash', 'score'],
        bonusAwarded: bAward,
        closeDialog: false
      };
    }
    if (kind === 'berocca' || kind === 'ribena' || kind === 'cure') {
      var healKey = state.runConfig.shopHealItem;
      var healItem = HANGOVER.ITEMS[healKey];
      if (state.flags.shopHealBought) return { text: T('shop.alcobox.healAlready', { itemName: healItem.name }), closeDialog: false };
      if ((state.money || 0) < 2) {
        return { text: T('shop.alcobox.healNoCash', { itemName: healItem.name }), sfx: ['error'], closeDialog: false };
      }
      if (totalAvailableCash(state) - 2 < remainingMandatoryCash(state)) {
        return {
          text: T('shop.alcobox.healSaveCash'),
          sfx: ['error'],
          closeDialog: false
        };
      }
      state.money -= 2;
      state.flags.shopHealBought = true;
      return {
        text: T('shop.alcobox.healBought', { itemName: healItem.name }),
        sfx: ['cash'],
        healAmount: 30,
        healLabel: healItem.name,
        closeDialog: false
      };
    }
    return {
      text: T('shop.alcobox.unknownItem', { healName: HANGOVER.ITEMS[state.runConfig.shopHealItem].name }),
      sfx: ['error'],
      closeDialog: false
    };
  };

  HANGOVER.buyChippyItem = function (state, kind) {
    if (state.location !== 'catch_of_the_day') {
      return { text: T('shop.chippy.notInside'), sfx: ['error'], closeDialog: false };
    }
    if (kind === 'bread') {
      if (state.flags.breadBought) return { text: T('shop.chippy.breadAlready'), closeDialog: false };
      if ((state.money || 0) < 2) {
        return { text: T('shop.chippy.breadNoCash'), sfx: ['error'], closeDialog: false };
      }
      state.money -= 2;
      state.flags.breadBought = true;
      if (!hasItem(state, 'bread')) state.inventory.push('bread');
      return {
        text: T('shop.chippy.breadBought'),
        sfx: ['cash', 'pickup'],
        closeDialog: false
      };
    }
    if (kind === 'chips') {
      if (state.flags.chipsBought) return { text: T('shop.chippy.chipsAlready'), closeDialog: false };
      if ((state.money || 0) < 2) {
        return { text: T('shop.chippy.chipsNoCash'), sfx: ['error'], closeDialog: false };
      }
      if (totalAvailableCash(state) - 2 < remainingMandatoryCash(state)) {
        return {
          text: T('shop.chippy.chipsSaveCash'),
          sfx: ['error'],
          closeDialog: false
        };
      }
      state.money -= 2;
      state.flags.chipsBought = true;
      return {
        text: T('shop.chippy.chipsBought'),
        sfx: ['cash'],
        healAmount: 25,
        healLabel: HANGOVER.ITEMS.chips.name,
        closeDialog: false
      };
    }
    return { text: T('shop.chippy.unknownItem'), sfx: ['error'], closeDialog: false };
  };

  var DIR_PROSE = {
    n: 'north',
    s: 'south',
    e: 'east',
    w: 'west',
    nw: 'NW',
    sw: 'SW',
    u: 'up',
    d: 'down',
    'in': 'in',
    out: 'out'
  };

  var DIR_BTN = {
    n: 'NORTH',
    s: 'SOUTH',
    e: 'EAST',
    w: 'WEST',
    nw: 'NW',
    sw: 'SW',
    u: 'UP',
    d: 'DOWN',
    'in': 'IN',
    out: 'OUT'
  };

  function getExitDestName(room, dir) {
    var labels = (room && room.exitLabels) || {};
    var raw = labels[dir];
    if (raw) {
      var dash = raw.indexOf(' - ');
      if (dash !== -1) return raw.slice(dash + 3);
      return raw;
    }
    var targetId = room && room.exits && room.exits[dir];
    var target = targetId && HANGOVER.ROOMS && HANGOVER.ROOMS[targetId];
    return target ? target.shortName : '';
  }

  function formatExitButtonLabel(room, dir, state) {
    var targetId = room && room.exits && room.exits[dir];
    var visited = !!(state && state.visitedRooms && targetId && state.visitedRooms[targetId]);
    var dirName = DIR_BTN[dir] || String(dir || '').toUpperCase();
    if (!visited) return dirName;
    var labels = (room && room.exitLabels) || {};
    if (labels[dir]) return labels[dir];
    var dest = getExitDestName(room, dir);
    return dest ? (dirName + ' - ' + dest) : dirName;
  }

  function formatExitProse(room, dir, state) {
    var targetId = room && room.exits && room.exits[dir];
    var visited = !!(state && state.visitedRooms && targetId && state.visitedRooms[targetId]);
    var dirWord = DIR_PROSE[dir] || String(dir || '');
    if (!visited) return dirWord;
    var dest = getExitDestName(room, dir);
    return dest ? (dirWord + ' (' + dest + ')') : dirWord;
  }

  function buildRoomDescExit(room, state) {
    var tmpl = T('rooms.' + room.id + '.descExit');
    if (!tmpl) return '';
    var dirs = Object.keys(room.exits || {});
    var out = tmpl;
    for (var i = 0; i < dirs.length; i++) {
      var d = dirs[i];
      out = out.split('{' + d + '}').join(formatExitProse(room, d, state));
    }
    return out;
  }

  HANGOVER.formatExitButtonLabel = formatExitButtonLabel;
  HANGOVER.buildRoomDescExit = buildRoomDescExit;

  function makeRoomMeta(id, image, exits, extra) {
    var r = {
      id: id,
      image: image,
      exits: exits,
      get name() { return T('rooms.' + id + '.name'); },
      get shortName() { return T('rooms.' + id + '.shortName'); },
      get caption() { return T('rooms.' + id + '.caption'); },
      get exitLabels() { return TS('rooms.' + id + '.exitLabels') || {}; },
      get scenery() { return TS('rooms.' + id + '.scenery') || {}; }
    };
    var ks = Object.keys(extra);
    for (var i = 0; i < ks.length; i++) r[ks[i]] = extra[ks[i]];
    if (typeof r.desc === 'function') {
      var baseDesc = r.desc;
      r.desc = function (state) {
        var body = baseDesc(state);
        var exitLine = buildRoomDescExit(r, state);
        if (exitLine) {
          return body ? (body + '\n\n' + exitLine) : exitLine;
        }
        return body;
      };
    }
    return r;
  }

  HANGOVER.ROOMS = {
    kitchen: makeRoomMeta('kitchen', 'assets/img/kitchen.png', { e: 'living_room' }, {
      desc: function (state) {
        var lines = [T('rooms.kitchen.descMain')];
        if (roomHasItem(state, 'kitchen', 'beans')) {
          lines.push(T('rooms.kitchen.descBeansPresent'));
        }
        if (state.flags.toastInToaster) {
          lines.push(T('rooms.kitchen.descToastInToaster'));
        }
        if (roomHasItem(state, 'kitchen', 'mobile')) {
          var spot = state.runConfig.mobileSpot;
          var spotKey = spot === 'kebab' ? 'descMobileKebab' : (spot === 'kettle' ? 'descMobileKettle' : 'descMobileToaster');
          lines.push(T('rooms.kitchen.' + spotKey));
        }
        if (roomHasItem(state, 'kitchen', 'paracetamol')) {
          lines.push(T('rooms.kitchen.descParacetamol'));
        }
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [];
        if (roomHasItem(state, 'kitchen', 'mobile')) acts.push({ label: T('rooms.kitchen.quick.takeMobile'), cmd: 'take mobile' });
        if (roomHasItem(state, 'kitchen', 'beans')) acts.push({ label: T('rooms.kitchen.quick.takeBeans'), cmd: 'take beans' });
        if (hasItem(state, 'beans')) {
          if (hasItem(state, 'tin_opener')) {
            acts.push({ label: T('rooms.kitchen.quick.openBeansOpener'), cmd: 'open beans with tin opener' });
          } else if (!state.flags.beansRingPullBroken) {
            acts.push({ label: T('rooms.kitchen.quick.openBeans'), cmd: 'open beans' });
          }
        }
        if (hasItem(state, 'opened_beans')) acts.push({ label: T('rooms.kitchen.quick.cookBeans'), cmd: 'cook beans in microwave' });
        if (hasItem(state, 'bread')) acts.push({ label: T('rooms.kitchen.quick.toastBread'), cmd: 'toast bread' });
        if (state.flags.toastInToaster) acts.push({ label: T('rooms.kitchen.quick.takeToast'), cmd: 'take toast' });
        if (hasItem(state, 'cooked_beans') && hasItem(state, 'toast') && !state.flags.beansMade) {
          acts.push({ label: T('rooms.kitchen.quick.makeBeansOnToast'), cmd: 'combine cooked beans and toast' });
        }
        if (roomHasItem(state, 'kitchen', 'beans_on_toast')) {
          acts.push({ label: T('rooms.kitchen.quick.takeBeansOnToast'), cmd: 'take beans on toast' });
        }
        if (roomHasItem(state, 'kitchen', 'paracetamol')) acts.push({ label: T('rooms.kitchen.quick.takeParacetamol'), cmd: 'take paracetamol' });
        if (!state.flags.kitchenTapUsed) acts.push({ label: T('rooms.kitchen.quick.drinkWater'), cmd: 'drink water' });
        if (!state.flags.cupboardOpened) {
          acts.push({ label: T('rooms.kitchen.quick.openCupboard'), cmd: 'open crisp cupboard' });
        } else {
          if (!state.flags.openCrispsTaken) {
            acts.push({ label: T('rooms.kitchen.quick.grabCrisps'), cmd: 'grab ready salted crisps' });
          }
          if (!state.flags.sealedCrispsOpened) {
            acts.push({ label: T('rooms.kitchen.quick.openMultipack'), cmd: 'open smoky bacon multipack' });
          }
          acts.push({ label: T('rooms.kitchen.quick.closeCupboard'), cmd: 'close crisp cupboard' });
        }
        return acts;
      }
    }),

    living_room: makeRoomMeta('living_room', 'assets/img/living_room.png', { w: 'kitchen', s: 'upper_landing' }, {
      desc: function (state) {
        var base = TS('rooms.living_room.descMain');
        var lines = Array.isArray(base) ? base.slice() : [String(base)];
        lines.push(!state.flags.stellaTaken ? T('rooms.living_room.descStellaPresent') : T('rooms.living_room.descStellaEmpty'));
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [
          { label: T('rooms.living_room.quick.talkWez'), cmd: 'talk wez' },
          { label: T('rooms.living_room.quick.talkJamie'), cmd: 'talk jamie' },
          { label: T('rooms.living_room.quick.examinePc'), cmd: 'examine pc' }
        ];
        if (!state.flags.stellaTaken) acts.unshift({ label: T('rooms.living_room.quick.takeStella'), cmd: 'take stella' });
        return acts;
      }
    }),

    upper_landing: makeRoomMeta('upper_landing', 'assets/img/upper_landing.png', {
      n: 'living_room', w: 'greenys_room', e: 'marcs_room', nw: 'bathroom', sw: 'toilet', s: 'lower_landing'
    }, {
      desc: function () { return T('rooms.upper_landing.descMain'); },
      quickActions: function () { return [{ label: T('rooms.upper_landing.quick.look'), cmd: 'look' }]; }
    }),

    greenys_room: makeRoomMeta('greenys_room', 'assets/img/greenys_room.png', { e: 'upper_landing' }, {
      desc: function (state) {
        var lines = [T('rooms.greenys_room.descMain')];
        if (!state.flags.duvetGiven && !state.flags.stellaGivenToGreeny) {
          lines.push(T('rooms.greenys_room.descNeedStella'));
        } else if (!state.flags.duvetGiven && state.flags.stellaGivenToGreeny) {
          lines.push(T('rooms.greenys_room.descReadyF1'));
        } else {
          lines.push(T('rooms.greenys_room.descDone'));
        }
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.greenys_room.quick.talkGreeny'), cmd: 'talk greeny' }];
        if (!state.flags.duvetGiven && state.flags.stellaGivenToGreeny) {
          acts.unshift({ label: T('rooms.greenys_room.quick.raceF1'), cmd: 'play f1' });
        } else if (!state.flags.duvetGiven && hasItem(state, 'stella')) {
          acts.unshift({ label: T('rooms.greenys_room.quick.giveStella'), cmd: 'give stella to greeny' });
        }
        return acts;
      }
    }),

    marcs_room: makeRoomMeta('marcs_room', 'assets/img/marcs_room.png', { w: 'upper_landing' }, {
      desc: function (state) {
        if (!state.flags.marcShaved) return T('rooms.marcs_room.descUnshaved');
        var fanLine = roomHasItem(state, 'marcs_room', 'fan') ? T('rooms.marcs_room.fanHere') : T('rooms.marcs_room.fanGone');
        return T('rooms.marcs_room.descShaved', { fanLine: fanLine });
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.marcs_room.quick.talkMarc'), cmd: 'talk marc' }];
        if (!state.flags.marcShaved && hasItem(state, 'clippers')) {
          acts.unshift({ label: T('rooms.marcs_room.quick.giveClippers'), cmd: 'give clippers to marc' });
        }
        if (state.flags.marcShaved && roomHasItem(state, 'marcs_room', 'fan')) {
          acts.unshift({ label: T('rooms.marcs_room.quick.takeFan'), cmd: 'take fan' });
        }
        return acts;
      }
    }),

    bathroom: makeRoomMeta('bathroom', 'assets/img/bathroom.png', { s: 'upper_landing', out: 'upper_landing' }, {
      desc: function (state) {
        var lines = [T('rooms.bathroom.descMain')];
        if (roomHasItem(state, 'bathroom', 'paracetamol')) lines.push(T('rooms.bathroom.descParacetamol'));
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.bathroom.quick.talkTom'), cmd: 'talk tom lindsay' }];
        if (roomHasItem(state, 'bathroom', 'paracetamol')) acts.push({ label: T('rooms.bathroom.quick.takeParacetamol'), cmd: 'take paracetamol' });
        if (!state.flags.bathWashUsed) acts.push({ label: T('rooms.bathroom.quick.washFace'), cmd: 'wash face' });
        if (!state.flags.bathTapUsed) acts.push({ label: T('rooms.bathroom.quick.drinkWater'), cmd: 'drink water' });
        return acts;
      }
    }),

    toilet: makeRoomMeta('toilet', 'assets/img/toilet.png', { n: 'upper_landing', out: 'upper_landing' }, {
      desc: function () { return T('rooms.toilet.descMain'); },
      quickActions: function () { return [{ label: T('rooms.toilet.quick.examineToilet'), cmd: 'examine toilet' }]; }
    }),

    lower_landing: makeRoomMeta('lower_landing', 'assets/img/lower_landing.png', {
      n: 'upper_landing', s: 'stus_room', w: 'seans_room', nw: 'shower', d: 'broomfield_road'
    }, {
      desc: function () { return T('rooms.lower_landing.descMain'); },
      quickActions: function () { return [{ label: T('rooms.lower_landing.quick.look'), cmd: 'look' }]; }
    }),

    shower: makeRoomMeta('shower', 'assets/img/shower.png', { s: 'lower_landing', out: 'lower_landing' }, {
      desc: function (state) {
        var lines = [T('rooms.shower.descMain')];
        if (!state.flags.openerTaken) lines.push(T('rooms.shower.descOpenerPresent'));
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.shower.quick.talkKim'), cmd: 'talk kim' }];
        if (!state.flags.openerTaken) acts.push({ label: T('rooms.shower.quick.takeOpener'), cmd: 'take opener' });
        return acts;
      }
    }),

    stus_room: makeRoomMeta('stus_room', 'assets/img/stus_room.png', { n: 'lower_landing' }, {
      desc: function (state) {
        var lines = [state.flags.stuWrenchGiven ? T('rooms.stus_room.descNoWrench') : T('rooms.stus_room.descMain')];
        if (state.runConfig.fiverHolder === 'stu' && !state.flags.fiverGiven) {
          lines.push(T('rooms.stus_room.descFiver'));
        }
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.stus_room.quick.talkStu'), cmd: 'talk stu' }];
        if (hasItem(state, 'highland_toffee') && !state.flags.stuWrenchGiven) {
          acts.unshift({ label: T('rooms.stus_room.quick.giveToffee'), cmd: 'give highland toffee to stu' });
        }
        return acts;
      }
    }),

    seans_room: makeRoomMeta('seans_room', 'assets/img/seans_room.png', { n: 'lower_landing' }, {
      desc: function (state) {
        var lines = [T('rooms.seans_room.descMain')];
        var here = state.roomItems.seans_room || [];
        if (here.length > 0) {
          var names = here.map(function (id) { return HANGOVER.ITEMS[id].name; });
          lines.push(T('rooms.seans_room.descInRoom', { items: names.join(', ') }));
        }
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.seans_room.quick.getInBed'), cmd: 'get in bed' }];
        if (hasItem(state, 'duvet')) acts.push({ label: T('rooms.seans_room.quick.putDuvet'), cmd: 'drop duvet' });
        if (hasItem(state, 'fan')) acts.push({ label: T('rooms.seans_room.quick.plugFan'), cmd: 'drop fan' });
        return acts;
      }
    }),

    broomfield_road: makeRoomMeta('broomfield_road', 'assets/img/broomfield_road.png', { u: 'lower_landing', e: 'outside_alcobox' }, {
      desc: function (state) {
        return state.flags && state.flags.danHasWrench
          ? T('rooms.broomfield_road.descDanWrench')
          : T('rooms.broomfield_road.descMain');
      },
      quickActions: function (state) {
        var acts = [
          { label: T('rooms.broomfield_road.quick.talkTony'), cmd: 'talk tony' },
          { label: T('rooms.broomfield_road.quick.talkDan'), cmd: 'talk dan' }
        ];
        if (hasItem(state, 'wrench') && !state.flags.danHasWrench) {
          acts.push({ label: T('rooms.broomfield_road.quick.giveWrench'), cmd: 'give wrench to dan' });
        }
        return acts;
      }
    }),

    outside_alcobox: makeRoomMeta('outside_alcobox', 'assets/img/alcobox_exterior.png', { w: 'broomfield_road', 'in': 'alcobox', e: 'outside_catch' }, {
      desc: function () { return T('rooms.outside_alcobox.descMain'); },
      quickActions: function () {
        return [
          { label: T('rooms.outside_alcobox.quick.enterAlcobox'), cmd: 'in' },
          { label: T('rooms.outside_alcobox.quick.talkJack'), cmd: 'talk little jack' }
        ];
      }
    }),

    alcobox: makeRoomMeta('alcobox', 'assets/img/alcobox_interior.png', { out: 'outside_alcobox' }, {
      desc: function (state) {
        var lines = [T('rooms.alcobox.descMain')];
        var shelf = [];
        if (!state.flags.poweradeBought) shelf.push(T('rooms.alcobox.shelfPowerade'));
        if (!state.flags.milkshakeBought) shelf.push(T('rooms.alcobox.shelfMilkshake'));
        if (!state.flags.shopHealBought) {
          var hk = state.runConfig.shopHealItem;
          shelf.push(T('rooms.alcobox.shelfHeal', { itemName: HANGOVER.ITEMS[hk].name }));
        }
        var chiller = shelf.length > 0
          ? T('rooms.alcobox.chillerStatus', { items: shelf.join(', ') })
          : T('rooms.alcobox.chillerEmpty');
        lines.push(T('rooms.alcobox.descTail', { chiller: chiller, money: state.money || 0 }));
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.alcobox.quick.talkJim'), cmd: 'talk jim' }];
        if (!state.flags.poweradeBought) acts.unshift({ label: T('rooms.alcobox.quick.buyPowerade'), cmd: 'buy powerade' });
        if (!state.flags.milkshakeBought) acts.push({ label: T('rooms.alcobox.quick.buyMilkshake'), cmd: 'buy milkshake' });
        if (!state.flags.shopHealBought) {
          var hk = state.runConfig.shopHealItem;
          acts.push({ label: T('rooms.alcobox.quick.buyHeal', { itemName: HANGOVER.ITEMS[hk].name }), cmd: 'buy ' + hk });
        }
        acts.push({ label: T('rooms.alcobox.quick.stepOutside'), cmd: 'out' });
        return acts;
      }
    }),

    outside_catch: makeRoomMeta('outside_catch', 'assets/img/catch_exterior.png', { w: 'outside_alcobox', 'in': 'catch_of_the_day', s: 'the_albany' }, {
      desc: function () { return T('rooms.outside_catch.descMain'); },
      quickActions: function () {
        return [
          { label: T('rooms.outside_catch.quick.enterCatch'), cmd: 'in' },
          { label: T('rooms.outside_catch.quick.crossAlbany'), cmd: 's' }
        ];
      }
    }),

    catch_of_the_day: makeRoomMeta('catch_of_the_day', 'assets/img/catch_interior.png', { out: 'outside_catch' }, {
      desc: function (state) {
        var lines = [T('rooms.catch_of_the_day.descMain')];
        var menu = [];
        if (!state.flags.chipsBought) menu.push(T('rooms.catch_of_the_day.menuChips'));
        if (!state.flags.breadBought) menu.push(T('rooms.catch_of_the_day.menuBread'));
        var avail = menu.length > 0
          ? T('rooms.catch_of_the_day.availPrefix', { items: menu.join(', ') })
          : T('rooms.catch_of_the_day.availEmpty');
        lines.push(T('rooms.catch_of_the_day.descTail', { avail: avail, money: state.money || 0 }));
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.catch_of_the_day.quick.talkBoss'), cmd: 'talk boss' }];
        if (!state.flags.breadBought) acts.unshift({ label: T('rooms.catch_of_the_day.quick.buyBread'), cmd: 'buy bread' });
        if (!state.flags.chipsBought) acts.push({ label: T('rooms.catch_of_the_day.quick.buyChips'), cmd: 'buy chips' });
        acts.push({ label: T('rooms.catch_of_the_day.quick.stepOutside'), cmd: 'out' });
        return acts;
      }
    }),

    the_albany: makeRoomMeta('the_albany', 'assets/img/the_albany.png', { n: 'outside_catch', out: 'outside_catch', e: 'albany_gents' }, {
      desc: function (state) {
        var lines = [T('rooms.the_albany.descMain')];
        var stg = state.flags.harveyStage || 0;
        if (!state.flags.harveyShaved) {
          if (stg >= 2) lines.push(T('rooms.the_albany.descHarveyStage2'));
          else if (stg >= 1) lines.push(T('rooms.the_albany.descHarveyStage1'));
          else lines.push(T('rooms.the_albany.descHarveyStage0'));
        } else {
          lines.push(T('rooms.the_albany.descHarveyShaved'));
        }
        lines.push(!state.flags.albanyFiverTaken ? T('rooms.the_albany.descFiverPresent') : T('rooms.the_albany.descFiverTaken'));
        return lines.join('\n\n');
      },
      quickActions: function (state) {
        var acts = [{ label: T('rooms.the_albany.quick.talkHarvey'), cmd: 'talk harvey' }];
        if (!state.flags.harveyShaved && (state.flags.harveyStage || 0) >= 2) {
          acts.unshift({ label: T('rooms.the_albany.quick.shaveHarvey'), cmd: 'shave harvey' });
        }
        if (!state.flags.albanyFiverTaken) acts.push({ label: T('rooms.the_albany.quick.grabFiver'), cmd: 'take fiver' });
        acts.push({ label: T('rooms.the_albany.quick.checkBooth'), cmd: 'talk cokeheads' });
        acts.push({ label: T('rooms.the_albany.quick.stepOutside'), cmd: 'out' });
        return acts;
      }
    }),

    albany_gents: makeRoomMeta('albany_gents', 'assets/img/albany_gents.png', { w: 'the_albany', out: 'the_albany' }, {
      desc: function (state) {
        if (state.flags.harveyShaved) return T('rooms.albany_gents.descShaved');
        if ((state.flags.harveyStage || 0) >= 2) return T('rooms.albany_gents.descReady');
        return T('rooms.albany_gents.descIdle');
      },
      quickActions: function (state) {
        var acts = [];
        if ((state.flags.harveyStage || 0) >= 2 && !state.flags.harveyShaved) {
          acts.push({ label: T('rooms.albany_gents.quick.shaveBalls'), cmd: 'shave harvey' });
        }
        if (!state.flags.albanyGentsTapUsed) {
          acts.push({ label: T('rooms.albany_gents.quick.drinkWater'), cmd: 'drink water' });
        }
        acts.push({ label: T('rooms.albany_gents.quick.stepOut'), cmd: 'out' });
        return acts;
      }
    })
  };

  HANGOVER.hasItem = hasItem;
  HANGOVER.roomHasItem = roomHasItem;
  HANGOVER.hasOrStaged = hasOrStaged;

  HANGOVER.getTomKayHint = function (state) {
    var idx = state.flags.tomHintCount || 0;
    state.flags.tomHintCount = idx + 1;
    var prefix = pickScriptLine('hints.signatures', idx);

    if (state.hp <= 30) {
      return T('hints.lowHp', { prefix: prefix });
    }

    if (!hasOrStaged(state, 'duvet')) {
      if (!state.flags.stellaGivenToGreeny && !hasItem(state, 'stella')) {
        return T('hints.duvetNeedStella', { prefix: prefix });
      }
      if (!state.flags.stellaGivenToGreeny) {
        return T('hints.duvetPlayF1', { prefix: prefix });
      }
      return T('hints.duvetRematch', { prefix: prefix });
    }

    if (!hasOrStaged(state, 'fan')) {
      if (!hasItem(state, 'clippers')) {
        return T('hints.fanNeedClippers', { prefix: prefix });
      }
      return T('hints.fanGiveClippers', { prefix: prefix });
    }

    if (!hasOrStaged(state, 'powerade')) {
      if ((state.money || 0) < 4) {
        var whoHint = !state.flags.fiverGiven
          ? (state.runConfig.fiverHolder === 'wez' ? T('hints.cashWez') : T('hints.cashStu'))
          : '';
        var sources = [];
        if (whoHint) sources.push(whoHint);
        if (!state.flags.tonyFiverGiven) sources.push(T('hints.cashTony'));
        if (!state.flags.albanyFiverTaken) sources.push(T('hints.cashAlbany'));
        if (sources.length) {
          return T('hints.cashForPowerade', {
            prefix: prefix,
            sources: sources.join(T('hints.cashJoinOr'))
          });
        }
      }
      return T('hints.buyPowerade', { prefix: prefix });
    }

    if (!hasOrStaged(state, 'beans_on_toast')) {
      var holdingAnyBeans = hasItem(state, 'beans') || hasItem(state, 'opened_beans') || hasItem(state, 'cooked_beans');
      if (!holdingAnyBeans && roomHasItem(state, 'kitchen', 'beans')) {
        return T('hints.beansTake', { prefix: prefix });
      }
      if (hasItem(state, 'beans')) {
        if (!hasItem(state, 'tin_opener')) {
          return T('hints.beansNeedOpener', { prefix: prefix });
        }
        return T('hints.beansOpenWithOpener', { prefix: prefix });
      }
      if (hasItem(state, 'opened_beans')) {
        return T('hints.beansCook', { prefix: prefix });
      }
      if (!hasItem(state, 'bread') && !state.flags.toastInToaster && !hasItem(state, 'toast')) {
        if ((state.money || 0) < 2) {
          return T('hints.beansNeedBreadCash', { prefix: prefix });
        }
        return T('hints.beansBuyBread', { prefix: prefix });
      }
      if (hasItem(state, 'bread')) {
        return T('hints.beansToastBread', { prefix: prefix });
      }
      if (state.flags.toastInToaster) {
        return T('hints.beansTakeToast', { prefix: prefix });
      }
      if (hasItem(state, 'cooked_beans') && hasItem(state, 'toast')) {
        return T('hints.beansCombine', { prefix: prefix });
      }
    }

    if (!hasOrStaged(state, 'mars_milkshake')) {
      if ((state.money || 0) >= 2 && !state.flags.milkshakeBought) {
        return T('hints.milkshakeHaveCash', { prefix: prefix });
      }
      if (!state.flags.milkshakeBought && (!state.flags.fiverGiven || !state.flags.albanyFiverTaken || !state.flags.tonyFiverGiven)) {
        var extraCash = !state.flags.fiverGiven
          ? T('hints.extraWezStu')
          : (!state.flags.tonyFiverGiven ? T('hints.extraTony') : T('hints.extraAlbany'));
        return T('hints.milkshakeNeedCash', { prefix: prefix, who: extraCash });
      }
    }

    return T('hints.goBed', { prefix: prefix });
  };
})();