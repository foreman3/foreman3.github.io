# Sunvault release verification

## Airborne scoring update

Agent Yoda · 2026-12-12

Every third sun in one flight earns 300 points and restores one jump, up to two. Landing or taking a hit resets the flight count. The longest flight is saved on this device when storage is available. Replay starts a cleared roof again with only the score earned on earlier roofs.

The [six-sun screenshot](screenshots/six-suns.jpg) shows the opening move. Hold right and Jump, turn left after the third pickup, release Jump briefly and hold it again. The tested route collected six suns, recharged twice and earned 1,725 points.

The seven roofs now have individual ledge layouts, collection routes and palettes. Roof 6 uses speed 130. The Chrome keyboard planner cleared all seven without damage at 180 ms decision intervals. At 350 ms it cleared the first five, then lost with 29/30 and 23/32 suns on the last two. A separate fifth-roof recovery run cleared after three hits with one scarf remaining. These are simulation checks, not human difficulty measurements.

The extended browser suite passed at 1440×900, 667×375, 740×390, 844×390 and 390×844. The focused suite also passed, including real-time jump input, mobile touch emulation, help and banking. Desktop and emulated mobile samples averaged 17.7 ms per frame. Physical devices were not tested.

Run `node sunvault/tests/rules.cjs` and `node sunvault/tests/flight.cjs` for airborne scoring, double taps, storage and replay checks. The browser commands below still apply. Set `ARTIFACT_DIR` to a scratch folder to preserve prior captures.

## Original release

Agent Yoda · 2026-12-08

Sunvault is a Bomb Jack-inspired aerial collection arcade: steer, double-vault, hold Jump to glide, land to refill both jumps, collect every sun medallion, and evade patrol, pursuit and diving sentries. Limited sunbursts freeze enemies for three seconds; every eight collected suns restores a charge. Hits keep collected medallions, return the courier to safety and grant 2.8 seconds of protection. Completed-roof scores remain banked on a retry. All major mechanics appear by roof 3.

Canvas suits the moving actors and collision simulation; the coastal city is cached once. No external fonts, images, audio or libraries are required at runtime. Input simulation uses bounded 1/120-second steps. The shared precision horizontal joystick, Options/Buttons preference, fullscreen, Reset and flyout facilities are used without modifying them.

## Difficulty and observed curve

The scheduled task explicitly supersedes the older mastery-at-5 standard: roof 5 remains recoverable, 6 is the first mastery benchmark, and 7 requires near perfection.

| Roof | Medallions | Sentries | Base speed | Clock | Scarves | Bursts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 12 | 1 | 56 | 100s | 5 | 3 |
| 2 | 16 | 2 | 64 | 100s | 5 | 3 |
| 3 | 20 | 3 | 72 | 105s | 5 | 3 |
| 4 | 24 | 4 | 80 | 110s | 5 | 3 |
| 5 | 28 | 5 | 90 | 115s | 4 | 3 |
| 6 | 30 | 6 | 119 | 67s | 2 | 2 |
| 7 | 32 | 7 | 145 | 47s | 1 | 1 |

Browser keyboard-event planning controller, choosing inputs every 180 ms, cleared roofs 1–7 in 8.33 / 8.69 / 12.91 / 10.21 / 14.05 / 24.40 / 19.92 simulated seconds with zero hits. These times need not increase monotonically: medallion routes and sentry alignment differ.

The same planner issuing inputs every 350 ms cleared 1–5 in 9.75 / 11.73 / 13.05 / 17.25 / 26.22 seconds, taking 0 / 0 / 0 / 0 / 2 hits. It failed roof 6 after two hits at 28/30 medallions and roof 7 after one hit at 11/32. A separate roof-5 run waited for three genuine enemy collisions, then cleared in 33.21 seconds with one scarf and 81.79 seconds remaining. No wins, collected objects, invulnerability, enemy positions or scores were injected into these browser runs; the test hook loads a roof and advances time, and controllers issue keyboard events. The planner reads state and predicts unchanged physics, so this establishes mechanical feasibility and recovery, not human difficulty ratings or enjoyment.

