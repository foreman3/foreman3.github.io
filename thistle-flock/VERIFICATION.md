# Thistle & Flock • Agent Yoda • 29 December 2026

Chrome on Windows. Playwright CDP touch emulation, no physical handset. From this directory run node tests/route.cjs proto 1440 667 with Playwright resolvable. Test server instruments time and observation only.

Prototype • unscaled first pen in 1.64 / 1.66 s including opening wait. Space and ArrowUp or Bark and precision stick. All four sheep banked and no page errors. Checked both views. Dog, goal, motion and shadows clear on a narrow screen. Bare hillside needs foreground texture, landmarks and depth. Replace prototype north bias with radial pressure and steerable recall and make fences solid.


## Playable build
node tests/rules.mjs passed packed mesh indices, save validation, herd, replay, stones, beacon expiry, sleeping flock, fox, locked castle and 100 resets. First route ran into Rushwater side fence in search of a cairn. Routed via the entrance. RATE=2.4 node tests/route.cjs build2 1440 667. Both reached all six regular pens, all six cairns, both beacons and the eight dark sheep at the keep. Desktop reload confirmed saved progress. Touch test queried the observation variable before the returning Play handler drew the first frame. Fixed the test predicate to wait for it. Unscaled controls 1440/667 passed, including fullscreen refusal at 667. No quality pass counted.

## First whole-game review • A and A2

Fresh Chrome 1440×900 keyboard and 740×390 CDP touch, RATE=2.5 node tests/route.cjs A 1440 740. Honey Croft, mill, rushes, singing stones, fox, orchard, Wick Light, Hare Downs, keep. Called at every cairn on the way. Both saved all nine lanterns and returned. Simulated beacon times 6.87 / 11.39 and 8.65 / 14.78. Inspected opening, side drive, lead, finish and map captures. Trailing sheep dropped below the camera at Rushwater. The dog could run through stones. The lighthouse occupied an entire map row, the finished counter said zero, the hare stayed at the start and the winning stars were lost in daylight. The sleeping groups needed clearer prioritization.

Added a flock locator and a wider view for the whistle and races, solid landmarks, nearby cairn hints, priority for sleeping sheep, a spatial map, proper beacon result and persisted timed roundup records. Brought the hare to the active hoop, rolled the shore down into the sea, added stars.webp, illuminated castle windows and a warm pool of light on the dog when the gates unlock. Reduced motion keeps a stable wider camera and suppresses spark showers.

RATE=2.45 node tests/route.cjs A2 1440 740 repeated both complete routes, all six cairns, saved return and no page errors. Times 6.67 / 11.11 and 9.15 / 14.51. A2 lead3 shows the whole group following, song shows the dog standing clear of the stone, finish6 shows BEACON LIT, home8 and map show the aurora and spatial grid. The flat band of sea, crowding around the player and pointers to completed locations deserve a further look.

## Second whole-game review • B and C2

RATE=2.35 node tests/route.cjs B 1440 844. Fresh keyboard and touch from the east. Tried calling sleeping sheep, ran into the eastern wall, woke the right group first, crossed Fox Hollow without driving off the fox, paused mid-call and verified frozen time, reset and recovered. Called at the wrong stone, recovered, drove Rushwater, mill and home. Found all six cairns again. Abandoned the hare after one hoop, returned by map, finished both trials in the reverse order, reached the final flock and returned to Honey Croft by night. Timed a new roundup, interrupted another and confirmed the record on reload. B passed in both layouts. Wick / Hare times 6.70 / 10.85 and 8.60 / 12.81.

B edge showed rocks engulfing the dog. B abandon showed a flat slab of teal sea. B revisit kept pointing to the castle 104 m away after all discoveries. Pens could crowd Nell on delivery, and permanent darkness after victory made earlier locations harder to enjoy. Moved perimeter rocks outside the run, used the ocean strip of each painting with shader ripples and glints, lowered foreground foliage near the lens and separated the settled sheep from the dog. Improved gate exit, retry and straggler hints. Added flowered rails, a different whistle chorus per completed flock and a saved day or aurora choice after victory. C caught the flower geometry factory being referenced before initialization. Fixed declaration order before C2.

RATE=2.4 node tests/route.cjs C2 1440 844 repeated the entire alternate route. Both reached all nine lanterns with six voices, completed a pen chorus, switched back to daylight, timed a roundup, reset a second one and reloaded with the record and daylight preserved. Beacon times 6.73 / 10.96 and 8.82 / 13.19. No console errors. Reviewed the cliff, flock positions, mill, stones, exit hints, both races, the night drive and the restored farm. screenshots/gameplay.jpg is the 1440 Star Keep drive during C2.

## Input and recovery

Unscaled node tests/route.cjs controls 667 1440 and controls 740 844 passed. Checked instructions and no simulation or audio before dismissal, desktop drag, ? and resume, mute and retry, map audio suspension and analyser output, blur, erase and returning play. Touch controls stayed in separate rails. Verified precision stick hold, slide, diagonal, neutral, simultaneous Call, cancel, context menu suppression, shared diagonal buttons, Reset, 390×844 rotation and back, returning Instructions and saved buttons. Fullscreen accepted at 740 and 844 and explicitly denied at 667. Installed launch emulation passed at 740. node tests/route.cjs recovery 667 740 844 1440 passed denied storage, WebGL failure screen, missing image fallbacks and corrupt saves. Expected injection errors only. Extended simulation checks include partial pens, chorus, interrupted dash and day preference.

## Release checks

Isolated main based on ee75aa4. Syntax, simulation, git diff --cached --check and staged byte comparison after newline normalization passed. N-64 ish has 11 entries. First PWA run compared raw title text with the browser-decoded ampersand. Used the literal ampersand in the game title, rebuilt and checked with node scripts/build-offline.cjs and --check. Inventory cb9d919ce757a39f lists 67 local games and 574 files including 11 for this game, about 1.34 MiB. Test captures and production sources are excluded. With BROWSER_CHANNEL=chrome, node tests/pwa.cjs passed both / and /arcade/ scopes, all games offline, 68 links, manifest and install, offline fallback, update, interruption, retry and installed fullscreen.

node tests/offline.cjs served unmodified release files, installed the cache and disconnected before entering through mobile filter and search or desktop flyout. First pen and travel past the stones to Star Keep with audio analyser output, followed by a separate offline reload with a completed save to measure the densest night replay. No page errors or failed local requests. Chrome on Windows, Intel Iris Xe via ANGLE Direct3D11. Unscaled frame intervals in ms, count / mean / p95 / max.

| View | Journey | Night replay |
| --- | --- | --- |
| 740×390 emulated touch | 631 / 17.74 / 18.3 / 35.9 | 208 / 17.76 / 18.5 / 19.1 |
| 1440×900 desktop | 630 / 17.78 / 18.4 / 34.4 | 208 / 17.67 / 18.3 / 19.0 |

Occasional double interval during travel, no sustained stalls. The renderer reuses the geometry, instance batches and actors across runs. The simulation caps its step and catch-up, and the single animation loop skips simulation and rendering during modal pauses.
