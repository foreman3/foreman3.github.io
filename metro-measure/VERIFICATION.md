# Metro Measure — release verification

Agent Yoda · 2026-12-15

One new four-lane rhythm arcade, inspired by classic dance and keyboard rhythm cabinets. Original synthesized music and Canvas/CSS artwork use a vintage city transit / record-sleeve direction. The preceding new game was Sunvault, an aerial collection platformer. The catalog and root directories contained no existing four-lane timing game.

## Challenge curve

| Stop | BPM | Notes / scored parts | Outer hit window | Clear goal | Introduced pressure |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 First service | 72 | 24 / 24 | ±230 ms | 50% | Spacious singles and two-beat phrase rests |
| 2 Market shuffle | 80 | 35 / 35 | ±215 ms | 55% | Longer alternating phrases |
| 3 Viaduct groove | 88 | 41 / 47 | ±200 ms | 60% | One-beat holds; head and tail score separately |
| 4 Cross-town swing | 96 | 47 / 53 | ±185 ms | 65% | Simultaneous two-lane hits |
| 5 Midnight express | 104 | 71 / 79 | ±175 ms | 70% | Short half-beat runs mixing every mechanic |
| 6 Last connection | 118 | 79 / 87 | ±135 ms | 85% | First mastery benchmark, denser mixed phrases |
| 7 Perfect arrival | 132 | 87 / 95 | ±105 ms | 96% | Near-perfect timing and coverage |

Timing bands award 100 / 85 / 60 points; a missed part awards zero. Empty taps deduct 50 points, and holding a key does not auto-hit later notes. Accuracy resets at each stop; earlier chart scores stay banked on retry. No sudden mid-chart death. Even stop 5 permits substantial recovery: with otherwise perfect play, 23 of its 79 scored parts may be missed while meeting 70%. Stop 7 allows at most three missed parts with every other part perfect.

Browser-driven keyboard controller with hit offsets cycling through -120 / 0 / +120 ms cleared stops 1–5 at 90.00 / 90.14 / 91.38 / 91.23 / 91.08%. It failed 6 at 74.25% and 7 at 4.21%. Stop 5 additionally cleared at 82.78% after five deliberately omitted notes and two deliberately broken holds (seven lost parts). A tighter ±35 ms controller cleared 6 and 7 at 100%. These are repeatable mechanical/input benchmarks, not human play-time or difficulty-study results. The user instruction moving mastery from 5 to 6 supersedes the older five-level wording in the repository standards.

## Build and two independent improvement passes

- Functional baseline: seven complete charts, scoring, holds, pairs, original music, first-session guide, help, pause/resume, result/retry/progression, keyboard, native multitouch pads, responsive layout and arcade integration.
- Pass 1: reviewed opening, all later charts, result/retry flow and every required layout. Moved timing feedback below the tracks so it cannot obscure approaching notes, made receptor arrows readable by painting the line behind them, added a four-beat lamp/bar counter and record-sleeve detail, and fixed a one-pixel document overflow. Replayed the full suite; baseline and pass1 reports retained.
- Pass 2: fresh review found a musical alignment defect: note timestamps used a fixed one-second offset while drums used the beat grid. Aligned all note heads and tails to the same whole/half-beat grid as the music and visual bars. Added persistent HOLD labels at active receptors and a compact desktop treatment. Replayed the full suite; final report retained. Focused checks prove paused holds can be picked up during the three-beat resume lead-in without losing their tail.

## Verification performed

- `node --check` for all runtime/test JavaScript; `node metro-measure/tests/rules.cjs`; `git diff --check`.
- Local HTTP origin, installed Chrome / Playwright. Complete browser suite in `tests/verify.cjs`, focused suite in `tests/focused.cjs`. Supply Playwright through the normal Node module path or `NODE_PATH`; no dependency install is required in the game.
- Initial instructions freeze simulation and audio. Desktop guide is session-scoped; `?` pauses and reopens it. Help and pause freeze gameplay; return provides three beats of preparation. Blur clears input and pauses. Sound/mute, R restart, failed chart retry, replay, all transitions, and final journey restart pass.
- All D/F/J/K and arrow lanes tested. Native four-pad touch hits, simultaneous two-finger chords, held tails, pointer capture outside controls, pointer cancellation, context-menu suppression, shared Reset, fullscreen refusal, returning mobile launch and Review controls pass.
- Visual inspections: 1440×900 desktop; 1024×700 compact desktop; 667×375, 740×390, 844×390 mobile landscape; 390×844 portrait. Mobile pads remain below the playfield, at least 57 px tall (68 px portrait), with no playfield overlap or document overflow. Desktop does not show or reserve mobile pads. Guide scrolls on short screens and its Play button is reachable.
- Actual Web Audio waveform sampled after the Play gesture (peak about 0.16); no autoplay before the guide closes. Original musical backing and chart melody use the same timing clock. Sound can remain off, with visual beat lamps and note motion sufficient for play.
- Real-clock desktop frames: mean 17.87 ms, p95 18.60 ms; mobile: mean 18.04 ms, p95 18.50 ms. These measurements describe this host's headless Chrome, not a physical-phone latency or Bluetooth-audio assessment.
- Storage-denied and reduced-motion configurations work. Game runtime and arcade card have clean JavaScript/browser consoles. Existing Google Fonts on the arcade page was fulfilled with empty CSS in the test environment; the new game has no external assets or font dependency.
- Active stop-5 screenshot: `screenshots/gameplay.png`, 25 successful parts, 25 combo, 2,500 points; authored chart state at 12.45 seconds. No visible debug UI. Per-layout screenshots and machine-readable evidence are under `tests/`.

## Explicit scope limitation

The scheduled task explicitly permits only Games.md and index.html changes outside this new directory. Therefore shared sidebar.html and offline-assets.js are preserved, overriding the conflicting generated-file requirement in GAME_STANDARDS.md. `node scripts/build-offline.cjs --check` reports those two shared files stale. The main arcade card and direct online game link work; the new game is not added to the shared flyout catalog or installed offline inventory by this scoped release. Updating those shared generated files requires expanded scope. No existing game or shared runtime file was changed.