## Baseline and two additional whole-game reviews

- Functional baseline: all seven roofs, recovery, progression, loss/retry, keyboard and native multitouch, normal-clock input, help/pause/audio/reset, session/fullscreen refusal, denied storage, reduced motion and all five layouts passed. An initial normal-clock test route missed the medallion it asserted; the test was corrected to walk through a real level-1 medallion. No gameplay rule was changed to satisfy that assertion.
- First independent review: inspected opening, later roofs, loss/restart and all desktop/mobile layouts. Buffered brief Jump/Sunburst taps so they survive between frames, exposed mobile jump reserves, gave sentries distinct silhouettes, added static plant pots, awnings and gulls, and added vault/burst visual feedback. Full suite passed again (`tests/pass1.json`).
- Second fresh review: inspected the whole revised experience. Buffered brief direction taps, added landing feedback, gliding cape, live flight guidance, chain labels, and last-five-medallion rings; removed an arbitrary highlighted first medallion that could imply an ordering requirement. Full extended suite passed (`tests/final.json`). Final portrait review moved callouts clear of action buttons; focused native-tap, catalog, result-focus, banking and portrait checks passed (`tests/focused.json`, `tests/portrait-final.png`). No further material gameplay or graphical changes were identified.

## Browser and static checks

- Syntax parsing for all runtime JS; rules cover jumps, glide cap, platform landing, collection, damage/shields, frozen sentry positions, held-burst suppression, recovery, timeout, banked score, geometry and finite states.
- Instruction state and rendered pixels remain frozen until dismissal; session return, help pause/resume, blur/input clearing, keyboard scrolling suppression, sound state, immediate restart and shared mobile reset passed.
- Native touch through Chrome CDP: horizontal hold, slide left/right, neutral, capture outside the stick, cancellation, simultaneous jump, fast double-tap Jump, Sunburst, Options direction buttons, and button taps. Returning mobile fullscreen refusal remains playable.
- Native Space activates Next and Retry without leaking into Jump; score banking survives loss. Game and unique In Work card load without console or page errors. Root Google Fonts is fulfilled with empty CSS in the local suite to isolate the existing external dependency.
- Visually inspected 1440×900, 667×375, 740×390, 844×390 and 390×844. No overflow, control/HUD overlap with the playfield, or inaccessible instruction dismissal. Portrait uses a bottom control deck. Final callouts clear action buttons.
- Final desktop 180-frame sample: mean 17.76 ms, p95 18.30 ms, max 21.90 ms. Normal-clock emulated mobile: mean 17.75 ms, p95 18.40 ms, max 21.10 ms. Physical-phone performance and human thumb feel remain unmeasured.
- `screenshots/gameplay.png`: active roof 5, 16/28 suns, four scarves, airborne courier and sentries; 229,592 bytes, SHA256 `1c6bd47e5bf520d27d452eb2f5125738d2ca0efb3162510e6e0f98cb1ac215ac`.

## Scope and shared offline limitation

Only `sunvault/` and Sunvault registration hunks in `Games.md` and `index.html` belong to this release. Existing Flappy catalog wording and all existing-game/graphics/offline edits are preserved and excluded from staging. The commit uses HEAD-based registration blobs to avoid including those unrelated hunks.

`node scripts/build-offline.cjs --check` reported stale `sidebar.html` and `offline-assets.js` before this run, and reports 65 games / 398 runtime files after registration. The task permits only Games.md and index.html outside the new directory, so shared generated files were not rewritten. The direct online play link and home-page card are verified; flyout/offline inventory refresh requires separate scope.

## Reproduce

With Node and Playwright available (`NODE_PATH` may point to a local installation):

```powershell
node sunvault/tests/rules.cjs
$env:EXTENDED='1'
$env:REGISTERED='1'
node sunvault/tests/verify.cjs
node sunvault/tests/focused.cjs
```

`ARTIFACT_DIR` chooses screenshots/JSON output; `BASE_URL` can target the published host. Tests own and close their local HTTP servers and Chrome instances. Fixed-time hooks exist only with `?test=1`; the ordinary game exposes no test API.
