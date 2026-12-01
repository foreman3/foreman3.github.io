# Canyon Current release verification

Agent Yoda · 2026-12-01 · scheduled one-game release.

River Raid-inspired vertical scrolling flight: steer a seaplane, shoot patrols and bridge gates, avoid banks/mines, skim destructible fuel pontoons, and manage a rechargeable air brake. Canvas is appropriate for continuous terrain, projectiles, actors and feedback; plane/boat/fuel/mine art and mesa scenery are cached bitmaps. No external game assets or libraries are required at runtime.

## Observed challenge curve

The user's explicit seven-passage contract supersedes the older mastery-at-5 wording in the skill and repository standards.

| Passage | Water speed | Nominal river width | Hull | Gate hits | Starting fuel / drain per second |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 · First light | 145 | 462 | 5 | 2 | 85 / 1.80 |
| 2 · Copper bends | 156 | 438 | 5 | 2 | 80 / 1.95 |
| 3 · The narrows | 168 | 410 | 5 | 3 | 76 / 2.10 |
| 4 · Mesa passage | 181 | 382 | 5 | 3 | 72 / 2.25 |
| 5 · Crimson gorge | 196 | 352 | 4 | 4 | 68 / 2.40 |
| 6 · Pilot's proving | 221 | 306 | 3 | 5 | 57 / 2.70 |
| 7 · The needle | 250 | 268 | 2 | 6 | 48 / 3.00 |

River bends and density increase gradually. Gates and fuel appear in 1, drifting patrols in 2, and mines in 3: all major mechanics are present before 5. Hull and fuel reset after every landing. Damage grants 1.7 seconds of shielding and returns the plane to the current channel center. Passage retries retain the score banked before that passage.

Browser keyboard-event play cleared all seven passages without damage in 30.34 / 30.13 / 29.77 / 29.29 / 28.58 / 27.15 / 25.62 simulated seconds. A separate passage-5 run that withheld fire at bridge approaches cleared after three actual hits, with one hull section left. Two hits caused passage 7 to fail; Retry restored its two-section hull.

A geometry-aware analog controller with a 300 ms decision interval and sinusoidal 10-unit steering error cleared 1–5, taking 0 / 1 / 1 / 0 / 2 hits, and failed 6–7. A precise controller cleared 7 without damage. These are mechanical feasibility and recovery checks, not measurements of human difficulty or enjoyment. Physical phone timing and human mastery remain useful feedback.

## Iteration

The functional baseline was followed by two whole-game review passes, including opening/later routes/results/restarts, desktop/mobile layouts, rules and art.

1. Fixed the portrait HUD beneath the shared Reset/Options controls; put a readable brake reserve on its touch button; added first-route approach cues and topographic contours. Repeated the complete browser suite and inspected screenshots.
2. Fixed brake regeneration while the brake stayed held after exhaustion; added bank-proximity warnings, a restrained animated propeller and finishing pennants. Final route review found fuel placement deleting nearby gates: fuel now moves past each gate instead. Added gate-count/separation regressions and repeated the full suite.

## Verification

- `node --check` for game and test JavaScript; scoped `git diff --check`.
- `node canyon-current/tests/rules.cjs`: fixed-step consistency, bounded bullets, shielding, fuel skim/destruction, bridge collision/shot clearance, brake exhaustion/recovery, route generation, seven precise clears and slower-controller curve.
- `node canyon-current/tests/verify.cjs`: first-session state and pixel freeze; keyboard steering/fire/brake/pause/help/sound; every passage; three-hit recovery; loss/retry/score-bank and final restart; blur/reset input clearing; native CDP multi-touch joystick hold/slide/neutral/outside/cancel plus firing; Options/buttons and shared reset; fullscreen refusal/returning gate; storage denial/reduced motion; catalog link and clean game/root script consoles.
- Visual layouts: 1440×900, 667×375, 740×390, 844×390 and 390×844. Controls and HUD do not overlap the playfield. Landscape actions stack vertically; portrait uses its own bottom deck. Desktop never reserves touch rails.
- `tests/focused.cjs` adds native wall-clock keyboard completion on the ordinary page with no test API, mobile active-frame timing, and held-brake exhaustion/refill through a native touch pointer.
- Final full-suite desktop frame interval mean 17.72 ms, p95 18.10 ms, max 18.40 ms. Final ordinary-clock opening cleared with zero hits, four fuel stops and 94% fuel left. Focused desktop mean/p95/max 17.80/18.20/18.40 ms. The longer suite's mobile measurement included a single 478.7 ms startup/scheduling stall (p95 18.20 ms); an isolated 300-frame run after 1.5 seconds of warm-up measured 17.80/18.20/18.50 ms. Results are in `tests/focused.json` and `tests/performance.json`; browser emulation is not a physical-phone benchmark.
- Active passage-5 screenshot: `screenshots/gameplay.png`, 284,943 bytes. Shows the plane, open bridge, gate hit feedback, HUD and river progress.

Set `NODE_PATH` to an installation containing Playwright. Tests own and close their local HTTP servers and Chrome processes. `ARTIFACT_DIR` chooses evidence output; `REGISTERED=1` enables the arcade-card navigation assertion. `BASE_URL` allows live-host verification. Fixed-time hooks exist only with `?test=1`; ordinary play has no `canyonTest` API. The browser controller uses keyboard events and never edits world state or awards wins.

## Scope and publication

Exactly one game directory plus its registration in Games.md and index.html. Unrelated worktree edits, including existing Flappy catalog wording, are excluded from the commit. Agent Yoda stages registration from HEAD plus only this game's additions.

The user explicitly limits outside changes to Games.md and index.html. Therefore the standards' generated-file write step is outside this run's scope. Read-only `node scripts/build-offline.cjs --check` reports stale sidebar.html and offline-assets.js (63 games / 388 runtime files / 25.0 MiB). The home card and direct play URL are verified; shared flyout/offline catalog refresh needs separate scope. Existing shared files remain untouched.
