(function () {
  'use strict';

  var HANGOVER = (window.HANGOVER = window.HANGOVER || {});

  var DIR_MAP = {
    n: 'n',
    north: 'n',
    s: 's',
    south: 's',
    e: 'e',
    east: 'e',
    w: 'w',
    west: 'w',
    nw: 'nw',
    northwest: 'nw',
    'north-west': 'nw',
    sw: 'sw',
    southwest: 'sw',
    'south-west': 'sw',
    u: 'u',
    up: 'u',
    upstairs: 'u',
    'up stairs': 'u',
    'up the stairs': 'u',
    'up staircase': 'u',
    'up the staircase': 'u',
    d: 'd',
    down: 'd',
    downstairs: 'd',
    'down stairs': 'd',
    'down the stairs': 'd',
    'down staircase': 'd',
    'down the staircase': 'd',
    out: 'out',
    exit: 'out',
    leave: 'out',
    back: 'out',
    'in': 'in',
    inside: 'in',
    enter: 'in'
  };

  var ROOM_ALIASES = {
    kitchen: 'kitchen',
    'living room': 'living_room',
    living: 'living_room',
    lounge: 'living_room',
    'upper landing': 'upper_landing',
    'north landing': 'upper_landing',
    'lower landing': 'lower_landing',
    'stairs landing': 'lower_landing',
    landing: 'landing_generic',
    hall: 'landing_generic',
    hallway: 'landing_generic',
    greeny: 'greenys_room',
    greenys: 'greenys_room',
    "greeny's": 'greenys_room',
    'greenys room': 'greenys_room',
    "greeny's room": 'greenys_room',
    marc: 'marcs_room',
    marcs: 'marcs_room',
    "marc's": 'marcs_room',
    'marcs room': 'marcs_room',
    "marc's room": 'marcs_room',
    bathroom: 'bathroom',
    bath: 'bathroom',
    toilet: 'toilet',
    wc: 'toilet',
    loo: 'toilet',
    bog: 'toilet',
    lavatory: 'toilet',
    shower: 'shower',
    'shower cubicle': 'shower',
    stu: 'stus_room',
    stus: 'stus_room',
    "stu's": 'stus_room',
    'stus room': 'stus_room',
    "stu's room": 'stus_room',
    sean: 'seans_room',
    seans: 'seans_room',
    "sean's": 'seans_room',
    'seans room': 'seans_room',
    "sean's room": 'seans_room',
    'my room': 'seans_room',
    bedroom: 'seans_room',
    outside: 'broomfield_road',
    street: 'broomfield_road',
    road: 'broomfield_road',
    broomfield: 'broomfield_road',
    'broomfield road': 'broomfield_road',
    '91a': 'broomfield_road',
    'front door': 'broomfield_road',
    stairs: 'stairs_generic',
    staircase: 'stairs_generic',
    'outside alcobox': 'outside_alcobox',
    'outside shop': 'outside_alcobox',
    'outside offie': 'outside_alcobox',
    alcobox: 'alcobox',
    'the alcobox': 'alcobox',
    'off licence': 'alcobox',
    'off-licence': 'alcobox',
    offie: 'alcobox',
    shop: 'alcobox',
    'corner shop': 'alcobox',
    cornershop: 'alcobox',
    'outside catch': 'outside_catch',
    'outside chippy': 'outside_catch',
    'outside catch of the day': 'outside_catch',
    'catch of the day': 'catch_of_the_day',
    catch: 'catch_of_the_day',
    chippy: 'catch_of_the_day',
    'chip shop': 'catch_of_the_day',
    'fish and chips': 'catch_of_the_day',
    albany: 'the_albany',
    'the albany': 'the_albany',
    pub: 'the_albany',
    boozer: 'the_albany',
    gents: 'albany_gents',
    'albany gents': 'albany_gents',
    'the gents': 'albany_gents',
    'pub gents': 'albany_gents',
    'pub toilets': 'albany_gents',
    'pub bog': 'albany_gents',
    mens: 'albany_gents'
  };

  var STOP_WORDS = {
    the: true,
    a: true,
    an: true,
    my: true,
    some: true,
    at: true,
    to: true,
    in: true,
    into: true,
    on: true,
    onto: true,
    with: true,
    up: true,
    about: true,
    for: true,
    of: true,
    from: true,
    please: true
  };

  var SWEARS = ['fuck', 'bollocks', 'wanker', 'cunt', 'bellend', 'arsehole', 'tosser', 'dickhead', 'twat'];

  function cleanRaw(input) {
    return String(input || '')
      .toLowerCase()
      .replace(/[?!.,;:"£]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripFillers(str) {
    if (!str) return '';
    return str
      .split(' ')
      .filter(function (w) {
        return w && !STOP_WORDS[w];
      })
      .join(' ');
  }

  function parseCommand(input) {
    var raw = cleanRaw(input);
    if (!raw) {
      return { verb: 'empty', raw: '' };
    }

    // Numeric interactive dialog options (1..99)
    if (/^[1-9]\d*$/.test(raw)) {
      return { verb: 'dialog_choice', index: parseInt(raw, 10) - 1, raw: raw };
    }

    if (/^(bye|goodbye|cancel|nevermind|never mind)$/.test(raw)) {
      return { verb: 'dialog_leave', raw: raw };
    }

    // Immediate Bed / Cure phrases
    if (
      /^(get in bed|go to bed|get into bed|climb into bed|lie in bed|lie down|tuck in|tuck up|tuck self in|cure hangover|cure|sleep|bedtime|sleep in bed)$/.test(
        raw
      )
    ) {
      return { verb: 'bed', raw: raw };
    }

    // Direct Pig Easter Egg
    if (/^(oink|oink oink|pig|big fat pig|snort)$/.test(raw)) {
      return { verb: 'pig_call', raw: raw };
    }

    // Gladiator / Estonia / West Brom jokes
    if (/^(gladiator|maximus|are you not entertained|russell crowe)$/.test(raw)) {
      return { verb: 'gladiator', raw: raw };
    }
    if (/^(estonia|estonian|tallinn)$/.test(raw)) {
      return { verb: 'estonia', raw: raw };
    }
    if (/^(west brom|west bromwich|albion|baggies|boing boing)$/.test(raw)) {
      return { verb: 'west_brom', raw: raw };
    }

    // Swearing
    for (var s = 0; s < SWEARS.length; s++) {
      if (raw === SWEARS[s] || raw.indexOf(SWEARS[s] + ' ') === 0) {
        return { verb: 'swear', raw: raw };
      }
    }

    // Single direction
    if (DIR_MAP[raw]) {
      return { verb: 'go', dir: DIR_MAP[raw], raw: raw };
    }

    // Direct room name typed without "go"
    if (ROOM_ALIASES[raw]) {
      return { verb: 'go_room', target: ROOM_ALIASES[raw], raw: raw };
    }

    // Single-word or fixed meta commands
    if (/^(l|look|look around)$/.test(raw)) return { verb: 'look', raw: raw };
    if (
      /^(i|inv|inventory|items|bag|pockets|stuff)$/.test(raw) ||
      /^(check|look|look at|look in|look inside|examine|inspect|search|show|list|view|open|see|my)\s+(?:at\s+|in\s+|inside\s+)?(?:my\s+)?(inv|inventory|items|item|pockets|pocket|bag|stuff|belongings|gear)$/.test(
        raw
      ) ||
      /^(what am i carrying|what do i have|what have i got|whats in my pockets|what is in my pockets|whats in my bag|what is in my bag|carrying)$/.test(
        raw
      )
    ) {
      return { verb: 'inventory', raw: raw };
    }
    if (/^(text speed|speed|typing speed|type speed|toggle text speed|change text speed)$/.test(raw)) {
      return { verb: 'text_speed', raw: raw };
    }
    if (/^(look|check|search|inspect|examine|peek)\s+behind\s+(?:tom|tom lindsay|lindsay|slug|him)$/.test(raw)) {
      return { verb: 'search_behind_tom', raw: raw };
    }
    if (/^(help|\?|commands|info)$/.test(raw)) return { verb: 'help', raw: raw };
    if (/^(exits|where|doors)$/.test(raw)) return { verb: 'exits', raw: raw };
    if (/^(map|floorplan|plan|minimap|mini map|toggle minimap|hide minimap|show minimap)$/.test(raw)) return { verb: 'minimap', raw: raw };
    if (/^(pic|picture|image|show picture|hide picture|toggle picture)$/.test(raw)) {
      return { verb: 'picture', raw: raw };
    }
    if (/^(fullscreen|full screen|fs|toggle fullscreen)$/.test(raw)) {
      return { verb: 'fullscreen', raw: raw };
    }
    if (/^(save|save game)$/.test(raw)) return { verb: 'save', raw: raw };
    if (/^(restore|load|load game)$/.test(raw)) return { verb: 'restore', raw: raw };
    if (/^(undo)$/.test(raw)) return { verb: 'undo', raw: raw };
    if (/^(restart|reset|new game|play again|quit|exit to title)$/.test(raw)) return { verb: 'restart', raw: raw };
    if (/^(score|points|status|time|clock|hp|health|stats)$/.test(raw)) return { verb: 'score', raw: raw };
    if (/^(sound|audio|mute|unmute|toggle sound)$/.test(raw)) return { verb: 'sound', raw: raw };
    if (/^(music|toggle music)$/.test(raw)) return { verb: 'music', raw: raw };
    if (/^(sfx|fx|effects|toggle sfx)$/.test(raw)) return { verb: 'sfx', raw: raw };
    if (/^(z|wait)$/.test(raw)) return { verb: 'wait', raw: raw };
    if (/^(water|drink water|drink tap|use tap|tap water)$/.test(raw)) return { verb: 'heal_water', raw: raw };
    if (/^(wash|wash face|splash|splash face)$/.test(raw)) return { verb: 'heal_wash', raw: raw };

    // Tom Kay SMS Hints & Ste (Australia) Mobile Call
    if (
      /^(call ste|phone ste|ring ste|text ste|sms ste|talk ste|talk to ste|australia|call australia|message ste)$/.test(
        raw
      )
    ) {
      return { verb: 'call_ste', raw: raw };
    }
    if (
      /^(text tom|text tom kay|sms tom|sms|hint|hints|text|call tom|message tom|ask tom|ask tom kay|use phone|use mobile|phone tom|check phone|check mobile)$/.test(
        raw
      )
    ) {
      return { verb: 'hint', raw: raw };
    }
    if (/^(shave|shave harvey|shave balls|shave harveys balls|trim|trim harvey|help harvey|use clippers on harvey)$/.test(raw)) {
      return { verb: 'shave_harvey', raw: raw };
    }

    // Special multi-word hazard shortcuts
    if (/^(pee|piss|wee|poo|shit|use toilet|use loo|use wc|sit|sit on toilet|sit toilet|sit down)$/.test(raw)) {
      return { verb: 'toilet_use', raw: raw };
    }
    if (/^(inhale|breathe|breathe in|breathe deeply|take deep breath|sniff pads|smell pads)$/.test(raw)) {
      return { verb: 'inhale', raw: raw };
    }
    if (/^(smell|sniff)/.test(raw)) {
      return { verb: 'smell', target: stripFillers(raw.replace(/^(smell|sniff)\s*/, '')), raw: raw };
    }
    if (/^(cocaine|do cocaine|do line|sniff line|snort line|rail|do rail)$/.test(raw)) {
      return { verb: 'play', target: 'table football', raw: raw };
    }
    if (/^(f1|xbox|xbox 360|race|race greeny|play f1|play xbox|f1 2010|driving game)$/.test(raw)) {
      return { verb: 'play', target: 'f1', raw: raw };
    }
    if (/^(pull ring ?pull|pull ring|pull tab|pull the ring ?pull|pull the tab)$/.test(raw)) {
      return { verb: 'open', target: 'beans', raw: raw };
    }

    var words = raw.split(' ');
    var first = words[0];
    var rest = words.slice(1).join(' ');

    // "go <dir|room>" / "walk <dir|room>" / "enter <room>" / "climb <stairs>"
    if (first === 'go' || first === 'walk' || first === 'move' || first === 'head' || first === 'enter' || first === 'run' || first === 'climb') {
      if (DIR_MAP[rest]) return { verb: 'go', dir: DIR_MAP[rest], raw: raw };
      var cleanTarget = rest.replace(/^(to|into|in|inside|onto|on|through|the|up to|down to)\s+/g, '').trim();
      cleanTarget = stripFillers(cleanTarget) || rest;
      if (DIR_MAP[cleanTarget]) return { verb: 'go', dir: DIR_MAP[cleanTarget], raw: raw };
      if (ROOM_ALIASES[rest]) return { verb: 'go_room', target: ROOM_ALIASES[rest], raw: raw };
      if (ROOM_ALIASES[cleanTarget]) return { verb: 'go_room', target: ROOM_ALIASES[cleanTarget], raw: raw };
      if (rest.indexOf('bed') !== -1) return { verb: 'bed', raw: raw };
      return { verb: 'go_unknown', target: rest, raw: raw };
    }

    // "give X to Y" or "give Y X"
    if (first === 'give' || first === 'hand' || first === 'offer' || first === 'bribe') {
      var giveMatch = rest.match(/^(.+?)\s+to\s+(.+)$/);
      if (giveMatch) {
        return {
          verb: 'give',
          obj: stripFillers(giveMatch[1]),
          target: stripFillers(giveMatch[2]),
          raw: raw
        };
      }
      // Check "give <npc> <item>"
      var gWords = stripFillers(rest).split(' ');
      if (gWords.length >= 2) {
        return {
          verb: 'give_ambig',
          parts: gWords,
          rest: stripFillers(rest),
          raw: raw
        };
      }
      return { verb: 'give', obj: stripFillers(rest), target: '', raw: raw };
    }

    // "combine X and/with/on Y" / "pour X on/over Y" / "mix X with Y"
    if (first === 'combine' || first === 'mix' || first === 'pour' || first === 'add' || first === 'spread' || first === 'tip' || first === 'assemble' || first === 'plate') {
      var combMatch = rest.match(/^(.+?)\s+(?:and|with|on|onto|over|to|into)\s+(.+)$/);
      if (combMatch) {
        return {
          verb: 'combine',
          obj: stripFillers(combMatch[1]) || combMatch[1],
          target: stripFillers(combMatch[2]) || combMatch[2],
          raw: raw
        };
      }
      return { verb: 'combine', obj: stripFillers(rest) || rest, target: '', raw: raw };
    }

    // "use X on/in/with Y" / "put X in/on Y"
    if (first === 'use' || first === 'plug' || first === 'put') {
      var useMatch = rest.match(/^(.+?)\s+(?:on|onto|over|in|into|with|to)\s+(.+)$/);
      if (useMatch) {
        return {
          verb: 'use',
          obj: stripFillers(useMatch[1]) || useMatch[1],
          target: stripFillers(useMatch[2]) || useMatch[2],
          raw: raw
        };
      }
      return { verb: 'use', obj: stripFillers(rest), target: '', raw: raw };
    }

    // "ask X about Y" / "talk to X"
    if (first === 'talk' || first === 'speak' || first === 'chat' || first === 'ask' || first === 'tell') {
      var askMatch = rest.match(/^(.+?)\s+(?:about|for)\s+(.+)$/);
      if (askMatch) {
        return {
          verb: 'talk',
          target: stripFillers(askMatch[1]),
          topic: stripFillers(askMatch[2]),
          raw: raw
        };
      }
      return { verb: 'talk', target: stripFillers(rest), topic: '', raw: raw };
    }

    // "examine X" / "look at X"
    if (first === 'x' || first === 'examine' || first === 'inspect' || first === 'read' || first === 'check' || first === 'search') {
      return { verb: 'examine', target: stripFillers(rest) || rest, raw: raw };
    }
    if (first === 'look') {
      if (!rest) return { verb: 'look', raw: raw };
      return { verb: 'examine', target: stripFillers(rest) || rest, raw: raw };
    }

    // "take X" / "get X" / "grab X" / "pick up X" / "accept X"
    if (first === 'take' || first === 'get' || first === 'grab' || first === 'collect' || first === 'nick' || first === 'accept' || first === 'pick') {
      var tTarget = stripFillers(rest);
      if (tTarget === 'bed') return { verb: 'bed', raw: raw };
      return { verb: 'take', target: tTarget || rest, raw: raw };
    }

    // "place/set X in/on Y" -> use; otherwise "drop X" / "leave X" / "place X"
    if (first === 'drop' || first === 'leave' || first === 'place' || first === 'set') {
      if (first === 'place' || first === 'set') {
        var placeMatch = rest.match(/^(.+?)\s+(?:on|onto|over|in|into|with|to)\s+(.+)$/);
        if (placeMatch) {
          return {
            verb: 'use',
            obj: stripFillers(placeMatch[1]) || placeMatch[1],
            target: stripFillers(placeMatch[2]) || placeMatch[2],
            raw: raw
          };
        }
      }
      return { verb: 'drop', target: stripFillers(rest) || rest, raw: raw };
    }

    // "open X with Y" / "open X"
    if (first === 'open') {
      var openWithMatch = rest.match(/^(.+?)\s+(?:with|using)\s+(.+)$/);
      if (openWithMatch) {
        return {
          verb: 'open_with',
          obj: stripFillers(openWithMatch[1]) || openWithMatch[1],
          tool: stripFillers(openWithMatch[2]) || openWithMatch[2],
          raw: raw
        };
      }
      return { verb: 'open', target: stripFillers(rest) || rest, raw: raw };
    }

    // "close X" / "shut X"
    if (first === 'close' || first === 'shut') {
      return { verb: 'close', target: stripFillers(rest) || rest, raw: raw };
    }

    // "toast X"
    if (first === 'toast') {
      return { verb: 'toast', target: stripFillers(rest) || rest, raw: raw };
    }

    // "make X" / "cook X (on hob / in pan / in microwave)" / "heat X" / "microwave X"
    if (first === 'make' || first === 'cook' || first === 'heat' || first === 'warm' || first === 'microwave' || first === 'boil' || first === 'simmer' || first === 'nuke' || first === 'prepare') {
      var cookLocMatch = rest.match(/^(.+?)\s+(?:on|onto|over|in|into)\s+(.+)$/);
      if (cookLocMatch && first !== 'make' && first !== 'prepare') {
        return {
          verb: 'cook',
          verbWord: first,
          obj: stripFillers(cookLocMatch[1]) || cookLocMatch[1],
          appliance: stripFillers(cookLocMatch[2]) || cookLocMatch[2],
          target: stripFillers(rest) || rest,
          raw: raw
        };
      }
      return {
        verb: 'cook',
        verbWord: first,
        obj: stripFillers(rest) || rest,
        appliance: (first === 'microwave' || first === 'nuke') ? 'microwave' : '',
        target: stripFillers(rest) || rest,
        raw: raw
      };
    }

    // "buy X" / "purchase X" / "pay X"
    if (first === 'buy' || first === 'purchase' || first === 'pay') {
      return { verb: 'buy', target: stripFillers(rest) || rest, raw: raw };
    }

    // "steal X" / "shoplift"
    if (first === 'steal' || first === 'shoplift' || first === 'rob' || first === 'swipe' || first === 'pocket') {
      return { verb: 'steal', target: stripFillers(rest) || rest, raw: raw };
    }

    // "play X"
    if (first === 'play') {
      return { verb: 'play', target: stripFillers(rest) || rest, raw: raw };
    }

    // "click X"
    if (first === 'click' || first === 'browse') {
      return { verb: 'click', target: stripFillers(rest) || rest, raw: raw };
    }

    // "drink X"
    if (first === 'drink' || first === 'sip' || first === 'swallow' || first === 'chug' || first === 'down') {
      return { verb: 'drink', target: stripFillers(rest) || rest, raw: raw };
    }

    // "eat X"
    if (first === 'eat' || first === 'scoff' || first === 'chew' || first === 'bite') {
      return { verb: 'eat', target: stripFillers(rest) || rest, raw: raw };
    }

    // "touch X" / "poke X" / "kiss X" / "hug X" / "jab X"
    if (first === 'touch' || first === 'poke' || first === 'prod' || first === 'hug' || first === 'kiss' || first === 'jab' || first === 'fix' || first === 'knife' || first === 'fork') {
      return { verb: 'touch', verbWord: first, target: stripFillers(rest) || rest, raw: raw };
    }

    // "trust X"
    if (first === 'trust') {
      return { verb: 'trust', target: stripFillers(rest) || rest, raw: raw };
    }

    return { verb: 'unknown', raw: raw };
  }

  HANGOVER.parseCommand = parseCommand;
  HANGOVER.ROOM_ALIASES = ROOM_ALIASES;
})();