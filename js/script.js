/* ==========================================================================
   POORLY TROTTER — MASTER EDITABLE GAME SCRIPT
   ==========================================================================
   Edit any dialogue line, item name, room description, hint, or button label
   between the quotes below, save the file, and refresh your browser.

   TIPS FOR EDITING:
   1. Leave key names on the left of the colon untouched (e.g. "title":).
   2. Keep words inside {curly braces} like {hp} or {money} intact so live
      numbers and names still get filled in automatically.
   3. Avoid unescaped double quotes inside "..." lines (use \" or single ').
   4. To hide ANY NPC chat option: add "hidden": true inside that topic,
      set its "label" to "", or delete the topic block.
   ========================================================================== */

window.POORLY_TROTTER_SCRIPT = {
  "meta": {
    "pageTitle": "Poorly Trotter — The Tale of the HQ Hangover",
    "title": "POORLY TROTTER",
    "subtitle": "The Tale of the HQ Hangover",
    "byline": "",
    "introBanner": "POORLY TROTTER - The Tale of the HQ Hangover",
    "introText": [
      "A text adventure by TKBum",
      "You wake on the floor of the Kitchen in HQ."
    ]
  },
  "ui": {
    "titleScreen": {
      "newGame": "[New Game]",
      "continueGame": "[Continue]",
      "soundOn": "[Sound: Enabled]",
      "soundOff": "[Sound: Dis-enabled]",
      "fullscreenOn": "[Full Screen]",
      "fullscreenOff": "[Full Screen]",
      "foot": "A text adventure by TKBum"
    },
    "topBar": {
      "hpLabel": "HP",
      "cash": "£{money}",
      "ripLoc": "R.I.P. BIG FAT PIG",
      "ripClock": "R.I.P."
    },
    "minimapTags": {
      "broomfield_road": "ROAD",
      "outside_alcobox": "ROAD",
      "alcobox": "SHOP",
      "outside_catch": "ROAD",
      "catch_of_the_day": "CHIP",
      "the_albany": "PUB",
      "albany_gents": "WC"
    },
    "cutscene": {
      "skipBtn": "SKIP"
    },
    "menus": {
      "tabFiles": "File",
      "tabActions": "Actions",
      "tabGoodies": "Other Stuff",
      "undo": "Undo",
      "save": "Save",
      "loadGame": "Load",
      "exitToTitle": "Exit",
      "musicOn": "Music: Enabled",
      "musicOff": "Music: Dis-enabled",
      "sfxOn": "SFX: Enabled",
      "sfxOff": "SFX: Dis-enabled",
      "exit": "Exit",
      "look": "Look",
      "inventory": "Inventory",
      "useParacetamol": "Use Paracetamol",
      "eatReadySalted": "Eat Crisps",
      "textTom": "Text Tom",
      "checkPockets": "Check Phone",
      "callSte": "Call Ste",
      "score": "HP / Score / Time",
      "fullscreenOn": "Full Screen",
      "fullscreenOff": "Full Screen",
      "help": "Help",
      "textSpeedSlow": "Text Speed: Slow",
      "textSpeedMedium": "Text Speed: Medium",
      "textSpeedFast": "Text Speed: Fast"
    },
    "exits": {
      "label": "EXITS:",
      "ripLabel": "R.I.P.:",
      "curedLabel": "CURED:",
      "exitBtn": "Exit"
    },
    "chat": {
      "closeSms": "Close SMS [Enter]",
      "dismissAlert": "Dismiss [Enter]",
      "tomSmsSpeaker": "TOM KAY [WhatsApp]",
      "stePhoneSpeaker": "STE [WhatsApp]",
      "tonyFuriousSpeaker": "TONY [FURIOUS]"
    },
    "slotModal": {
      "saveTitle": "SAVE GAME",
      "loadTitle": "CONTINUE GAME",
      "closeBtn": "[X CANCEL]",
      "saveFoot": "",
      "loadFoot": "SELECT A SAVED SLOT TO RESUME FROM",
      "slotLabel": "SLOT {n}",
      "emptyTag": "EMPTY",
      "emptyThumb": "[EMPTY]",
      "noSaveData": "NO SAVE DATA",
      "clickToSave": "Click below to save here.",
      "saveInGameHint": "Save in-game to fill slot.",
      "overwriteBtn": "[OVERWRITE SLOT {n}]",
      "saveBtn": "[SAVE SLOT {n}]",
      "loadBtn": "[LOAD SLOT {n}]",
      "hpPct": "HP: {hp}/{maxHp} | {pct}%",
      "clockLine": "CLOCK: {clock}",
      "savedLine": "SAVED: {date}",
      "justNow": "JUST NOW",
      "savedFallback": "SAVED",
      "months": [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec"
      ],
      "altScreen": "Slot {n} screen"
    },
    "endingCaptions": [
      "POORLY TROTTER : HANGOVER 0% CURED!",
      "BEANS + POWERADE + FAN + DUVET = BEST BLOKE IN THE WORLD",
      "FUCK THE NEIGHBOURS"
    ],
    "miniScore": {
      "header": "SEAN TURNER : POCKET STATUS",
      "meta": "{clock}  £{money}",
      "hpRow": "HP {hp}/{maxHp}",
      "scoreRow": "SCORE {score}/100",
      "inlineSummary": "HP: {hp}/{maxHp}  |  SCORE: {total}/100  |  TIME: {clock}  |  CASH: £{money}",
      "tags": {
        "fan": "FAN",
        "duvet": "DUVET",
        "powerade": "PWRADE",
        "beans": "BEANS",
        "milkshake": "MARS+"
      }
    },
    "report": {
      "headerDead": "=== POORLY TROTTER: GAME OVER BREAKDOWN ===",
      "headerWin": "=== POORLY TROTTER: FINAL BREAKDOWN ===",
      "titleDead": "R.I.P. BIG FAT PIG",
      "titleWin": "HANGOVER CURED!",
      "brandDead": "POST-MORTEM",
      "brandWin": "BY TKBum",
      "deadBanner": "DECEASED: SEAN TURNER",
      "deadAlt": "Deceased Sean Pig Portrait",
      "kitTitle": "HANGOVER CURE KIT",
      "overallGrade": "OVERALL GRADE",
      "ptsSuffix": "{pts}/100 PTS",
      "trophyAlt": "Trophy",
      "pigStampAlt": "Porky Stamp",
      "badgeFallbackAlt": "Result",
      "tagOk": "OK",
      "tagNo": "NO",
      "tagOpt": "OPT",
      "tagBonus": "+25",
      "bonusNote": " (+{bonus} Mars Milkshake Bonus)",
      "incidentSingular": "incident",
      "incidentPlural": "incidents",
      "defaultEpitaph": "R.I.P. BIG FAT PIG",
      "grid": {
        "completion": "COMPLETION",
        "gameScore": "GAME SCORE",
        "endHealth": "END HEALTH",
        "realTime": "REAL TIME",
        "clockMoves": "CLOCK/MOVES",
        "dmgTaken": "DMG TAKEN",
        "hpHealed": "HP HEALED",
        "lowestHp": "LOWEST HP",
        "pigDeaths": "PIG DEATHS",
        "roomsSeen": "ROOMS SEEN",
        "castSms": "CAST / SMS"
      },
      "plainLines": [
        "{header}",
        "OVERALL RATING : {grade} ({verdict})",
        "COMPLETION     : {completionPct}%",
        "SCORE          : {totalScore}/100{bonusNote}",
        "TIME TAKEN     : {elapsedText} ({moves} moves, ended {clock})",
        "HEALTH         : {hp}/{maxHp} HP (Lowest: {lowestHp} HP)",
        "DAMAGE TAKEN   : {dmgTaken} HP across {dmgEvents} {incidentWord}",
        "HP RECOVERED   : +{totalHealed} HP",
        "PIG DEATHS     : {deaths}",
        "ROOMS VISITED  : {roomsVisited}/{totalRooms}",
        "CAST SPOKEN TO : {castSpoken}/{totalCast}",
        "TOM KAY HINTS  : {hintsUsed}"
      ],
      "verdicts": {
        "A+": "Flawless Victory - Top Score - Top Bollocks.",
        "A": "Heroic recovery. Almost a perfect score but not quite perfect enough for a perfect score.",
        "B": "Solid score. Still a bit rough but recovered enough for a wank under the sheets.",
        "C": "Passable survival, nothing a big fat curry for dinner won't fix",
        "D": "Barely limped back under the duvet, bit of a shit result really pal.",
        "E": "Dragged yourself over the line smelling faintly of stale wank - must try harder.",
        "F": "Absolute tosh attempt. You feel worse than when you woke up. Wanker."
      },
      "kit": {
        "fan": "FAN",
        "duvet": "DUVET",
        "powerade": "PWRADE",
        "beans": "BEANS",
        "milkshake": "MARS"
      }
    }
  },
  "cutscenes": {
    "intro": [
      {
        "title": "SUNDAY MORNING",
        "caption": "You are Sean Turner. You wake on the broken HQ kitchen tiles with zero memory of the previous night."
      },
      {
        "title": "TOSH HEAD",
        "caption": "Ugh... your skull feels like it's been arsehole shagged."
      },
      {
        "title": "WHAT TO DO?",
        "caption": "You haul yourself upright and try to devise a plan for recovery."
      },
      {
        "title": "THE HANGOVER CURE",
        "caption": "Four essentials are needed: Fan, Duvet, Powerade, and Beans on Toast."
      }
    ],
    "outro": [
      {
        "title": "SEAN'S ROOM : RECOVERY",
        "caption": "Fan on setting 3. Duvet hauled snugly right up to your chinny-chin-chin."
      },
      {
        "title": "SEAN'S ROOM : HYDRATION",
        "caption": "Sucking that Powerade like you're sucking a teat"
      },
      {
        "title": "SEAN'S ROOM : BEANS ON TOAST",
        "caption": "Full Fat Heinz beans on extra thick toast. Food of the Gods."
      },
      {
        "title": "HANGOVER : CURED!",
        "caption": "Mission Accomplished. In 14 short hours this hangover will be a thing of the past."
      }
    ]
  },
  "minigames": {
    "common": {
      "startBtn": "[START]",
      "leftBtn": "<<< LEFT (A/TAP)",
      "rightBtn": "RIGHT (D/TAP) >>>",
      "bailBtn": "[BAIL]",
      "readyPlaceholder": "Click Start",
      "ripExitTitle": "R.I.P. BIG FAT PIG",
      "returningTitle": "RETURNING"
    },
    "harvey_shave": {
      "enterTitle": "THE ALBANY : THE GENTS",
      "hudTemplate": "HAIRS:{shaved}/{total}  NICKS:{nicks}  HP:{hp}",
      "gateTitle": "HARVEY'S TRIM",
      "gateL1": "Shave all 12 hairs. Don't nick Harvey.",
      "gateL2": "",
      "gateL3": "",
      "activePlaceholder": "Move clippers over hairs, avoid Harvey...",
      "trimmedFlash": "TRIMMED {shaved}/{total}!",
      "powText": "POW!",
      "shaftQuote": "\"OI! WATCH THE SHAFT!\" -10 HP",
      "ballQuotes": [
        "\"OW! WATCH IT!\" -10 HP",
        "\"MIND THE BOLLOCKS!\" -10 HP",
        "\"CAREFUL WITH THOSE!\" -10 HP",
        "\"EASY DOWN THERE!\" -10 HP"
      ],
      "leadInText": "Harvey paces nervously in The Albany Gents clutching the BaByliss clippers.\n[ACTION SCENE: Shave all 12 spindly hairs off his wobbling balls — DO NOT nick him!]",
      "winText": "SURGICAL PRECISION IN THE ALBANY GENTS! You trim every last spindly hair cleanly away without damaging the shaft or satchel too badly. Harvey lets out a trembling sigh of relief and presses the heavy-duty BaByliss clippers into your palm.\n[Taken: Hair Clippers]",
      "bailText": "You click off the buzzing clippers while Harvey grabs a bar ice pack. Type SHAVE HARVEY to try again."
    },
    "f1_greeny": {
      "enterTitle": "F1 2010",
      "hudTemplate": "F1 2010  LAP:{lap}/3 ({pct}%)  CRASH:{hits}/{maxHits}",
      "canvasSpeed": "SPD {mph} MPH",
      "canvasLap": "LAP {lap}/3",
      "canvasPct": "{pct}%",
      "gateTitle": "F1 2010: SILVERSTONE",
      "gateL1": "Steer left or right to dodge cars.",
      "gateL2": "",
      "gateL3": "",
      "activePlaceholder": "Steer with keys or tapping screen",
      "shuntFlash": "SHUNT! {hits}/3",
      "rematchLeadIn": "[ACTION SCENE: XBOX 360 F1 — Steer LEFT/RIGHT (or tap sides) to dodge cars and win your duvet]",
      "winText": "CHEQUERED FLAG AT SILVERSTONE! You dive inside Greeny at the final corner and win. He tugs the hem of his shirt down muttering \"Hope he dies in a fire\" and shoves your duvet off the bare mattress.\n[Taken: Thick Duvet]",
      "crashText": "Greeny wins and keeps the duvet... Type PLAY F1 for a rematch."
    },
    "kitchen_toast": {
      "enterTitle": "HQ KITCHEN : BEANS CRISIS",
      "hudTemplate": "BEANS:{hits}/{needed}  FAG BUTTS:{badHits}/{maxBadHits}  TIME:{sec}s",
      "gateTitle": "DROPPED BEANS",
      "gateL1": "Click 8 flying beans. Avoid the fag butts.",
      "gateL2": "",
      "gateL3": "",
      "activePlaceholder": "Click the beans, avoid the fags",
      "beanFlash": "BEAN {hits}/{needed}!",
      "fagFlash": "FAG BUTT! {badHits}/{maxBadHits}",
      "leadInText": "You tip the steaming Heinz beans toward your golden toast, then your shaky hungover hands slip! Baked beans fly everywhere across the kitchen counter!\n[ACTION SCENE: Catch 8 flying beans and avoid the fags]",
      "winText": "You catch 8 flying baked beans cleanly onto the golden toast and avoid most of the fags.\n[Taken: Plate of Beans on Toast]",
      "failText": "You shat it! You'll have to try again lad."
    }
  },
  "hazards": {
    "tony_crisps": {
      "title": "SMOKY BACON RECKONING",
      "epitaph": "R.I.P. BIG FAT PIG - SLAIN BY MULTIPACK LAW",
      "hitText": "You crack open the sealed Smoky Bacon multipack. Somewhere off in the distance, Tony's radar pings. He sprints up in his West Brom shirt, slaps the bag out of your hand, and clips you round the ear (-40 HP). \"THERE'S AN OPEN BAG RIGHT THERE!\"",
      "fatalText": "You crack open the sealed Smoky Bacon multipack. Tony storms upstairs in his West Brom shirt, roars \"GREEDY PIG!\", and force-feeds you all six packets until you ascend in pork-flavoured dust."
    },
    "jamie_foosball": {
      "title": "PARATROOPER FOOSBALL",
      "epitaph": "R.I.P. BIG FAT PIG - FIVE-BARRED IN COVENTRY",
      "hitText": "\"YES, PIGGY!\" Found bellows, smashes the ball so hard it bounces out the table and clocks you right in the eye (-35 HP).",
      "fatalText": "\"YES, PIGGY! WINNER RAILS A LINE!\" You manage to win 3-2 but then remember what the prize is... Found grabs you by the scruff of the neck and forces a fat line up your snout, causing you to have an enormous heart attack and also a stroke as well."
    },
    "estonian_malware": {
      "title": "ESTONIAN POP-UP SURGE",
      "epitaph": "R.I.P. BIG FAT PIG - UPLOADED TO TARTU",
      "hitText": "You click \"HOT ESTONIAN SINGLES\". Four hundred malware windows pop up, and the flashing colours cause your headache to kick up a notch (-30 HP).",
      "fatalText": "You click the flashing banner. So many virus windows pop up, it causes the PC to explode. The explosion ruptures a local gas main and destroys 24 properties on Broomfield Road. 74 confirmed dead, 112 seriously injured"
    },
    "beer_pong_swill": {
      "title": "STALE BEER PONG SWILL",
      "epitaph": "R.I.P. BIG FAT PIG - KILLED BY FLAT CARLING",
      "hitText": "You knock back a red plastic cup. Flat Carling, soggy ash, and fermented pork-scratching sediment churn your stomach into knots (-25 HP).",
      "fatalText": "You drain a warm red cup packed with soggy fag ends and fermented Mr Porky sediment. Your skin turns gammon pink and you keel over beside the sofa."
    },
    "toilet_ubend": {
      "title": "ARCTIC CISTERN SHOCK",
      "epitaph": "R.I.P. BIG FAT PIG - LOST IN THE U-BEND",
      "hitText": "You sit on the freezing WC. Your low-hanging testicles plunge two inches into icy cistern water! You bolt upright cracking your skull on the towel rail (-30 HP).",
      "fatalText": "Your low-hanging testicles dip straight into the freezing bowl. Full-body cringing triggers a catastrophic U-bend vacuum that slurps you into the Pork-Pie Sewers."
    },
    "greeny_hard_work": {
      "title": "BOUQUET OF \"HARD WORK\"",
      "epitaph": "R.I.P. BIG FAT PIG - SMOKED LIKE GAMMON",
      "hitText": "You take a deep breath over Greeny's goalie pads. Damp shin-guard vapour sears your lungs while Greeny tugs his shirt down muttering, \"Hope he dies in a fire\" (-30 HP).",
      "fatalText": "One heroic lungful above Greeny's hockey pads instantly causes you to become deceased"
    },
    "tom_lindsay_slug": {
      "title": "HUMAN SLUG BRINE",
      "epitaph": "R.I.P. BIG FAT PIG - MARINATED IN SLUG JUICE",
      "hitText": "You prod Tom Lindsay's glistening slug flank. Cold pearlescent slug mucus blisters your fingertips and burns like neat vinegar (-25 HP).",
      "fatalText": "Cold pearlescent slug slime leaps across your fingers, cures your pores in salt brine, and glazes you neatly into a Wiltshire ham hock."
    },
    "dan_taylor_pill": {
      "title": "DODGY SAS ELECTROLYTE",
      "epitaph": "R.I.P. BIG FAT PIG - DEATH PILLS",
      "hitText": "You dry-swallow Dan's chalky pink tablet. Two minutes later your ears burn hot, your stomach violently rejects \"BOSNIAN DEATH PILL\", and your knees buckle (-35 HP).",
      "fatalText": "Dan's \"SAS capsule\" is actually a Bosnian Death Pill. Don't know why you ever believed him. You take it and then you die. Game over."
    },
    "shop_mr_porky": {
      "title": "MR PORKY KARMA DROP",
      "epitaph": "R.I.P. BIG FAT PIG - CRUSHED BY SCRATCHINGS",
      "hitText": "You reach slyly past the till. Jim (Laser Beam) stares calmly; a heavy box of Mr Porky Scratchings instantly tumbles off the top shelf onto your crown (-40 HP).",
      "fatalText": "Reality refuses theft around Jim (Laser Beam). A steel bracket snaps overhead and buries you under four hundredweights of Mr Porky Pork Scratchings."
    },
    "toaster_fork": {
      "title": "240V KITCHEN JOLT",
      "epitaph": "R.I.P. BIG FAT PIG - ROASTED AT GAS MARK 9",
      "hitText": "You poke metal cutlery down the toaster slot. Mains current kicks you across the floor smelling faintly of Sunday roast (-35 HP).",
      "fatalText": "240 volts of mains current arcs through your sweat, cooking you into golden crackling with an apple neatly between your jaws."
    },
    "pig_combust": {
      "title": "PORCINE PANIC ATTACK",
      "epitaph": "R.I.P. BIG FAT PIG - OINKED INTO STUFFING",
      "hitText": "Your chest tightens as you snort angrily into your palms. Your blood pressure detonates like an overcooked sausage (-25 HP).",
      "fatalText": "A curly pink tail punches through your joggers, you emit one mournful \"OINK!\", and vanish in a hot puff of sage-and-onion stuffing."
    },
    "stairs_stumble": {
      "title": "STAIRCASE TUMBLE",
      "epitaph": "R.I.P. BIG FAT PIG - STAIRWAY TO ABATTOIR",
      "hitText": "Halfway down the stairs where it hooks right, your dizzy foot misses a step and your tailbone bounces off three treads (-15 HP).",
      "fatalText": "You trip on the top step due to being a spastic and wind up at the front door with your neck snapped in two places. Instant death."
    },
    "uk_plug": {
      "title": "UPTURNED 3-PIN PLUG",
      "epitaph": "R.I.P. BIG FAT PIG - IMPALED BY 13 AMPS",
      "hitText": "CRUNCH! Your bare heel comes down squarely onto an upturned British 3-pin plug hidden in the carpet (-15 HP). Pure agony.",
      "fatalText": "Your bare heel skewers itself onto an upturned 13-amp British plug, as you go to pull it out you trip on the beer pong table and fall out the window."
    },
    "sunlight_glare": {
      "title": "BLINDING SUNLIGHT",
      "epitaph": "R.I.P. BIG FAT PIG - DEATH BY SUN",
      "hitText": "A sudden shaft of pale Sunday daylight lances straight behind your eyeballs like a burning skewer (-10 HP).",
      "fatalText": "The clouds part and a beam of direct sunlight amplifies through Wez's glasses and cause the sofa to catch fire. You all burn to death in the flat."
    },
    "slug_slip": {
      "title": "FRESH SLUG TRAIL",
      "epitaph": "R.I.P. BIG FAT PIG - HYDROPLANED ON SLIME",
      "hitText": "Your sock hits a glistening trail left by Tom Lindsay and shoots clean out from under you, banging your elbow on the bath (-15 HP).",
      "fatalText": "You hydroplane across Tom Lindsay's fresh bathroom trail and crack your cranium squarely on the porcelain rim. You survive, brain dead, hooked up to a spazzometer."
    },
    "dialog_stu_spanner": {
      "title": "SPANNER TO THE SHIN",
      "epitaph": "R.I.P. BIG FAT PIG - BRAINED BY THAMES WATER",
      "hitText": "Stu's nostrils flare. \"WHADDAYONABOUT?!\" He whacks your shin lightly with his Thames Water pipe wrench (-15 HP). \"TIN TIN!\"",
      "fatalText": "Insulting Brian Clough sends Stu over the edge, his pipe wrench connects neatly with your temple causing an instant brain clot."
    },
    "dialog_greeny_blast": {
      "title": "WAFT OF PURE HARD WORK",
      "epitaph": "R.I.P. BIG FAT PIG - DROWNED IN GOALIE SWEAT",
      "hitText": "Offended, Greeny kicks his damp goalie pads directly toward your face, unleashing a toxic cloud of \"hard work\" (-15 HP). \"Hope he dies in a fire.\"",
      "fatalText": "Greeny launches a soaked hockey glove square into your face. The sweat causes it to stick to your face like glue. You are unable to remove it and so proceed to choke to death."
    },
    "dialog_wez_lecture": {
      "title": "STERN JOHN FURY",
      "epitaph": "R.I.P. BIG FAT PIG - LECTURED TO DEATH",
      "hitText": "Wez gives you a twenty minute lecture on Stern John's 2004/05 off-ball runs. You nose starts bleeding (-15 HP).",
      "fatalText": "Wez pins you in the armchair reciting in detail every match Stern John played for Cov. Your brain decides it can't go on and turns itself off."
    },
    "dialog_tony_clip": {
      "title": "PATERNAL CLIP ROUND THE EAR",
      "epitaph": "R.I.P. BIG FAT PIG - DISCIPLINED BY TONY",
      "hitText": "Tony sighs, steps forward, and clips you firmly round the back of the head (-10 HP). \"Show some fucking respect, son.\"",
      "fatalText": "Mocking Albion's back four earns one crisp paternal clip round the ear just hard enough to knock the last remaining HP out your head."
    },
    "dialog_jamie_slap": {
      "title": "PARATROOPER CHEST SHOVE",
      "epitaph": "R.I.P. BIG FAT PIG - DECKED BY JAMIE FOUND",
      "hitText": "\"NEVER TELL A PARA TO CALM DOWN, PIGGY!\" Found gives a quick sharp knock to your nads (-20 HP).",
      "fatalText": "Found refuses to calm down and instead inserts drugs up your nose. In your hungover state, they don't agree with you and you die."
    },
    "grease_splash": {
      "title": "DEEP-FAT FRYER SPIT",
      "epitaph": "R.I.P. BIG FAT PIG - BATTERED & FRIED",
      "hitText": "You lean too close over Catch of the Day's sizzling fryer. Boiling chip-shop oil spits straight across your forearm (-15 HP).",
      "fatalText": "The fryer explodes and your burn to death in an incredibly painful fashion."
    },
    "cokehead_corner": {
      "title": "ALBANY BOOTH SCUFFLE",
      "epitaph": "R.I.P. BIG FAT PIG - CHINNED IN THE ALBANY",
      "hitText": "Two jittery cokeheads in The Albany corner booth clock you staring at their tray and spit at you (-20 HP).",
      "fatalText": "The cokeheads swarm you by the bar, fill you in good and proper. You're hospitalised for two weeks, then you succumb to the injuries and become deceased."
    },
    "f1_crash": {
      "title": "SILVERSTONE BARRIER SHUNT",
      "epitaph": "R.I.P. BIG FAT PIG - TORPEDOED AT COPSE CORNER",
      "hitText": "You clip Greeny's rear tyre, barrel into the gravel trap at 180mph, and Greeny flicks a fag at your coat (-15 HP). \"Hope he dies in a fire!\"",
      "fatalText": "Your car spins out at a hairpin, you forget it's just a game and proceed to chuck yourself out the window."
    },
    "dropped_beans": {
      "title": "FAG-BUTT BEAN DISASTER",
      "epitaph": "R.I.P. BIG FAT PIG - CHOKED ON ASHTRAY BEANS",
      "hitText": "Disgusting! You scoop soggy fag butts and Heinz splatter off the kitchen floor. You dry heave violently (-20 HP). No Beans on Toast yet!",
      "fatalText": "A stray fag butt lands square in your mouth amid a tidal wave of cold Heinz sauce. You choke to death on it."
    },
    "harvey_punch": {
      "title": "CLIPPER NICK HAYMAKER",
      "epitaph": "R.I.P. BIG FAT PIG - DECKED IN THE ALBANY GENTS",
      "hitText": "BZZZT-OUCH! You nick Harvey's tender left bollock with the clippers! \"FUCKING HELL, SEAN!\" he bellows, instinctively planting a right hook into your jaw (-10 HP).",
      "fatalText": "The clippers get knotted up within the folds of Harvey's ballbag. As he rips them off to free his knackers he accidentantly impales them into your neck and you bleed out on the floor."
    },
    "ste_pig_insult": {
      "title": "TRANSPACIFIC PIG INSULT",
      "epitaph": "R.I.P. BIG FAT PIG - ROASTED FROM AUSTRALIA",
      "hitText": "Ste howls down the phone from sunny Australia: \"LOOK AT THAT PIG, THAT BIG FAT PIG!\" The brutal Aussie insult lands a direct hit (-15 HP).",
      "fatalText": "From an Australian beer garden 10,500 miles away, Ste delivers one final lethal insult over speakerphone: \"LOOK AT THAT PIG, THAT BIG FAT PIG!\" The insult flattens your hungover carcass on the spot."
    },
    "jack_sunburn": {
      "title": "FACTOR-ZERO PHOTON BLAST",
      "epitaph": "R.I.P. BIG FAT PIG - BLINDED BY PALE GINGER GLARE",
      "hitText": "Jack's skin is so pale it causes the sunlight to bounce off like a mirror straight into your eyes (-10 HP).",
      "fatalText": "Jack's skin is so pale it causes the sunlight to bounce off like a mirror straight into your eyes. Blinded, you walk into the road and are hit by a truck."
    }
  },
  "items": {
    "mobile": {
      "name": "Nokia Mobile Phone",
      "desc": "Lockscreen: SEAN TURNER. 12% battery. SMS from Tom Kay: \"Still alive, Turnip? Fan, duvet, Powerade & beans on toast should sort it. Text me if you need help.\""
    },
    "stella": {
      "name": "Ice-Cold Stella Artois",
      "desc": "A cold bottle of Stella from the beer fridge. Good bribe, terrible breakfast."
    },
    "clippers": {
      "name": "Hair Clippers",
      "desc": "Heavy-duty BaByliss mains hair clippers."
    },
    "tin_opener": {
      "name": "Camping Tin Opener",
      "desc": "A fold-out steel tin opener from Kim's Great Yarmouth kit."
    },
    "bread": {
      "name": "2 Slices of White Bread",
      "desc": "Two thick Warburtons doorsteps bought off the Catch of the Day boss for £2."
    },
    "beans": {
      "name": "Tin of Heinz Baked Beans",
      "desc": "A turquoise tin of Heinz Baked Beans."
    },
    "opened_beans": {
      "name": "Opened Tin of Baked Beans",
      "desc": "An opened tin of cold, raw Heinz baked beans."
    },
    "cooked_beans": {
      "name": "Hot Cooked Beans",
      "desc": "Steaming hot Heinz baked beans, bubbling nicely."
    },
    "toast": {
      "name": "Two Slices of Hot Toast",
      "desc": "Two crispy golden slices of Warburtons toast."
    },
    "fiver": {
      "name": "Crumpled £5 Note",
      "desc": "Your slightly damp £5 taxi note."
    },
    "albany_fiver": {
      "name": "Sticky £5 Note",
      "desc": "Your other £5 note, rescued off The Albany brass drip tray. Smells faintly of flat Carling."
    },
    "chips": {
      "name": "Chips & Gravy",
      "desc": "Steaming chippy chips submerged in suspiciously runny brown gravy."
    },
    "paracetamol": {
      "name": "Pack of Paracetamol",
      "desc": "Two foil-blistered painkillers."
    },
    "ready_salted": {
      "name": "Ready Salted Crisps",
      "desc": "A single packet of Walkers Ready Salted from the already-opened multipack."
    },
    "berocca": {
      "name": "Fizzy Berocca",
      "desc": "Effervescent orange vitamin blast. Recovers +30 HP."
    },
    "ribena": {
      "name": "Ice-Cold Ribena",
      "desc": "Sugary cold blackcurrant juice. Recovers +30 HP."
    },
    "fan": {
      "name": "Pedestal Fan",
      "desc": "A tall 3-speed white floorstanding pedestal fan."
    },
    "duvet": {
      "name": "Thick Duvet",
      "desc": "Your own 13.5-tog duvet."
    },
    "beans_on_toast": {
      "name": "Plate of Beans on Toast",
      "desc": "Two golden Warburtons doorsteps buried under steaming Heinz baked beans."
    },
    "powerade": {
      "name": "4-Pack of Powerade",
      "desc": "Four electric-blue bottles chilled to 2.0C."
    },
    "mars_milkshake": {
      "name": "Mars Milkshake",
      "desc": "An ice-cold bottle of Mars Milkshake. Bonus hangover nectar."
    },
    "highland_toffee": {
      "name": "Highland Toffee",
      "desc": "A rock-hard, slightly damp Highland Toffee bar in its tartan wrapper. Found tucked behind Tom Lindsay in the bathroom."
    },
    "wrench": {
      "name": "Stu's Pipe Wrench",
      "desc": "A heavy cast-iron Thames Water pipe wrench. Smells faintly of Metallica and Nottingham."
    }
  },
  "rooms": {
    "kitchen": {
      "name": "KITCHEN",
      "shortName": "KITCHEN",
      "caption": "KITCHEN",
      "exitLabels": {
        "e": "East - Living Room"
      },
      "scenery": {
        "cupboard": "Top shelf: already-opened Walkers Ready Salted multipack. Bottom shelf: brand-new sealed Smoky Bacon multipack.",
        "crisps": "Top shelf: already-opened Ready Salted multipack; bottom shelf: brand-new sealed Smoky Bacon multipack.",
        "toaster": "A clunky two-slice toaster. A jammed crumpet sits inside one side—do not poke it with cutlery.",
        "microwave": "A splattered white microwave oven with mechanical dials.",
        "hob": "A stained four-ring electric hob with a small chipped saucepan sitting on it.",
        "pan": "A battered aluminium saucepan resting on the electric hob.",
        "saucepan": "A battered aluminium saucepan resting on the electric hob.",
        "beans": "A turquoise tin of Heinz Baked Beans.",
        "bread": "An empty Warburtons wrapper. Not a single slice left inside.",
        "bin": "Empty bread bin. Nothing inside but crumbs.",
        "tap": "Cold Coventry tap water."
      },
      "descMain": "The kitchen has a microwave, a hob, a toaster, and a Crisp Cupboard. Inside the bread bin lies an empty Warburtons wrapper.",
      "descBeansPresent": "A tin of Heinz Baked Beans sits on the counter.",
      "descToastInToaster": "Two golden slices of hot toast poke up out of the toaster.",
      "descMobileKebab": "Your mobile phone buzzes weakly.",
      "descMobileKettle": "Your mobile phone buzzes faintly.",
      "descMobileToaster": "Your mobile phone buzzes weakly.",
      "descParacetamol": "A silver foil blister pack of Paracetamol lies on the countertop by the sink.",
      "descExit": "Exits: {e}.",
      "quick": {
        "takeMobile": "Take Mobile",
        "takeParacetamol": "Take Paracetamol",
        "drinkWater": "Drink Tap Water",
        "openCupboard": "Open Crisp Cupboard",
        "grabCrisps": "Grab Ready Salted",
        "closeCupboard": "Close Crisp Cupboard",
        "takeBeans": "Take Beans",
        "openBeans": "Open Beans",
        "openBeansOpener": "Open Beans with Tin Opener",
        "cookBeans": "Cook Beans",
        "toastBread": "Toast Bread",
        "takeToast": "Take Toast",
        "makeBeansOnToast": "Make Beans on Toast",
        "takeBeansOnToast": "Take Beans on Toast",
        "openMultipack": "Open Smoky Bacon Multipack"
      }
    },
    "living_room": {
      "name": "LIVING ROOM",
      "shortName": "LIVING ROOM",
      "caption": "LIVING ROOM",
      "exitLabels": {
        "w": "West - Kitchen",
        "s": "South - Landing"
      },
      "scenery": {
        "fridge": "A glowing glass-fronted Stella Artois beer fridge.",
        "pc": "BitTorrent shows Gladiator.DVDRip.avi. A flashing banner reads: \"HOT ESTONIAN SINGLES - CLICK NOW!\"",
        "tv": "Flickering with Gladiator torrent chunks and an Estonian singles pop-up.",
        "beer pong": "Red plastic cups full of flat warm lager.",
        "table": "Score 9-9. A dusty line sits on the five-bar.",
        "foosball": "Jamie Found begs you to play."
      },
      "descMain": [
        "The room has a beer pong table, Stella fridge, PC wired to the telly, and a table football table.",
        "Wez mongs out in the armchair; Jamie Found plays foosball with himself."
      ],
      "descStellaPresent": "Cold green Stella Artois shines behind the glass fridge door.",
      "descStellaEmpty": "The glass-fronted Stella fridge stands empty.",
      "quick": {
        "takeStella": "Take Stella",
        "talkWez": "Talk Wez",
        "talkJamie": "Talk Jamie",
        "examinePc": "Examine PC"
      },
      "descExit": "Exits: {w}, {s}."
    },
    "upper_landing": {
      "name": "NORTH LANDING",
      "shortName": "NORTH LANDING",
      "caption": "NORTH LANDING",
      "exitLabels": {
        "n": "North - Living Room",
        "w": "West - Greeny's Room",
        "e": "East - Marc's Room",
        "nw": "NW - Bathroom",
        "sw": "SW - Toilet",
        "s": "South - Lower Landing"
      },
      "scenery": {
        "carpet": "Worn oat-coloured carpet.",
        "doors": "Bedroom doors and an open doorframe leading toward the hallway and hidden stairs."
      },
      "descMain": "Upper flat landing with worn oat-coloured carpet.",
      "quick": {
        "look": "Look"
      },
      "descExit": "Exits: {n}, {s}, {e}, {w}, {nw}, {sw}."
    },
    "greenys_room": {
      "name": "GREENY'S ROOM",
      "shortName": "GREENY'S ROOM",
      "caption": "GREENY'S ROOM",
      "exitLabels": {
        "e": "East - Landing"
      },
      "scenery": {
        "pads": "Damp goalie pads. Do NOT inhale deeply near them.",
        "posters": "Valentino Rossi, Alter Bridge, and WWE.",
        "bed": "A stripped single bed—Dan Taylor threw up all over Greeny's own duvet at 3am.",
        "xbox": "An Xbox 360 paused in the F1 2010 Silverstone time-trial lobby, wheel and controllers warm."
      },
      "descMain": "Thick air, \"smells like hard work,\" Greeny says. Ice hockey goalie pads slump beside an Xbox 360 hooked up to F1 2010 beneath Alter Bridge, WWE and MotoGP posters.",
      "descNeedStella": "Greeny sits on your stolen duvet, tugging the hem of his shirt down.",
      "descReadyF1": "Greeny drinks his Stella beside a glowing Xbox 360 Silverstone grid. Beat him at F1 to win back your duvet.",
      "descDone": "Greeny sips his Stella on the bare stripped mattress.",
      "quick": {
        "talkGreeny": "Talk Greeny",
        "raceF1": "Race F1 on Xbox 360",
        "giveStella": "Give Stella & Race F1"
      },
      "descExit": "Exits: {e}."
    },
    "marcs_room": {
      "name": "MARC'S ROOM",
      "shortName": "MARC'S ROOM",
      "caption": "MARC'S ROOM",
      "exitLabels": {
        "w": "West - Landing"
      },
      "scenery": {
        "potato": "A King Edward potato with a biro smiley face.",
        "window": "Overlooks rooftops toward War Memorial Park."
      },
      "descUnshaved": "Marc Herring sits by the radiator cradling a King Edward potato while a pedestal fan flutters his wisp of blonde-smoke.",
      "descShaved": "Marc sits grinning with a freshly buzzed bald scalp, wearing his green KENILWORTH RUNNERS vest and bright white trainers while holding his potato.{fanLine}",
      "fanHere": " A white pedestal fan stands beside him.",
      "fanGone": " The space beside his shelves is empty now you took the fan.",
      "quick": {
        "talkMarc": "Talk Marc",
        "giveClippers": "Give Clippers to Marc",
        "takeFan": "Take Pedestal Fan"
      },
      "descExit": "Exits: {w}."
    },
    "bathroom": {
      "name": "BATHROOM",
      "shortName": "BATHROOM",
      "caption": "BATHROOM",
      "exitLabels": {
        "s": "South - Landing"
      },
      "scenery": {
        "sink": "Chipped sink with cold tap.",
        "mirror": "You avoid your own gaze.",
        "tap": "Cold tap water."
      },
      "descMain": "Chilly tiled bathroom. Tom Lindsay is lying on the floor, his head now appearing on the body of a slug.",
      "descParacetamol": "On the sink: PARACETAMOL.",
      "quick": {
        "talkTom": "Talk Tom Lindsay",
        "takeParacetamol": "Take Paracetamol",
        "washFace": "Wash Face",
        "drinkWater": "Drink Water"
      },
      "descExit": "Exits: {s}."
    },
    "toilet": {
      "name": "TOILET (WC)",
      "shortName": "TOILET",
      "caption": "TOILET (WC)",
      "exitLabels": {
        "n": "North - Landing"
      },
      "scenery": {
        "toilet": "Icy Armitage Shanks bowl.",
        "roll": "Empty cardboard tube.",
        "sink": "A tiny corner sink. The tap isn't working.",
        "tap": "Seized solid. The tap in here isn't working."
      },
      "descMain": "Cramped WC cubicle. The porcelain bowl gleams ominously close to your low-hanging testicles.",
      "quick": {
        "examineToilet": "Examine Toilet"
      },
      "descExit": "Exits: {n}."
    },
    "lower_landing": {
      "name": "LOWER LANDING",
      "shortName": "LOWER LANDING",
      "caption": "LOWER LANDING",
      "exitLabels": {
        "n": "North - Upper Landing",
        "s": "South - Stu's Room",
        "w": "West - Sean's Room",
        "nw": "NW - Shower",
        "d": "Down - Broomfield Rd"
      },
      "scenery": {
        "stairs": "Through the left doorframe—steep stairs down to the front door."
      },
      "descMain": "Lower hallway with worn carpet and peeling wallpaper.",
      "quick": {
        "look": "Look"
      },
      "descExit": "Exits: {n}, {s}, {w}, {nw}, {d}."
    },
    "shower": {
      "name": "SHOWER",
      "shortName": "SHOWER",
      "caption": "SHOWER",
      "exitLabels": {
        "s": "South - Landing"
      },
      "scenery": {
        "tent": "Wedged neatly over the drain.",
        "brochures": "\"Great Yarmouth Dunes - All Year Tent Pitches.\""
      },
      "descMain": "A green pop-up tent fills the shower tray. Kim sits inside with Great Yarmouth leaflets.",
      "descOpenerPresent": "A steel camping tin opener lies beside his Thermos.",
      "quick": {
        "talkKim": "Talk Kim",
        "takeOpener": "Take Tin Opener"
      },
      "descExit": "Exits: {s}."
    },
    "stus_room": {
      "name": "STU'S ROOM",
      "shortName": "STU'S ROOM",
      "caption": "STU'S ROOM",
      "exitLabels": {
        "n": "North - Landing"
      },
      "scenery": {
        "leaflets": "\"London Needs Water Engineers.\"",
        "posters": "Brian Clough beside James Hetfield."
      },
      "descMain": "Nottingham Forest flags and Metallica posters cover the walls. Stu paces with a wrench and Thames Water booklets.",
      "descFiver": "A crumpled corner of a £5 note pokes out of Stu's pocket.",
      "quick": {
        "talkStu": "Talk Stu",
        "giveToffee": "Give Highland Toffee to Stu"
      },
      "descExit": "Exits: {n}.",
      "descNoWrench": "Nottingham Forest flags and Metallica posters cover the walls. Stu paces happily chewing his Highland Toffee beside Thames Water booklets."
    },
    "seans_room": {
      "name": "SEAN'S ROOM",
      "shortName": "SEAN'S ROOM",
      "caption": "SEAN'S ROOM",
      "exitLabels": {
        "n": "North - Landing"
      },
      "scenery": {
        "poster": "Maximus in Gladiator. Peak cinema.",
        "estonia": "Tallinn circled in blue biro. One day.",
        "scarf": "West Bromwich Albion. Boing Boing.",
        "bed": "Your empty bare mattress.",
        "socket": "13A UK plug socket."
      },
      "descMain": "Your bare mattress sits beneath a Gladiator poster and an Estonia map with Tallinn circled. A West Brom scarf hangs over the chair by an empty socket.",
      "descInRoom": "In room: {items}.",
      "quick": {
        "getInBed": "Get In Bed",
        "putDuvet": "Put Duvet on Bed",
        "plugFan": "Plug In Fan"
      },
      "descExit": "Exits: {n}."
    },
    "broomfield_road": {
      "name": "BROOMFIELD RD",
      "shortName": "BROOMFIELD RD",
      "caption": "BROOMFIELD RD",
      "exitLabels": {
        "u": "Up - Stairs to HQ",
        "e": "East - Outside Alcobox"
      },
      "scenery": {
        "shop": "The Fireplace Centre, shut Sundays. The bloke that owns it is a right wanker.",
        "door": "Front doorway—stairs up and left."
      },
      "descMain": "Broomfield Road. Dan Taylor is chatting to your dad Tony.",
      "quick": {
        "talkTony": "Talk Tony (Dad)",
        "talkDan": "Talk Dan Taylor",
        "giveWrench": "Give Wrench to Dan"
      },
      "descExit": "Exits: {u}, {e}.",
      "descDanWrench": "Broomfield Road. Dan Taylor is chatting to your dad Tony with Stu's heavy pipe wrench balanced flat on top of his head."
    },
    "outside_alcobox": {
      "name": "OUTSIDE ALCOBOX",
      "shortName": "OUTSIDE ALCOBOX",
      "caption": "OUTSIDE THE ALCOBOX",
      "exitLabels": {
        "w": "West - Broomfield Rd",
        "in": "In - The Alcobox",
        "e": "East - Outside Chippy"
      },
      "scenery": {
        "doorway": "Open shopfront inviting you IN.",
        "sign": "THE ALCOBOX — Off Licence & Convenience.",
        "lotus": "Little Jack's spotless Lotus parked right on the double yellows.",
        "shoes": "Casual loafers worn shamelessly with bare sunburnt ankles and NO socks.",
        "socks": "Noticeably absent. Little Jack insists socks ruin pedal feedback."
      },
      "descMain": "Pavement outside The Alcobox off-licence. Parked at the kerb gleams a Lotus Exige beside Little Jack, wearing loafers with no socks.",
      "quick": {
        "enterAlcobox": "Enter The Alcobox",
        "talkJack": "Talk Little Jack"
      },
      "descExit": "Exits: {w}, {in}, {e}."
    },
    "alcobox": {
      "name": "THE ALCOBOX",
      "shortName": "THE ALCOBOX",
      "caption": "THE ALCOBOX (INSIDE)",
      "exitLabels": {
        "out": "Out - Street"
      },
      "scenery": {
        "chiller": "Exact 2.0C.",
        "scratchings": "Heavy racks of Mr Porky Scratchings overhead.",
        "till": "Spotless straight-edge till."
      },
      "descMain": "Inside The Alcobox off-licence. Jim (\"Laser Beam\") stands behind the counter beneath hanging packs of Mr Porky Scratchings beside a drinks chiller.",
      "shelfPowerade": "Powerade 4-Pack (£4)",
      "shelfMilkshake": "Mars Milkshake (£2)",
      "shelfHeal": "{itemName} (£2)",
      "chillerStatus": "Chiller: {items}",
      "chillerEmpty": "Chiller cleared",
      "descTail": "{chiller}. Cash: £{money}.",
      "quick": {
        "talkJim": "Talk Jim",
        "buyPowerade": "Buy Powerade (£4)",
        "buyMilkshake": "Buy Mars Milkshake (£2)",
        "buyHeal": "Buy {itemName} (£2)",
        "stepOutside": "Step Outside"
      },
      "descExit": "Exits: {out}."
    },
    "outside_catch": {
      "name": "OUTSIDE CHIPPY",
      "shortName": "OUTSIDE CHIPPY",
      "caption": "OUTSIDE CATCH OF THE DAY",
      "exitLabels": {
        "w": "West - Outside Alcobox",
        "in": "In - Catch of the Day",
        "s": "South - The Albany"
      },
      "scenery": {
        "doorway": "Steaming chippy counter just inside.",
        "pub": "The Albany stands across the street to the south."
      },
      "descMain": "Warm vinegar steam drifts from Catch of the Day. You hope to god the gravy is ready.",
      "quick": {
        "enterCatch": "Enter Catch of the Day",
        "crossAlbany": "Cross to The Albany"
      },
      "descExit": "Exits: {w}, {in}, {s}."
    },
    "catch_of_the_day": {
      "name": "CATCH OF THE DAY",
      "shortName": "CATCH OF THE DAY",
      "caption": "CATCH OF THE DAY (INSIDE)",
      "exitLabels": {
        "out": "Out - Street"
      },
      "scenery": {
        "fryer": "Bubbling vat of scalding vegetable oil. Don't lean over it.",
        "gravy": "Runny piping-hot Bisto-thickened chip shop gravy.",
        "bread": "A solitary Warburtons sliced white loaf the boss is guarding for his lunch chip butty.",
        "chips": "Golden chunky chips ready to swim in gravy (£2)."
      },
      "descMain": "Inside Catch of the Day. The fella is stirring some steaming lumpy gravy behind the counter beside a single Warburtons loaf tucked jealously near the till.",
      "menuChips": "Chips & Gravy (£2)",
      "menuBread": "2 Slices of Bread off his loaf (£2)",
      "availPrefix": "Available: {items}",
      "availEmpty": "Counter cleared",
      "descTail": "{avail}. Cash: £{money}.",
      "quick": {
        "talkBoss": "Talk Chippy Boss",
        "buyBread": "Buy 2 Slices of Bread (£2)",
        "buyChips": "Buy Chips & Gravy (£2)",
        "stepOutside": "Step Outside"
      },
      "descExit": "Exits: {out}."
    },
    "the_albany": {
      "name": "THE ALBANY",
      "shortName": "THE ALBANY",
      "caption": "THE ALBANY",
      "exitLabels": {
        "e": "East - Gents Toilets",
        "out": "Out - Outside Chippy"
      },
      "scenery": {
        "bar": "Sticky brass taps and stained drip trays.",
        "booth": "Two tracksuit lads sniffing aggressively beside warm Carling.",
        "cokeheads": "Wide-eyed, jaw-swinging, spoiling for an argument.",
        "fiver": "A damp £5 note resting on the bar tray.",
        "clippers": "Black BaByliss hair clippers gripped tightly in Harvey's left hand.",
        "gents": "Grimy pub toilets east of the bar."
      },
      "descMain": "Sticky-carpeted Coventry boozer. Two dodgy looking chaps sit in the corner booth, while Harvey paces by the bar in a red Calgary Flames ice hockey jersey.",
      "descHarveyShaved": "Harvey relaxes by the bar beaming calmly—already sorted out in the Gents and safe for his 4pm checkup.",
      "descHarveyStage2": "Harvey nods impatiently by the bar with the HAIR CLIPPERS—the Gents is clear whenever you're ready to shave his bollocks.",
      "descHarveyStage1": "Harvey clutches a pint and the HAIR CLIPPERS—still too shaky to shave his own bollocks before his 4pm doctor's checkup.",
      "descHarveyStage0": "Harvey clutches a pint and heavy-duty HAIR CLIPPERS, looking oddly shifty whenever anyone eyeballs them.",
      "descFiverPresent": "A crinkled £5 note sits stuck on the brass bar drip tray from last night.",
      "descFiverTaken": "You already rescued your sticky £5 note from the brass drip tray.",
      "quick": {
        "talkHarvey": "Talk Harvey",
        "shaveHarvey": "Go to Gents & Shave Harvey",
        "grabFiver": "Grab Sticky £5 Note",
        "checkBooth": "Check Corner Booth",
        "stepOutside": "Step Outside"
      },
      "descExit": "Exits: {e}, {out}."
    },
    "albany_gents": {
      "name": "ALBANY GENTS",
      "shortName": "ALBANY GENTS",
      "caption": "THE ALBANY GENTS TOILETS",
      "exitLabels": {
        "out": "Out - Main Bar"
      },
      "scenery": {
        "urinals": "Damp porcelain urinals smelling faintly of cheap pine disinfectant.",
        "mirror": "Cracked pub mirror.",
        "sink": "Chipped basin under a flickering strip light.",
        "tap": "A grimy brass cold tap over the chipped basin. Lukewarm, but it still runs."
      },
      "descShaved": "The bleak fluorescent-lit pub Gents. Thank god Harvey's undercarriage prep is safely over.",
      "descReady": "Grimy fluorescent-lit pub Gents with peeling olive-green tiles and stained urinals. Harvey waits anxiously with the BaByliss clippers—shave every hair off his moving testicles without nicking him!",
      "descIdle": "Grimy fluorescent-lit pub Gents with peeling olive-green tiles and stained urinals. Nobody else is in here right now.",
      "quick": {
        "shaveBalls": "Shave Harvey's Balls (Clippers)",
        "stepOut": "Step Out to Bar",
        "drinkWater": "Drink Tap Water"
      },
      "descExit": "Exits: {out}."
    }
  },
  "shop": {
    "roomLabels": {
      "toilet": "the Toilet cubicle (SW off North Landing)",
      "living_room": "the Living Room",
      "kitchen": "the Kitchen",
      "bathroom": "the Bathroom"
    },
    "fiverAlready": "{giver} shrugs. \"Already gave you your fiver, mate.\"",
    "fiverGiven": "{giver} fishes a crumpled £5 note out and hands it over. \"Was hoping you'd forgotten about this.\"\n[Taken: Crumpled £5 Note]",
    "alcobox": {
      "notInside": "Step inside The Alcobox down Broomfield Road first.",
      "breadSold": "\"Afraid not, Sean. Sold my very last loaf of Warburtons ten minutes ago to the bloke running Catch of the Day next door. Said he was craving a chip butty for his lunch.\"",
      "poweradeAlready": "You already bought the Powerade.",
      "poweradeNoCash": "Not enough cash (£{money}). You're skint—retrace last night's steps around HQ and down Broomfield Road.",
      "poweradeBought": "Jim scans the icy 4-pack with laser-beam calm and takes £4 cleanly. Exact change, zero hassle.\n[Taken: 4-Pack of Powerade]",
      "milkshakeAlready": "You already bought the Mars Milkshake.",
      "milkshakeNoCash": "You need £2. Collect your fivers first.",
      "milkshakeSaveCash": "Keep enough cash safe for your essential Powerade (£4) and Bread (£2) first!",
      "milkshakeBought": "You hand over £2 for a freezing Mars Milkshake.\n[Taken: Mars Milkshake (+25 bonus)]",
      "healAlready": "Chiller's cleared out of {itemName}.",
      "healNoCash": "You need £2 for {itemName}.",
      "healSaveCash": "Keep enough cash aside for your essential Powerade (£4) and Bread (£2) first!",
      "healBought": "You pay £2 and neck the {itemName} straight by The Alcobox counter.",
      "unknownItem": "Jim only stocks Powerade (£4), Mars Milkshake (£2), and {healName} (£2)."
    },
    "chippy": {
      "notInside": "Step inside Catch of the Day east past The Alcobox.",
      "breadAlready": "You already bought 2 slices of bread off him.",
      "breadNoCash": "You need £2 for two slices off his Warburtons loaf. Sort some cash first.",
      "breadBought": "\"You're not having the full loaf, Sean—I need the rest for my chip butty! Tell you what, £2 and I'll peel you off two thick slices.\"\n[Taken: 2 Slices of White Bread]",
      "chipsAlready": "Already demolished a soaking tray of Chips & Gravy.",
      "chipsNoCash": "You need £2 for Chips & Gravy.",
      "chipsSaveCash": "Hang on — keep enough cash for your essential Powerade (£4) and Bread (£2) first!",
      "chipsBought": "You pay £2. The boss ladles an absurd flood of glossy runny gravy over steaming chunky chips. \"Honestly Sean, nobody alive puts away this much runny gravy — you'll float home!\"",
      "unknownItem": "Catch of the Day sells Chips & Gravy (£2)—and the boss has one loaf behind the till."
    }
  },
  "npcs": {
    "wez": {
      "name": "Wez",
      "desc": "Wez lounges in his Coventry City shirt, muttering fond match stats to himself.",
      "greetings": [
        "Wez looks up from the telly. \"Alright Sean.\"",
        "Wez gingerly opens his eyes. \"What's up Sean?\"",
        "Wez peers at your pale face. \"You look rough, mate.\""
      ],
      "greetingLowHp": "Wez winces at your corpse-like pallor. \"Bloody hell, Piggy, drink some water before you drop.\"",
      "topics": {
        "wez_stern": {
          "label": "Praise Stern John",
          "quips": [
            "\"Top bloke, top striker.\"",
            "\"If Cov had signed two Stern Johns, we'd be in Europe.\"",
            "\"Come back to bed man.\""
          ]
        },
        "wez_clues": {
          "label": "Ask what happened last night",
          "holderWez": "Oh, and I nicked a fiver off you hoping you forgot about it. Hopefully you did.",
          "holderStu": "Pretty sure Stu wandered back to his room after nicking some money out your wallet.",
          "replyTemplate": "\"Greeny got vomit on his duvet so nicked yours. {holder} Apart from that, don't have a Scooby mate.\""
        },
        "wez_insult": {
          "label": "Call Stern John overrated"
        },
        "leave": {
          "label": "Finish chatting with Wez",
          "reply": "You say, \"Catch you in a bit, Wez.\""
        }
      }
    },
    "jamie": {
      "name": "Jamie Found",
      "desc": "Jamie Found, eyes wide as saucers.",
      "greetings": [
        "Jamie slams the foosball rods. \"MORNING PIGGY! Ready to rock?\"",
        "Jamie hops from boot to boot, chewing nothing furiously. \"Need action, Sean! Winner gets the five-bar special!\"",
        "Jamie glares at the front door. \"Two birds from next door are due round soon. Fancy a match?\""
      ],
      "topics": {
        "jamie_last_night": {
          "label": "Ask about last night",
          "stories": [
            "\"Mental night, Piggy! You stood on the beer pong table shouting 'Fuck the neighbours!' out the cunting window.\"",
            "\"Stu ended up dropping his trousers in the Albany and asking the barman if his arse was bleeding.\"",
            "\"Everyone else went to bed and I'm pretty sure I wanked you off Piggy.\""
          ]
        },
        "jamie_play": {
          "label": "Play table football"
        },
        "jamie_calm": {
          "label": "Tell him to calm down"
        },
        "leave": {
          "label": "End chat before he breaks something",
          "reply": "You stop talking before Jamie gets any ideas."
        }
      }
    },
    "marc": {
      "name": "Marc",
      "desc": "Marc sits cross-legged on the floor, looking a bit forlorn.",
      "shavedDesc": "Marc sits grinning with a shaved bald dome in his green KENILWORTH RUNNERS vest and bright white running trainers.",
      "baldGreetings": [
        "Marc rubs his head, beaming in his green KENILWORTH RUNNERS vest and bright white trainers. \"Aerodynamic, Sean! Take the fan whenever you want!\"",
        "Marc admires his spotless white running trainers and green KENILWORTH RUNNERS vest. \"Zero wind resistance, mate. Ready to tear up the Park Run!\""
      ],
      "greetings": [
        "Marc lets the pedestal fan flutter his blonde smoke. \"Morning, Sean.\"",
        "Marc strokes his potato thoughtfully. \"My head is so hot man.\"",
        "Marc stares wistfully out the window. \"Alright Sean?.\""
      ],
      "topics": {
        "marc_run_talk": {
          "label": "Ask about his Kenilworth Runners gear",
          "reply": "\"PB round Memorial Park is guaranteed. Grab the fan if you still need it!\""
        },
        "leaveBald": {
          "label": "Wish him a good run",
          "reply": "You say, \"Don't pull a hammy, Marc.\""
        },
        "marc_give_clippers": {
          "label": "Give him the Hair Clippers",
          "reply": "BZZZZZT! Marc buzzes off his blonde smoke wisp completely bald, pulls on his green KENILWORTH RUNNERS bib and bright white trainers, and beams. \"Aerodynamic, Sean! Park Run awaits — you can have the fan now!\""
        },
        "marc_fan": {
          "label": "Ask for the pedestal fan",
          "reply": "\"No chance, Sean. My head is absolutely boiling under this thick, heavy blonde smoke. Need the fan to cool my head down.\""
        },
        "marc_potato": {
          "label": "Ask about the potato in his hands",
          "replies": [
            "\"This is my good friend King Edward, Sean.\"",
            "\"I wish I was as smooth as this potato.\"",
            "\"It's a lovely cool spud, Sean.\""
          ]
        },
        "leave": {
          "label": "Stop chatting with Marc",
          "reply": "You say, \"Alright, catch you in a bit, Marc.\""
        }
      }
    },
    "greeny": {
      "name": "Greeny",
      "desc": "Chris \"Greeny\" Green sits on his bed.",
      "greetings": [
        "Greeny tugs the bottom hem of his shirt down. \"What do you want, Pig?\"",
        "Greeny pauses a shouty metalcore track and tugs his shirt hem twice. \"Up for a quick lap on the Xbox 360?\"",
        "Greeny glares at MotoGP highlights, tugging his shirt down. \"Just cut Rossi up. Hope he dies in a fire.\""
      ],
      "topics": {
        "greeny_duvet_done": {
          "label": "Ask about the bare mattress & F1 defeat",
          "reply": "\"Fluke overtake at Silverstone, Pig. Keep your duvet and let me watch WWE.\""
        },
        "greeny_f1_rematch": {
          "label": "Rematch Greeny at F1 on Xbox 360",
          "reply": "Greeny: \"Fancy another crack at Silverstone? Grab the Xbox 360 pad — 3 laps, don't bin it into the gravel.\""
        },
        "greeny_stella": {
          "label": "Give cold Stella & race F1 on Xbox 360",
          "reply": "Greeny cracks the cold Stella, tugs the hem of his shirt down twice, and chucks you a wired Xbox 360 controller. \"Beat my Silverstone lap time on F1 2010 right now and you get your duvet back, Piggy!\""
        },
        "greeny_duvet": {
          "label": "Ask about your duvet",
          "reply": "\"Dan threw up all over mine at 3am, Pig! That's why I nicked yours—and you're not getting it back without a bribe and beating me at F1.\""
        },
        "greeny_hockey": {
          "label": "Ask what he's been up to",
          "rants": [
            "\"Played sixty minutes last night—room doesn't stink, it smells like HARD WORK!\" Greeny tugs his shirt down.",
            "\"Leeds should be top six. Whoever refereed last week... hope he dies in a fire. Also this Alter Bridge track is class.\"",
            "\"Watcing the race, F1 pit crew bottled it again. Kane wouldn't stand for that.\""
          ]
        },
        "greeny_insult": {
          "label": "Tell him the room smells fucking rancid"
        },
        "leave": {
          "label": "End chat before your nose gives up",
          "reply": "You wrap up the chat while trying not to breathe through your nose."
        }
      }
    },
    "tom_lindsay": {
      "name": "Tom Lindsay",
      "desc": "Tom Lindsay, for some reason his head is now on the body of a slug.",
      "greetings": [
        "Tom Lindsay groans. \"Help me, Sean—I've turned into a slug!\"",
        "Tom blinks sluggishly from the bath mat. \"Help me, mate... I've turned into a garden slug!\"",
        "Tom shifts half an inch along the tiles, leaving a faint silver trail."
      ],
      "topics": {
        "slug_chat": {
          "label": "Ask him what happened",
          "replies": [
            "\"Help me, I've turned into a slug! Went to sleep completely normal, woke up and now I'm a slug!\"",
            "\"Honestly Sean, help me please. I've turned into a giant slug! Tiles are nice and cool for my moisture levels, mind you...\" He blows a wet bubble.",
            "\"Don't just stand there laughing, Piggy, help me! I've turned into a slug and I can't even climb up to reach the tap!\""
          ]
        },
        "slug_look": {
          "label": "Check behind him carefully",
          "emptyReply": "Just damp grout and a stray slug trail.",
          "foundReply": "You spot {items} out of reach of his slime.",
          "joinWord": " and ",
          "toffeeFoundReply": "Tucked just behind Tom Lindsay's glistening slug flank, you spot a slightly damp Highland Toffee bar and pocket it!\n[Taken: Highland Toffee]",
          "toffeeAndItemsReply": "Tucked behind Tom Lindsay you spot {items}—plus a slightly damp Highland Toffee bar, which you quickly pocket!\n[Taken: Highland Toffee]"
        },
        "slug_poke": {
          "label": "Poke his glistening slug body"
        },
        "leave": {
          "label": "End chat without touching him",
          "reply": "Sensible choice."
        }
      }
    },
    "kim": {
      "name": "Kim",
      "desc": "Kim sits bundled in a fleece inside a green pop-up tent inside the shower tray.",
      "greetings": [
        "Kim leans out of his tent doorway. \"Morning, Sean! You look like boiled cabbage mate.\"",
        "Kim waves from inside the shower tray. \"Mind the guy-lines!\"",
        "Kim highlights a caravan pitch leaflet. \"One day, sea breeze!\""
      ],
      "topics": {
        "kim_opener": {
          "label": "Ask for his camping tin opener",
          "reply": "\"Of course! Borrow my tin opener but I want it back!\"\n[Taken: Camping Tin Opener]"
        },
        "kim_tea": {
          "labelEmpty": "Ask for more coffee",
          "labelOffer": "Accept coffee",
          "emptyReply": "\"Thermos is dry now, Sean! Maybe next Sunday.\"",
          "giveReply": "Kim pours a steaming mug of strong coffee from the Thermos. Your skull instantly eases.",
          "healLabel": "Kim's Thermos Coffee"
        },
        "kim_yarmouth": {
          "label": "Ask why he's in a tent in the shower",
          "stories": [
            "\"I don't know mate. I think I just love camping mate.\"",
            "\"Last night was a bit mental for me mate. I decided to come and hide in here.\"",
            "\"Reminds me of Great Yamrouth. Is that weed?!?!\""
          ]
        },
        "leave": {
          "label": "End chat with Kim",
          "reply": "You say, \"Catch you in a bit, Kim.\""
        }
      }
    },
    "stu": {
      "name": "Stu",
      "desc": "Stu Atkin paces around in his room gripping a wrench.",
      "greetings": [
        "Stu stops air-guitaring to Metallica. \"TIN TIN! Alright Sean!\"",
        "\"WHADDAYONABOUT?!\" Stu yells cheerfully.",
        "Stu closes one eye slightly. \"Morning, mate. You look tosh.\""
      ],
      "topics": {
        "stu_london": {
          "label": "Ask about his dreams",
          "alreadyGiven": "\"London and pipes, Sean! Already gave you your £5 note.\"",
          "withWez": "\"London and pipes Sean! Think I saw Wez pissing about with your wallet by the way.\""
        },
        "stu_tintin": {
          "label": "Shout \"TIN TIN!\" back at him",
          "replies": [
            "\"WHADDAYONABOUT?!\" Stu grins, whacking the radiator once. \"Master of Puppets, top-tier riffage!\"",
            "\"TIN TIN! Tell you what, two European Cups—don't see West Brom having those eh?\"",
            "\"Is my arese bleeding?\""
          ]
        },
        "stu_insult": {
          "label": "Mock Nottingham Forest"
        },
        "leave": {
          "label": "Let Stu get back to his wrench",
          "reply": "Stu gives his pipe wrench a proud nod and carries on pacing."
        },
        "stu_give_toffee": {
          "label": "Give him the Highland Toffee",
          "reply": "Stu's eyes go wide as saucers. \"HIGHLAND TOFFEE?! TIN TIN! Where on earth did you dig that up?! Here, take me wrench, mate—I've got six more in the van!\"\n[Taken: Stu's Pipe Wrench]"
        },
        "leaveNoWrench": {
          "label": "Let Stu get back to his toffee",
          "reply": "Stu gives an enthusiastic thumbs-up while his jaw fights the Highland Toffee."
        }
      },
      "descNoWrench": "Stu Atkin paces around his room happily chewing a Highland Toffee."
    },
    "dan": {
      "name": "Dan Taylor",
      "desc": "Dan Taylor stands outside HQ, spinning a car key ring on his finger.",
      "greetings": [
        "Dan puts his phone in his pocket. \"You alright Sean?\"",
        "Dan twirls his key ring. \"Big Sunday briefing later, mate. Gotta head off soon.\"",
        "Dan checks an imaginary smartwatch. \"Five minutes, Sean—Got MI5 on line two.\""
      ],
      "topics": {
        "dan_job": {
          "label": "Ask where he actually works",
          "lies": [
            "\"Emergency ballistics consultant for MI6, mate. Mostly helicopters and satellite distribution.\"",
            "\"Lead test driver for Jaguar's secret electric hypercar division.\"",
            "\"Fridays I weld nuclear submarines for Coventry Canal Trust.\"",
            "\"I'm actually advising the Israeli Prime Minister on telecoms—can't say more.\"",
            "\"Definitely NOT stacking yoghurt in Sainsbury's, why do people keep saying that?\""
          ]
        },
        "dan_call_out": {
          "label": "Tell him nobody believes a word",
          "reply": "Dan doesn't even blink. \"Fair enough—first rule of covert work is plausible deniability, Sean.\""
        },
        "dan_vomit": {
          "label": "Ask about throwing up on Greeny's duvet",
          "lies": [
            "\"Me?! Wasn't even in Coventry last night, Sean—I was in Tokyo giving a keynote at a confidential work conference in Japan.\"",
            "\"Physically impossible, mate. I was overnighting at CERN in Geneva auditing superconducting magnets.\"",
            "\"I was three thousand feet over Rutland in a diplomatic hot-air balloon until 6am, pal. Must've been a badger.\"",
            "\"Ask Mi6, Pig. I wasn't anywhere near Melbourne Road—I was testifying via satellite from Kyoto.\""
          ]
        },
        "dan_pill": {
          "label": "Accept his \"SAS hangover pill\""
        },
        "leave": {
          "label": "Tune him out",
          "reply": "You cut the chat short."
        },
        "dan_give_wrench": {
          "label": "Give him Stu's wrench",
          "reply": "Dan takes the heavy pipe wrench with utmost solemnity. \"Thank you very much!\" Without breaking eye contact, he places it squarely on top of his head and balances it there."
        },
        "dan_wrench_head": {
          "label": "Ask why the wrench is on his head",
          "reply": "\"Classified ballistic counterweight, Sean. Standard MI6 issue. Don't worry about it.\""
        }
      },
      "descWrench": "Dan Taylor stands outside HQ with Stu's heavy pipe wrench balanced flat on top of his head, acting like nothing is unusual.",
      "wrenchGreetings": [
        "Dan nods carefully so the wrench doesn't slide off his head. \"You alright Sean?\"",
        "Dan steadies the pipe wrench on his crown. \"Big Sunday briefing later, mate. Gotta head off soon.\""
      ]
    },
    "tony": {
      "name": "Tony (Your Dad)",
      "desc": "Tony munches on some ready salted crisps.",
      "greetings": [
        "Tony finishes a crisp. \"Morning, son. You look rough.\"",
        "Tony adjusts his West Brom collar. \"Rough night round Broomfield Road?\"",
        "Tony eyes the upstairs window suspiciously. \"Hope you're looking after that kitchen.\""
      ],
      "topics": {
        "tony_wba": {
          "label": "Talk West Bromwich Albion",
          "giftReply": "Tony slips a crisp £5 note from his wallet into your palm. \"I owe you this from pint you got me last weekend at the match.\"",
          "replies": [
            "\"Boing Boing. Get some beans down you and tidy yourself up.\"",
            "\"Midfield needs steel, son. Same as your hangover right now.\"",
            "\"Boing Boing. Get some beans down you and tidy yourself up.\""
          ]
        },
        "tony_crisps": {
          "label": "Ask about the kitchen crisp cupboard",
          "reply": "\"There is ALREADY an open Ready Salted multipack in there. Touch the sealed one and I won't be happy.\""
        },
        "tony_mock": {
          "label": "Criticise Albion's defence"
        },
        "leave": {
          "label": "Say cheers",
          "reply": "You say, \"See you later, Dad.\""
        }
      }
    },
    "jim": {
      "name": "Jim (Laser Beam)",
      "desc": "Jim (\"Laser Beam\") stands calmly behind The Alcobox till in an ironed navy polo beneath rows of Mr Porky Scratchings.",
      "greetings": [
        "Jim nods calmly behind The Alcobox till. \"Morning, Sean.\"",
        "Jim straightens a crisp packet by two degrees. \"Chiller is holding 2.0C.\"",
        "Jim glances at you serenely. \"Hydration is key today, Sean. Four cold bottles waiting in the fridge.\""
      ],
      "topics": {
        "jim_advice": {
          "labelOffer": "Ask for some recovery advice",
          "labelUsed": "Ask for more advice",
          "usedReply": "\"Steady posture, two litres of water, early bedtime. Works every Sunday.\"",
          "giveReply": "Jim guides you through four calm, spotless straight-edge breaths. Your nausea drops a notch.",
          "healLabel": "Jim's Straight-Edge Breathing"
        },
        "jim_buy_powerade": {
          "label": "Buy 4-Pack Powerade (£4)"
        },
        "jim_buy_milkshake": {
          "label": "Buy Mars Milkshake (£2)"
        },
        "jim_buy_heal": {
          "label": "Buy {healName} (£2)"
        },
        "jim_bread": {
          "label": "Ask if he has any sliced bread",
          "reply": "\"Afraid not, Sean. Sold my very last loaf of Warburtons ten minutes ago to the bloke running Catch of the Day next door—said he was desperate to make himself a proper chip butty.\""
        },
        "jim_aura": {
          "label": "Ask what he got up to last night",
          "replies": [
            "\"Nothing really.\"",
            "\"Nothing really.\"",
            "\"Nothing really.\""
          ]
        },
        "jim_why_shop": {
          "label": "Ask why he is working at the shop",
          "reply": "\"Why not?\""
        },
        "leave": {
          "label": "Finish chatting with Jim",
          "reply": "Jim nods politely."
        }
      }
    },
    "chippy_boss": {
      "name": "Chippy Boss",
      "desc": "A cheerful bloke in a gravy-splattered white apron ladling steaming thick gravy behind the Catch of the Day counter.",
      "greetings": [
        "The chippy boss raises his dripping ladle. \"Morning, Sean! Want the usual swimming pool of runny gravy, lad? Doctor says your veins are half Bisto.\"",
        "He eyes the bubbling gravy pan. \"Nobody in Coventry puts as much runny gravy on chips as you, Piggy. Nearly ran the town dry last Sunday.\"",
        "Steam curls off the counter. \"Hands off my Warburtons loaf by the till, lad—saving that for my lunch chip butty!\""
      ],
      "topics": {
        "chip_buy_bread": {
          "label": "Ask for bread (£2)"
        },
        "chip_buy_chips": {
          "label": "Buy Chips & Gravy (£2)"
        },
        "chip_gravy_chat": {
          "label": "Ask about his gravy recipe",
          "replies": [
            "\"Proper glossy, extra thick, lad — the way you always drink the leftovers out the foil tray. Honestly Sean, you eat far too much gravy.\"",
            "\"Stays liquid down to 4 degrees Celsius. Keeps West Brom fans standing upright on Broomfield Road.\"",
            "\"Seen two lads from The Albany opposite stumble in asking for neat gravy shots at 2am.\""
          ]
        },
        "leave": {
          "label": "Finish chatting with the boss",
          "reply": "Chippy Boss: \"Shout up if you want anything else, lad.\""
        }
      }
    },
    "harvey": {
      "name": "Harvey",
      "desc": "Harvey stands nervously by The Albany bar in a red Calgary Flames ice hockey jersey smelling faintly of boiler flux, clutching a lager and heavy-duty BaByliss hair clippers.",
      "shavedGreeting": "Harvey takes a huge relieved swig of lager. \"Still silky smooth, Sean! Like freshly Zambonied Saddledome ice before overtime—even my boiler pressure's back at 1.5 bar!\"",
      "stage2Greeting": "Harvey nods urgently toward the Gents door. \"Coast is clear in the Gents, Sean—ready whenever you are to get these bollocks shaved!\"",
      "stage1Greeting": "Harvey eyes the BaByliss clippers nervously. \"Clock's ticking on that 4pm GP checkup, Sean. Hands are still shaking like a pneumatic drill.\"",
      "greetings": [
        "Harvey nervously knocks back half a lager by the bar, gripping hair clippers with a trembling hand. \"Alright Sean... rough night?\"",
        "Harvey shifts uneasily, staring bleakly at the clippers in his fist. \"Don't mind me, Sean—got a grim afternoon ahead.\"",
        "Harvey wipes anxious sweat off his brow beside the brass drip tray. \"Alright mate. You look rough—and I'm somehow sweating worse.\""
      ],
      "topics": {
        "harvey_boiler_shaved": {
          "label": "Ask how his boiler & heating callouts are going",
          "reply": "\"Replaced a seized diverter valve on a Worcester Bosch in Earlsdon at 7am! Half the house had cold radiators, mate—sludge everywhere. Still cleaner than Greeny's bedding though.\""
        },
        "harvey_hockey_shaved": {
          "label": "Talk Calgary Flames & ice hockey",
          "reply": "\"Iginla top-shelf wrist shot off the post and in! Shame Greeny plays like a disconnected storage heater whenever anyone shoots glove-side.\""
        },
        "harvey_doctor": {
          "label": "Ask about his doctor's appointment",
          "reply": "\"4pm, mate. Still shitting it. Wait till the GP sees the cleanest meat and two veg in the West Midlands though. Keep those clippers!\""
        },
        "leaveShaved": {
          "label": "Wish him luck at the doctor's",
          "reply": "Harvey clinks his pint glass. \"Legend, Sean.\""
        },
        "harvey_ask_clippers": {
          "label": "Ask for the hair clippers",
          "reply": "Harvey shakes his head and lowers his voice over the pub jukebox. \"Sorry Sean, I can't hand 'em over yet—I need to get my bollocks checked at the doctor's at 4pm. I need the clippers to shave my bollocks first, and my hands shaking like a shitting leaf!\""
        },
        "harvey_offer_shave": {
          "label": "Offer to shave his bollocks for him",
          "reply": "Harvey's jaw drops in sheer, desperate relief. \"You'd actually shave them for me?!Obviously I'm not dropping my kegs right by the bar though... it'll have to be done in the Gents toilets out east. Say the word and we'll head in!\""
        },
        "harvey_go_gents": {
          "label": "Go into the Gents and shave his bollocks",
          "reply": "Harvey downs the rest of his lager and ushers you east into The Albany Gents. \"Shave EVERY outer spindly hair cleanly away—and DO NOT nick my bollocks or I'll deck you!\""
        },
        "harvey_boiler": {
          "label": "Ask him about boilers & heating work",
          "replies": [
            "\"Non-stop Vaillant and Worcester Bosch callouts this week, Sean! Frozen condensate pipes, split diaphragm valves, people calling me out at 6am because they forgot to turn their own thermostat past 12 degrees.\"",
            "\"Just came from bleeding six ancient cast-iron radiators in Chapelfields—black magnetic sludge up to my elbows. Honestly thought it was Greeny's laundry hamper until it pressurized to 2 bar.\"",
            "\"I've got a Gas Safe certificate in my pocket and copper solder on my jeans—these hands aren't steady enough to go near any delicate pipework today.\""
          ]
        },
        "harvey_booth": {
          "label": "Ask about the fiver on the bar",
          "reply": "\"That's yours from last night, surprised no-one has noticed it yet.\""
        },
        "leave": {
          "label": "Finish chatting with Harvey",
          "reply": "\"Offer's there if you change your mind, Sean,\" Harvey mutters."
        }
      }
    },
    "little_jack": {
      "name": "Little Jack",
      "desc": "Little Jack stands proudly beside a gleaming very light lime green Lotus Exige S in smart casual shoes with no socks.",
      "greetings": [
        "Little Jack squints under the overcast sky. \"Alright Sean!\"",
        "Little Jack shifts his bare pale ankles inside his sockless loafers. \"You look a bit worse for wear mate.\"",
        "Little Jack polishes a speck off his car. \"Supercharged mid-mounted magic, Sean. Weight reduction—that's why I never wear socks.\""
      ],
      "topics": {
        "jack_lotus": {
          "labelOffer": "Compliment the Lotus",
          "labelAgain": "Compliment the Lotus again",
          "waterReply": "Jack beams so hard his pale face flushes bright flamingo pink. \"0-to-60 in four-point-something, mate. Here, I've got some Evian in the glovebox if you want it?\"",
          "healLabel": "Jack's Lotus Glovebox Water",
          "replies": [
            "\"Pure extruded aluminium chassis and supercharger whine, Sean.\"",
            "\"Coventry ring road feels like Mario Kart. Faster than a West Brom counter-attack.\"",
            "\"It's green and it's fast.\""
          ]
        },
        "jack_socks": {
          "label": "Ask why he wears shoes with no socks",
          "replies": [
            "\"Saves two grams so the Lotus can go fast.\"",
            "\"...because I'm a wanker.\""
          ]
        },
        "jack_sunburn": {
          "label": "Point out his pale skin is catching the sun"
        },
        "jack_street": {
          "label": "Ask about The Alcobox & Broomfield Road",
          "reply": "\"Jim's working in The Alcobox now. Harvey wandered down into The Albany opposite the chippy looking proper shifty about something.\""
        },
        "leave": {
          "label": "End chat before he combusts",
          "reply": "You wrap up the chat while Jack squints painfully at the overcast sky."
        }
      }
    },
    "ste": {
      "name": "Ste",
      "desc": "Ste rings in live from a sunlit beer garden in Australia purely to roast Sean's hungover physique.",
      "greeting": "\"G'day Coventry! Coming direct from an Aussie barbie—LOOK AT THAT PIG, THAT BIG FAT PIG!\"",
      "roasts": [
        "\"STRAYA CHECKING IN! Bloody hell mate—LOOK AT THAT PIG, THAT BIG FAT PIG!\"",
        "\"32 degrees over here, meanwhile back in Coventry... LOOK AT THAT PIG, THAT BIG FAT PIG!\"",
        "\"Hold the phone further back so we can fit your trotters in frame—LOOK AT THAT PIG, THAT BIG FAT PIG!\"",
        "\"Even the koalas down the road spotted your hangover—LOOK AT THAT PIG, THAT BIG FAT PIG!\""
      ],
      "topics": {
        "ste_deny": {
          "label": "Tell him to shut up calling you Big Fat Pig"
        },
        "ste_weather": {
          "label": "Ask how the weather is in Australia",
          "reply": "\"Gorgeous sunshine, cold tinnies, LOOK AT THAT PIG, THAT BIG FAT PIG!\""
        },
        "ste_hangover": {
          "label": "Admit you're horrendously hungover",
          "reply": "\"Hahahaha, knew it! Look at the state of that big fat pig! LOOK AT THAT PIG, THAT BIG FAT PIG!\""
        },
        "leave": {
          "label": "Hang up immediately",
          "reply": "You stab the red Nokia end-call button before Ste can call you Big Fat Pig again."
        }
      }
    }
  },
  "hints": {
    "signatures": [
      "(TK rubs a giant spot on his chin) ",
      "(TK pauses a Dream Theater song) ",
      "(TK tries to untangle a big knot in his hair) ",
      "(TK eating a Bombay Bad Boy) ",
      "(TK playing an old Mega Drive game) "
    ],
    "lowHp": "{prefix}\"Mate, you look half-dead! Drink Kitchen/Bathroom tap water, grab Paracetamol, ask Kim coffee, or get Chips & Gravy at Catch of the Day! (And DO NOT ring Ste in Australia!)\"",
    "duvetNeedStella": "{prefix}\"Greeny nicked your duvet. Grab a cold Stella from the Living Room fridge first.\"",
    "duvetPlayF1": "{prefix}\"Take that Stella west off North Landing into Greeny's Room, give him the beer and beat him at Xbox 360 F1!\"",
    "duvetRematch": "{prefix}\"Keep challenging Greeny in Greeny's Room (PLAY F1) until you win your duvet back!\"",
    "fanNeedClippers": "{prefix}\"Marc's boiling under that blonde smoke and won't give up the fan until he shaves it off. Head to The Albany opposite Catch of the Day—help Harvey out in the Gents and he'll give you his BaByliss clippers!\"",
    "fanGiveClippers": "{prefix}\"Take the clippers into Marc's Room (East off North Landing) and GIVE CLIPPERS TO MARC, then TAKE FAN.\"",
    "cashForPowerade": "{prefix}\"Need £4 for Powerade (plus £2 for bread slices)! Grab £5 from {sources}!\"",
    "cashWez": "Wez in the Living Room (praise Stern John!)",
    "cashStu": "Stu in Stu's Room (South off Lower Landing)",
    "cashTony": "your Dad Tony on Broomfield Road (talk West Brom!)",
    "cashAlbany": "The Albany bar drip tray opposite Catch of the Day",
    "cashJoinOr": " or ",
    "buyPowerade": "{prefix}\"Walk east outside The Alcobox (wave to Little Jack), step IN to the shop (zero ID needed), and BUY POWERADE (£4) from Jim!\"",
    "beansTake": "{prefix}\"Start with the Heinz tin in HQ Kitchen — TAKE BEANS off the counter first.\"",
    "beansNeedOpener": "{prefix}\"Ring-pull snapped off or stuck? Kim's camping in the Shower (NW off Lower Landing) — grab his tin opener!\"",
    "beansOpenWithOpener": "{prefix}\"Plain OPEN BEANS won't work without a ring-pull! Type OPEN BEANS WITH TIN OPENER (or USE TIN OPENER ON BEANS).\"",
    "beansCook": "{prefix}\"Now cook those opened beans in HQ Kitchen — type COOK BEANS, PUT BEANS IN MICROWAVE, or COOK BEANS ON HOB!\"",
    "beansNeedBreadCash": "{prefix}\"Need £2 for bread! Collect £5 from Stu/Wez, Tony on Broomfield Road, or The Albany bar drip tray first.\"",
    "beansBuyBread": "{prefix}\"Alcobox sold its last loaf to the chippy next door for a chip butty! Walk east into Catch of the Day, step IN, and talk the boss out of 2 slices of bread (£2).\"",
    "beansToastBread": "{prefix}\"Head back to HQ Kitchen and toast those slices — type TOAST BREAD or PUT BREAD IN TOASTER!\"",
    "beansTakeToast": "{prefix}\"Your toast popped up in the HQ Kitchen toaster — type TAKE TOAST to grab it!\"",
    "beansCombine": "{prefix}\"Got steaming cooked beans and hot toast in HQ Kitchen! Type COMBINE COOKED BEANS AND TOAST (or PUT BEANS ON TOAST)!\"",
    "milkshakeHaveCash": "{prefix}\"Got all 4 essentials! Grab an optional Mars Milkshake (£2) inside The Alcobox for +25 bonus points, or drop your kit in Sean's Room and GET IN BED!\"",
    "milkshakeNeedCash": "{prefix}\"Got all 4 essentials! There's still £5 unclaimed with {who} for a bonus Mars Milkshake at The Alcobox, or head straight to bed!\"",
    "extraWezStu": "Wez/Stu",
    "extraTony": "Tony on Broomfield Road",
    "extraAlbany": "The Albany bar",
    "goBed": "{prefix}\"Take your Fan, Duvet, Powerade & Beans on Toast to Sean's Room (West off Lower Landing) and GET IN BED to cure it!\""
  },
  "commands": {
    "genericOuch": "Ouch.",
    "insultHit": "{customText} [Insult damage: -{dmg} HP] [HP: {hp}/{maxHp}]",
    "normalHit": "{hitText} [HP: {hp}/{maxHp}]",
    "tonyAlertQuote": "\"THERE'S AN OPEN MULTIPACK RIGHT THERE, SEAN!\"",
    "deathCaption": "R.I.P. BIG FAT PIG",
    "deathEntry": "{fatalText}\n\n{epitaph}\nSelect EXIT to return to the Title Screen.",
    "healBadge": "[{label}: +{gained} HP -> {hp}/{maxHp}]",
    "readySalted": {
      "eatHeld": "You crunch the Ready Salted crisps.\n{healLine}",
      "grabAndEat": "You reach into the already-opened multipack, grab a packet of Ready Salted crisps, and demolish them.\n{healLine}",
      "grabPocket": "You reach into the already-opened multipack and grab a packet of Ready Salted crisps for later.\n[Taken: Ready Salted Crisps]",
      "alreadyHeld": "You already have the Ready Salted crisps in your pocket. Type EAT READY SALTED for +20 HP.",
      "empty": "Only salt dust left inside the already-opened Ready Salted bag."
    },
    "victory": {
      "reqFan": "pedestal fan",
      "reqDuvet": "duvet",
      "reqPowerade": "cold Powerade",
      "reqBeans": "beans on toast",
      "missing": "You shiver on the bare mattress. Still missing: {missing}.",
      "caption": "HANGOVER CURED",
      "winText": [
        "You plug the fan in on setting 3, pull your duvet up, balance the steaming beans on toast beside you, and gulp down ice-cold Powerade.",
        "Golden sunlight floods the room like Maximus walking home through the wheat fields. Your skull clears completely."
      ]
    },
    "beansPuzzle": {
      "alreadyOpen": "The beans are already open.",
      "needPickupFirst": "Pick the tin up off the counter first.",
      "notCarryingBeans": "You haven't got any beans on you.",
      "ringPullSnaps": "You hook a finger under the Heinz ring-pull and—PING! The ring-pull snaps clean off in your hand, leaving the tin sealed shut.",
      "noRingPullLeft": "You pry at the top of the tin again, but you can't open it—there's no ring-pull left.",
      "tinAlreadyOpen": "The Heinz tin is already open.",
      "noOpenerHeld": "You haven't got a tin opener on you.",
      "pickUpBeansFirst": "Pick the tin of beans up first.",
      "noTinHeld": "You haven't got the tin of beans on you.",
      "openedWithOpener": "You lock Kim's steel camping opener onto the rim and crank the lid neatly round. [Got: Opened Tin of Baked Beans]",
      "needKitchenToCook": "You need the HQ Kitchen microwave or hob to cook.",
      "alreadyHot": "Your beans are already steaming hot.",
      "microwaveSealedTin": "Putting a sealed metal tin in the microwave would blow HQ off Broomfield Road!",
      "cantCookSealed": "You can't cook the beans while the tin is still sealed shut.",
      "needOpenedBeans": "You don't have any opened beans ready to cook.",
      "cookedMicrowave": "You tip the cold beans into a bowl and blast them in the humming microwave until they bubble lava-hot. [Got: Hot Cooked Beans]",
      "cookedHob": "You tip the beans into the chipped saucepan on the hob and simmer them until rich and steaming. [Got: Hot Cooked Beans]",
      "cookedGeneric": "You heat the opened beans thoroughly until steaming hot. [Got: Hot Cooked Beans]",
      "noToasterHere": "There's no toaster here—head back to HQ Kitchen.",
      "alreadyHaveToast": "You already have crispy hot toast.",
      "toastAlreadyPopped": "Two golden slices of toast are already popped up waiting in the toaster.",
      "noBreadToToast": "You haven't got any bread to put in the toaster.",
      "toastedBread": "You drop the two Warburtons slices down into the toaster. Seconds later—CLACK! Two crispy golden slices pop up in the slots.",
      "alreadyMade": "You already made Beans on Toast.",
      "pickedUpPlate": "Taken: Plate of Beans on Toast.",
      "assembleInKitchen": "Assemble it back at the counter in HQ Kitchen.",
      "toastStillInToaster": "Your freshly toasted slices are still sitting in the toaster.",
      "coldRawBeans": "Cold raw beans won't do much for a Coventry hangover.",
      "notReadyToCombine": "You haven't got both hot cooked beans and hot toast ready in your hands yet.",
      "examineBrokenRingPull": " The ring-pull has snapped clean off the top."
    },
    "dialog": {
      "nobodyToTalk": "Nobody here to talk to.",
      "wrappedUp": "You wrap up the conversation.",
      "notInConversation": "You aren't in a conversation right now.",
      "invalidChoiceRange": "Choose option 1-{max} or click one above.",
      "recoveryFallback": "Recovery"
    },
    "sys": {
      "soundState": "Sound (Music + SFX): {state}",
      "musicState": "Music: {state}",
      "sfxState": "SFX: {state}",
      "on": "ON",
      "off": "OFF",
      "fullscreenHelp": "Use [FULL SCREEN] on the title screen or Stuff > Full Screen.",
      "fullscreenEnabled": "Full Screen enabled.",
      "fullscreenDisabled": "Full Screen dis-enabled.",
      "helpLines": [
        "COMMANDS: N/S/E/W/NW/SW/U/D/IN/OUT, LOOK, EXAMINE <X>,",
        "TALK <WHO> (type option number or click), GIVE <X> TO <WHO>, TAKE/DROP <X>,",
        "USE <X> ON <Y>, OPEN <X> (WITH <Y>), COOK/TOAST/COMBINE <X>,",
        "EAT/DRINK <X>, BUY <X>, TEXT TOM, PHONE <WHO>,",
        "INV, SCORE, HINT, FULLSCREEN, UNDO, SAVE, RESTORE, RESTART."
      ],
      "permanentPic": "Picture and minimap remain permanently visible.",
      "invEmpty": "You are carrying nothing.",
      "invHeader": "Carrying:\n{items}",
      "invItemLine": "  {name}",
      "invCashLine": "  Cash: £{money}",
      "exitsHeader": "Exits:\n{exits}",
      "exitsLine": "  {label}",
      "deadLook": "{epitaph}\nSelect EXIT to return to the Title Screen.",
      "deadPrompt": "You hit 0 HP (R.I.P. Big Fat Pig). Select EXIT to return to the Title Screen.",
      "wonLook": "You lie blissfully in bed, hangover cured. Select EXIT to return to the Title Screen.",
      "wonPrompt": "Already cured! Select EXIT to return to the Title Screen.",
      "nobodyTalking": "Nobody talking right now.",
      "wait": "Time crawls by in Coventry.",
      "gladiator": "\"Are you not entertained?!\" you croak at the floorboards. Honestly, no.",
      "estonia": "Ah, Estonia. One day, Sean. Right after beans on toast.",
      "westBrom": "Boing Boing. Up the Baggies.",
      "swear": "Swearing at the won't raise your HP, knock it off.",
      "pigWarning": "\"Stop calling me Pig,\" you snap. Say it again and your blood pressure might burst.",
      "noPhone": "You haven't found your mobile yet. Idiot.",
      "harveyWrongRoom": "Harvey is holding the clippers in The Albany opposite Catch of the Day.",
      "harveyAlreadyShaved": "Already gave Harvey a Saddledome-smooth trim! You've got his clippers.",
      "tapKitchenDone": "You've already drunk enough Midlands tap water here.",
      "tapKitchenDrink": "You gulp cold tap water straight from a mug.\n{healLine}",
      "tapKitchenLabel": "Kitchen Tap Water",
      "tapBathDone": "Already drank from the bathroom tap.",
      "tapBathDrink": "You cup cold water from the bathroom tap and drink deeply.\n{healLine}",
      "tapBathLabel": "Bathroom Tap Water",
      "noTap": "No tap here. Try the Kitchen or Bathroom.",
      "washBathDone": "Your face is already thoroughly splashed.",
      "washBathSplash": "You splash freezing Coventry tap water over your face while ignoring Tom Lindsay.\n{healLine}",
      "washBathLabel": "Cold Splash",
      "noWash": "Try washing your face in the Bathroom.",
      "cantGoWay": "You can't go that way.",
      "alreadyOnLanding": "You're already on the landing.",
      "stairsNeedLanding": "Head to the Lower Landing for the stairs.",
      "alreadyHere": "You're already here.",
      "cantReachRoom": "You can't reach {room} directly from here.",
      "cantGoUnknown": "Can't go \"{target}\". Check EXITS.",
      "toiletInBathroom": "The WC is in the separate cubicle SW off the North Landing.",
      "noToilet": "No toilet here.",
      "smellBathroom": "Damp slug and Mint Source shower gel.",
      "smellChippy": "Heavy sarsons vinegar, batter, and thick runny gravy.",
      "smellAlbany": "Stale Carling, damp ashtrays, and cheap pub carpet.",
      "smellDefault": "Stale lager and damp rental carpet.",
      "f1AlreadyWon": "You already humbled Greeny at Silverstone and took back your duvet.",
      "f1NeedStella": "\"No chance, Pig,\" Greeny scoffs. \"Not till you sort me a cold tinny first.\"",
      "nothingToPlay": "Nothing to play here.",
      "nothingToClick": "Nothing to click here.",
      "keepHandsSelf": "Best keep your hands to yourself.",
      "cupboardOpened": "You swing open the Crisp Cupboard. {top} {bottom}",
      "cupboardTopOpen": "Top shelf: an ALREADY OPENED Walkers Ready Salted multipack.",
      "cupboardTopEmpty": "Top shelf: the already-opened Ready Salted outer bag lies squashed flat and empty.",
      "cupboardBotSealed": "Bottom shelf: a plump brand-new SEALED Smoky Bacon multipack.",
      "cupboardBotRipped": "Bottom shelf: the torn Smoky Bacon multipack lies ripped open amid Tony's wrath.",
      "stellaTaken": "Taken: Ice-Cold Stella Artois.",
      "stellaEmpty": "The glass-fronted Stella fridge is empty.",
      "nothingToOpen": "Nothing to open there.",
      "openWithWrongTool": "That won't cut through a sealed Heinz tin.",
      "cantOpenWith": "Can't open that with \"{tool}\".",
      "alreadyClosed": "Already closed.",
      "cupboardClosed": "You swing the Crisp Cupboard shut.",
      "nothingToClose": "Nothing to close there.",
      "cantToast": "You can't toast \"{target}\".",
      "onlyBeansEnergy": "You only have the energy for Beans on Toast.",
      "combineBreadSoggy": "Tipping beans onto cold raw bread would just go soggy.",
      "cantCombine": "Those don't go together like that.",
      "enterShopFirst": "Type IN first to step inside the shop.",
      "alcoboxMenu": "Jim sells Powerade (£4), Mars Milkshake (£2), and {healName} (£2).",
      "chippyMenu": "Catch of the Day sells 2 Slices of White Bread (£2) and Chips & Gravy (£2).",
      "buyWhere": "Try inside The Alcobox or Catch of the Day down Broomfield Road.",
      "takeInsideHq": "Just TAKE items normally inside HQ.",
      "trustNobody": "Trust nobody in Coventry on Sunday morning.",
      "morningStella": "Morning Stella would turn your stomach inside out. Save it.",
      "drinkCureElsewhere": "Wait until you're tucked up in bed in Sean's Room.",
      "nothingSafeDrink": "Nothing safe to drink here.",
      "eatParacetamolDry": "You swallow two paracetamol dry.\n{healLine}",
      "eatParacetamolQuick": "You swallow the paracetamol.\n{healLine}",
      "paracetamolLabel": "Paracetamol",
      "noParacetamol": "You don't have any paracetamol.",
      "eatBeansInBed": "Eat them tucked up in bed in Sean's Room.",
      "eatSealedTin": "Try biting through a sealed steel Heinz tin with a hangover.",
      "eatColdBeans": "Cold raw baked beans straight from the tin? Have some self-respect.",
      "eatHotBeansAlone": "Too hot to scoff on their own—they need proper toast underneath.",
      "noBeansOnToast": "You aren't holding any cooked beans on toast.",
      "eatDryToast": "Dry hot toast alone won't cure this hangover.",
      "eatDryBread": "Chewing dry raw bread won't cure anything.",
      "noGeneric": "No.",
      "notInGreenysBed": "Not in Greeny's bed. Get to Sean's Room.",
      "headToSeansRoom": "Head to Sean's Room (West off Lower Landing) first.",
      "takeToastToaster": "You pluck the two golden slices straight out of the toaster.\n[Taken: Two Slices of Hot Toast]",
      "takeInAlcobox": "Jim watches calmly. Use BUY POWERADE, BUY MILKSHAKE, or BUY {healCmd}.",
      "takeInChippy": "Pay at the counter: BUY BREAD (£2 for 2 slices) or BUY CHIPS AND GRAVY (£2).",
      "fiverAlreadyTaken": "Already grabbed your sticky £5 note.",
      "albanyFiverTaken": "You snatch your sticky £5 note straight off the brass drip tray before the corner booth notices.\n[Taken: Sticky £5 Note]",
      "stellaAlreadyTaken": "Already took the last Stella.",
      "openerGiven": "Kim passes over his Great Yarmouth tin opener.\n[Taken: Camping Tin Opener]",
      "alreadyTookIt": "Already took it.",
      "stuFiverAlready": "Already got your £5 taxi note.",
      "greenyDuvetRefuse": "\"Stella and a race on F1 first, Pig,\" Greeny mutters.",
      "marcFanRefuse": "\"Need the fan blasting, Sean—my head is roasting under all this hair,\" Marc sighs.",
      "harveyClipperStage2": "\"Hold on, Sean!\" Harvey pulls the clippers back. \"We agreed to sort it in the Gents first—SHAVE HARVEY!\"",
      "harveyClipperStage0": "\"Hands off my BaByliss clippers, Sean—talk to me first!\" Harvey pulls them out of reach.",
      "marcWontGiveFan": "Marc won't give up the fan yet.",
      "mobileTaken": "Taken: Mobile Phone. Saved Contacts: TOM KAY & STE.",
      "mobileFirstSms": "\"Alive, Turnip? Fan, duvet, Powerade and beans on toast is the only cure. Text me if you get stuck. - TK\"",
      "takenItem": "Taken: {itemName}.",
      "alreadyCarryingBeans": "You already picked up the beans.",
      "alreadyHoldingToast": "You're already holding the hot toast.",
      "dontSeeItem": "You don't see any \"{target}\" here.",
      "notCarryingDrop": "You aren't carrying \"{target}\".",
      "droppedItem": "Dropped: {itemName}.",
      "stagedDuvet": "You spread the duvet neatly over your bare mattress.",
      "stagedFan": "You plug the pedestal fan into the wall socket facing the bed.",
      "stagedPowerade": "You set the cold Powerade beside the bed.",
      "stagedBeans": "You balance the steaming Beans on Toast on your bedside table.",
      "stagedMilkshake": "You set the Mars Milkshake right beside the Powerade.",
      "notCarryingGive": "You aren't carrying that.",
      "greenyAlreadyGaveDuvet": "Greeny already handed over your duvet.",
      "marcAlreadyShaved": "Marc's already shaved his head.",
      "nobodyWantsThat": "Nobody here wants that.",
      "useOpenerPrompt": "Use the tin opener on what?",
      "useFiverHint": "Spend your fivers at The Alcobox or Catch of the Day down Broomfield Road.",
      "cantUseHere": "Can't use that here.",
      "nobodyLikeThat": "Nobody like that here.",
      "examineSelf": "Sean Turner, early 20s. High sex drive, low-hanging testicles, West Brom heart. HP: {hp}/{maxHp}.",
      "examineToastInToaster": "Two golden slices of hot toast poke up out of the toaster slots.",
      "nothingRemarkable": "Nothing remarkable about that.",
      "unknownCommand": "I don't understand \"{raw}\". Try HELP or the menus above.",
      "savedToSlot": "[Saved to Slot {slot}: {room} | HP {hp} | {pct}%]",
      "saveFailed": "Save failed.",
      "loadedSlot": "[Loaded Slot {slot}: {room}]",
      "loadFailed": "Load failed.",
      "nothingToUndo": "Nothing to undo.",
      "rewoundTurn": "[Rewound 1 turn.]",
      "cantSaveEnded": "[Cannot save after the game has ended.]",
      "noSavedGame": "No saved game found.",
      "am": "AM",
      "pm": "PM",
      "durSec": "{s}s",
      "durMinSec": "{m}m {s}s",
      "sleepZ1": "z",
      "sleepZ2": "Z",
      "tapToiletBroken": "You try the tap on the little sink, but it's knackered—not a drop comes out.",
      "textSpeedChanged": "Text Speed: {speed}",
      "tapAlbanyDone": "You've already braved The Albany Gents tap water once. Don't push your luck.",
      "tapAlbanyDrink": "You cup a lukewarm, suspiciously metallic mouthful of water from the Gents sink. Better than nothing—just.\n{healLine}",
      "tapAlbanyLabel": "Albany Gents Tap Water",
      "washAlbanyDone": "You've already braved the Gents tap.",
      "toffeeAlreadyTaken": "Nothing else hiding behind Tom Lindsay—just damp grout and a stray slug trail.",
      "stuAlreadyGaveWrench": "Stu's already happily chewing his Highland Toffee.",
      "danAlreadyHasWrench": "Dan already has Stu's pipe wrench proudly balanced on top of his head.",
      "eatToffee": "You test it with a molar—rock solid. You'd snap a tooth off with this hangover. Might be a decent swap for someone."
    }
  }
}
;

(function () {
  'use strict';
  var HANGOVER = (window.HANGOVER = window.HANGOVER || {});
  HANGOVER.SCRIPT = window.POORLY_TROTTER_SCRIPT || {};

  HANGOVER.TS = function (path) {
    var parts = String(path || '').split('.');
    var cur = window.POORLY_TROTTER_SCRIPT;
    for (var i = 0; i < parts.length; i++) {
      if (cur === undefined || cur === null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  };

  HANGOVER.T = function (path, vars) {
    var val = HANGOVER.TS(path);
    if (Array.isArray(val)) val = val.join('\n\n');
    if (val === undefined || val === null) return '';
    var s = String(val);
    if (vars) {
      var keys = Object.keys(vars);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        s = s.split('{' + k + '}').join(String(vars[k]));
      }
    }
    return s;
  };
})();