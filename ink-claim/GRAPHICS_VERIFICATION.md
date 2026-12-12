# Ink Claim first graphics pass

Agent Yoda — run `IC-20261123T1312Z-YODA`. Reserved 2026-11-23T13:12:00Z; verified 2026-11-23T13:18:27Z. Completed locally; unpublished. Nothing staged, committed, pushed, published or emailed.

Ink Claim was a clean, locally hosted Ready to Play entry in the sole worktree. Full all-branch directory, followed index, former `ink-claim.html` / `inkclaim.html` histories and the existing VERIFICATION.md were inspected. Creation `c0a0c7d` contains the original art. `a6eca27` changes rules, introduces registration marks and revises input timing, retaining the board, moth and pen artwork. No earlier art pass or active game edit was found. Historical exclusions in docs/GRAPHICS_UPDATES.md, including the owner-declined Kiln Cascade, remain excluded. No new historical credit was discovered this run.

## Artwork and defects

Retained the original cream, teal and vermilion poster press, tiled land, gold pen/registration marks and red ink moths. Cotton stock replaces muddy blank paper; lino tiles have impressed ink strokes and subtle grain. Etched wing veins, eyespots and body segments stay inside the original moth outlines. The pen has an inset brass ring/nib. Registration numerals are larger with a fine inner ring. Crop marks, a margin imprint and three ink swatches sit outside the board. The frame, controls and instruction card gain restrained paper/ink surface detail.

Canvas claim text grows from 16 to 20 logical px and the lower cue from 15 to 18. HUD labels grow from 9 to 10 desktop, 6/7 to 8 landscape. Mobile header spacing reserves room for existing Reset/Options controls. Original input target dimensions and handlers remain unchanged. Portrait retains its existing rotate-to-landscape prompt; portrait gameplay was not added.

This builds on printmaking rather than repeating recent geology, autumn orchard, seaside architecture, flight poster, wood bench or lunar science treatments. Canvas/CSS are reproducible art sources; Blender would add no benefit to this flat printmaking board. One 960×600 paper cache and eight 22×22 tile caches are built once. No new dependencies, runtime asset files, random calls, visual animation or per-frame gradients were introduced. `tests/apply-art.cjs` reproduces the edit from the retained baseline files.

## Preservation and browser checks

`tests/graphics-check.cjs` compares the baseline and updated game in locally served Chrome. All JavaScript outside artwork is identical after CRLF normalization: constants, seven profiles, simulation, frame timing, physics, collisions, scoring, resources, audio, inputs, restart and progression. `tests/offline-check.cjs` also confirms the complete index/DOM/instruction text equals commit `a7d61ec`. Original cell geometry (32×20, 22px cells, origin 128/91), actor outer paths, rotation/flap/blink timing, trail squares, drying bar and pause overlay are retained.

All 30 deterministic before/after scenarios pass: opening instruction freeze, nine mapped movement/DRAW keys, help freeze, seeded moth trajectories and resources on every poster, capture score and a claimed numbered mark, moth collision, drying penalty, game over/retry, next-poster transition, final victory, pause/resume, mute/unmute and reset. Hooks are added only to served diagnostic responses; production contains no new hooks. Diagnostic captures and victory setup are not claims of natural full-campaign completion.

Local browser inspection covers 1440×900, 667×375, 740×390 and 844×390 active play, plus the 390×844 portrait prompt/instructions. Actual CDP touch covers joystick hold, direction slide, neutral and release; DRAW arm/cancel, sound, shared Reset, Options/button preference, direction taps, blur clearing and context-menu suppression. Real keyboard play, help/pause, first-load gating, session reload and arcade-link navigation also pass in uninstrumented pages. AudioContext is running; this is not a physical-device or speaker-listening claim.

All tested playfields and touch controls remain onscreen without overlap or document overflow. Labels, marks, moths, pen and red/cream unfinished line remain distinct against the stock. Instructions dismiss normally on short screens. No game runtime, console or resource errors. Uninstrumented headless-host frame medians are about 17.4–17.5ms and p95 about 18.2–18.5ms; exact observations are in `tests/graphics-results.json`, not a physical-device benchmark.

The unchanged `docs/restart-check.cjs ink-claim` was attempted outside the sandbox. It stops before game execution at its obsolete whole-catalog coverage assertion and has no Ink Claim case. Output is retained in `tests/existing-restart-output.txt`; no test rules were changed. Focused parity, actual touch Reset and uninstrumented keyboard Reset independently verify `[poster,score,pens] = [1,0,5]`.

Node syntax and scoped diff whitespace pass. Offline build and `--check` pass: 60 games, all 373 existing paths retained, none added/removed; sidebar unchanged. Offline version `53a89265035b955b` → `03ab96f59ba6d637`. SHA256 checks preserve all 92 unrelated dirty/untracked paths, including the existing deletion. See `tests/offline-results.json`.

## Evidence and delivery

All image paths below are relative to `ink-claim/screenshots/`:

- Matching partially printed poster-five fixtures: `before-1440x900.jpg`, `before-667x375.jpg`; `after-1440x900.jpg`, `after-667x375.jpg`, `after-740x390.jpg`, `after-844x390.jpg`. They use identical state in both versions.
- Instructions: five `instructions-WIDTHxHEIGHT.jpg` images at all required sizes and 390×844; `after-390x844.jpg` shows the existing orientation prompt.
- Later posters: `poster-2-*`, `poster-4-*`, `poster-7-*` at desktop and 844×390. `trail-*` at both sizes shows the preserved unfinished line/drying bar; the mobile image also shows button preference.
- Uninstrumented active play: `live-1440x900.jpg`, `live-667x375.jpg`, `live-740x390.jpg`, `live-844x390.jpg`.

Changed files: game.js, style.css, this verification, local tests/screenshots, docs/GRAPHICS_UPDATES.md and generated offline-assets.js; automation memory synchronized separately. No shared control, other game, catalog or status changes. No blocker to this local pass; the legacy suite limitation is documented above. Ink Claim has completed its first pass and must not be selected again automatically.
