# VibeCade Game Standards

Read these standards with `AGENTS.md` before editing. The creative direction and production workflow below apply to new games. Maintain existing games in their own style and preserve their mechanics unless the user requests changes. Explicit user instructions take precedence.

## 1. Creative direction

Build an original, expansive 3D game with a strong sense of place. Stillpine and Summit Circuit demonstrate the desired depth and polish. Choose any genre or inventive combination. The player might master a craft, investigate a mystery, change an ecosystem or find a route no map reveals. Give each new project its own identity.

- Let the player do something satisfying early, see a reason to venture farther and learn through safe experimentation.
- Make scale tangible through distinctive regions, landmarks, changes in elevation or perspective and meaningful journeys between them. Give places different activities, inhabitants, hazards or rules.
- Connect systems so that actions have consequences. A change in weather could reveal a passage, alter how a vehicle handles and bring out a rare creature. Choose interactions that belong in this world.
- Reward curiosity with clues, hidden interactions, shortcuts, new abilities, stories or surprising views. Let players discover something by paying attention. Build toward a memorable payoff and reasons to return.
- Choose progression freely. There is no required level count, scoring system, difficulty ladder or genre. An open world can offer purpose through personal goals and changes the player brings about.

## 2. Repository and scope

Read `Games.md`, the catalog in `index.html`, recent Git history, root game directories and relevant task memory. Select a distinct premise, primary activity and visual direction. For scheduled work, resume the current unfinished project first using the builder skill's checkpoint procedure.

- One project lives at `<lowercase-kebab-slug>/index.html`. Keep code, dependencies, licenses, art, audio, build sources, tests and verification notes there. Use existing shared arcade facilities.
- Preserve other games and unrelated work, including local catalog edits. The only shared files allowed for new game registration are listed in section 11.
- Keep incomplete projects off public menus. Work can span multiple scheduled runs. Save a checkpoint before stopping and resume in the same directory.

## 3. Three.js, Blender and image generation

### Make the world playable

Use Three.js for real-time geometry, lighting, animated actors and a camera appropriate to the game. Keep simulation, world data, rendering and input separate enough to test independently. Keep the Three.js modules and license local, as in `summit-circuit/vendor/`. Serve runtime assets from the game with relative URLs so they work under a subpath and offline.

Prototype the signature action in a representative location. Check scale, acceleration, turning, camera tracking, occlusion and perceived speed on desktop and touch before expanding. Shape the world around recognizable silhouettes, purposeful sight lines and navigable routes. Model surfaces and collision boundaries together. Keep depth cues and camera motion comfortable at low and high speeds.

### Produce original art

Establish a consistent palette, material language, scale, lighting direction and atmosphere. Plan for the view from the player's camera, including close approaches and moving shadows.

- **Blender** — Author distinctive focal models such as vehicles, creatures, buildings, equipment or landmarks. Preserve reproducible Blender sources. Check silhouettes, pivots, normals, scale, contact with the ground, moving joints and lower-detail variants in the actual game. Use animation and physics suited to the subject.
- **Image generation** — Create bespoke, high-quality game assets such as sky panoramas, terrain materials, foliage, murals, maps or signs of past events. Use the available image generation tool and follow its skill. Plan the aspect ratio and intended projection. Inspect seams, tiling, transparency, lighting and compression in motion. Keep nearby interactive objects and traversable scenery in real 3D.
- **Composition** — Combine foreground detail, mid-distance activity and atmosphere at the horizon. Use sound, animation and environmental reactions to draw attention and explain consequences. Keep navigation and interaction cues legible against the richest scenery.
- **Provenance** — Document the asset prompts, sources, licenses, build steps and runtime outputs in the game directory. If a production tool is unavailable, continue independent work and record what remains. Resolve missing assets before release.

### Use the local production tools

Study `stillpine/art/build.py`, `summit-circuit/art/build.py` and `scripts/model-shop.py`. A game-local Blender build script specifies source files and the output module. Run Blender in background mode with the new game's script, using the installed executable path if needed.

```text
blender --background --factory-startup --python-exit-code 1 --python <slug>/art/build.py
```

The shared exporter packs mesh data into a local JavaScript module that the offline builder includes. Match the game-side decoder to that layout. See `summit-circuit/models.js` and the art notes in `summit-circuit/ART.md` and `stillpine/ART.md`. Check supported runtime extensions in `scripts/build-offline.cjs` before selecting asset formats. Use packed modules or another supported format for any assets the inventory would omit. Keep raw masters and test images out of runtime downloads.

## 4. Desktop arcade UX

- Use shared flyout navigation and maximize the 3D viewport, including in browser fullscreen. Update projection and renderer size on resize without stretching the scene or obscuring the HUD.
- Provide intuitive keyboard and pointer controls. Use familiar bindings where they fit. Support returning focus, exiting pointer lock if used and pausing when focus is lost. Prevent page scrolling for active gameplay keys.
- Label the playfield accessibly. Show concise, session-scoped instructions on first load. Freeze simulation, timers, input effects and game audio until dismissal. Pause and reopen instructions with the translucent desktop-only `?` control.
- Support restart and sound controls, normally `R` and `M`. Make their effects clear and consistent with the mobile equivalents.

## 5. Mobile UX and Controls

Mobile play must never require a keyboard.

### Shared behavior

- Load the shared flyout and `mobile-fullscreen.js` behavior instead of recreating device detection, fullscreen entry, context-menu suppression, and joystick mechanics.
- Touch UI is conditional on viewport size and must not appear or reserve space on desktop.
- Hide desktop navigation and the desktop `?` button on mobile.
- Enter fullscreen after an eligible user gesture when supported. Keep the game playable if refused.
- Prevent touch callouts, selection, unintended dragging, and browser gestures on gameplay controls.
- Hide gameplay controls while instructions are visible. Test the returning-player Play and Instructions choices and the installed fullscreen launch.
- Route the shared Reset button and keyboard restart through the same logic. Handle `vibecade:restart` with `preventDefault()` when supplying a custom handler and clear held actions on `vibecade:reset-input`. Preserve earned progress unless the user explicitly chooses to erase it.
- Support simultaneous movement, looking and actions where needed. Make every core activity, menu, recovery and optional discovery possible by touch.

### Joysticks

Use `window.VibeCadeJoystick` for continuous directional input. Choose the mode that fits the action.

- `analog` for free angular movement.
- `cardinal` for four-way grid movement.
- `horizontal` for steering along one axis.

The shared helper puts the mobile **Joystick / Buttons** preference inside an **Options** popup, opened by a gear beside Reset in the upper right. Keep preferences inside that popup. It saves `vibecade-mobile-controls` in local storage, so the preference follows the player across games and reloads on the same browser and origin. Horizontal joysticks offer left/right buttons. Cardinal and analog joysticks offer four directions. Analog buttons allow simultaneous directions with normalized diagonal speed. Cardinal buttons keep one direction active. Keep this behavior in the shared helper. Switching modes, releasing or cancelling a pointer, losing capture, hiding the page, restarting, and window blur must clear held input. The Options button inherits instruction visibility. Direction buttons stay in the control rail.

The shared joystick is currently 126 px and supports two response profiles. Cardinal maze, digging, and grid games use a 7 px (about 11%) neutral dead zone. Games that depend on steering finesse or continuous motion use `profile: 'precision'` with no hard dead zone, a continuous `|input|^1.6` response curve, and full force at the knob's maximum visual travel. A player must be able to hold, slide to a new direction, slide diagonally in analog games, and return to neutral without lifting the thumb. Pointer capture must prevent context menus or dropped movement when the thumb drifts.

In mobile landscape, the shared layout reserves a 136–150 px rail on each side and fits the playfield proportionally between them. The joystick belongs in the left rail. Actions belong in the right rail and stack vertically when there is more than one. Controls must not cover the playfield.

| Need | Reference |
| --- | --- |
| Skiing, camera and contextual actions | `stillpine/` |
| Flight and multi-action control | `summit-circuit/` |
| Racing and precision steering | `breakwater-gp/` |
| Direct touch, camera orbit and shot control | `lagoon-links/` |

### Buttons and direct manipulation

- Use pointer events and call `preventDefault()` where browser behavior would interfere.
- Provide a clear pressed state and an accessible label.
- Release held actions on `pointerup`, `pointercancel`, lost capture, and window blur.
- Size actions for thumbs without allowing them to consume the center playfield.
- If direct drag or tap-on-playfield control is more natural than a joystick, use it, but preserve the same non-overlap, callout suppression, and keyboard-free requirements.

## 6. Responsive Layout

- Size the game to the usable desktop or mobile viewport. Update the camera, canvas, HUD and controls on resize, rotation and fullscreen changes.
- Preserve the playfield's logical aspect ratio unless the game intentionally uses a fluid world.
- Keep HUD text readable without covering hazards or objectives.
- Account for safe-area insets where controls touch screen edges.
- Portrait may use a purposeful layout or an orientation prompt, but it must not leave the user with an unusable keyboard-only state.
- Verify that instructions can scroll on short screens and that their dismiss button remains reachable.

Verify every new game at these sizes.

- 667 × 375 mobile landscape
- 740 × 390 mobile landscape
- 844 × 390 mobile landscape
- 1440 × 900 desktop.

Also check phone portrait and rotation back to landscape, including any rotate prompt.

## 7. Performance

Measure the game during actual travel, dense scenes and transitions. Record the browser, hardware or emulation, frame timing, visible stalls and download size. Aim for smooth 60 fps where feasible and stable, responsive play on modest mobile hardware. Separate real-device observations from desktop emulation and software rendering.

- Use a bounded simulation step and cap catch-up after interruptions. Keep movement and physics independent of frame rate. Pause expensive work behind blocking overlays and in hidden tabs.
- Choose mobile pixel ratio, resolution, shadows, texture sizes, particles, reflections and postprocessing from measurements. Preserve gameplay, useful visibility and accurate touch targeting when reducing visual cost.
- Use instancing, culling, levels of detail, baked lighting and shared materials where effective. Preload essential assets and stream or prepare distant areas before arrival. Check transitions for stalls, seams, pop-in and missing terrain.
- Revisit areas and restart repeatedly. Release unused GPU resources, avoid per-frame allocations and verify that listeners, audio, memory and animation loops remain bounded.
- Give useful loading feedback. Handle asset failures and unavailable WebGL gracefully. Test a cold load and an offline launch.

## 8. Gameplay and discovery

Make the primary action rewarding in its own right. Tune responsiveness, momentum, traction, collision forgiveness and camera behavior to fit the fantasy. Offer readable consequences and ways to recover from mistakes, including getting stuck, straying off course or missing an important clue.

Vary the experience through new interactions, terrain, tools, characters, routes or changing conditions. Let the player choose goals and discover connections. Verify that multiple destinations have genuinely different things to do. Give an optional discovery a consequence the player can notice later. Leave room for quiet exploration as well as spectacle.

For extended play, preserve meaningful progress locally. Make continuing, restarting an activity and starting over easy to distinguish. Handle missing, corrupt or unavailable storage safely. Test returning after a reload and recovering from an interrupted activity. Keep deterministic test hooks out of normal play.

## 9. Accessibility

- Use semantic buttons, meaningful labels for icons, visible focus and keyboard-accessible menus and dialogs.
- Keep instructions concise and describe both desktop and touch controls. Provide clear objectives and readable feedback without clutter.
- Use contrast, shape, text and sound together. Never rely solely on color or audio. Respect reduced-motion preferences, especially for decorative camera effects, shake and transitions.
- Keep audio user-initiated, muteable and paused with play.

## 10. Verification and two improvement passes

First finish a playable experience from entry through substantial exploration, payoff and return. Keep reproducible checks in the game directory. Build fixes and initial testing do not count toward the two passes.

**Pass 1 — Play through and improve the whole game.** Follow a natural route from a fresh start on desktop and mobile. Look for empty stretches, missed opportunities, unclear goals, unfair physics, weak rewards, confusing controls, camera issues, visual defects and performance problems. Make substantive improvements to the experience and presentation. Retest changed behavior and its surroundings.

**Pass 2 — Review the improved game afresh.** Start again with a different route and different choices. Explore boundaries, revisit places after changes, try to break interactions, interrupt activities and recover. Reassess both gameplay and graphics across the whole game, including the opening, most complex scene and payoff. Improve what still feels thin, confusing or unfinished. Repeat regression checks on the revised build.

For each pass record the build or milestone, routes, inputs, observations, actual fixes, before/after evidence and retest results in `<slug>/VERIFICATION.md`. Explain any area where further changes would not improve the experience. A checklist or two screenshot captures alone cannot establish completion. Continue refining when defects remain. A substantial redesign needs both reviews of the resulting experience.

### Browser checks

1. Run syntax, asset and simulation checks. Serve the repository over local HTTP. Inspect rendered gameplay, console errors and failed requests.
2. Play with real keyboard and pointer events, then touch input at the sizes in section 6. Verify first and returning launches, pause, help, sound, focus loss, orientation changes, fullscreen acceptance where supported, refusal and restart.
3. Test both shared joystick and button modes where applicable. Exercise hold, slide, diagonals, neutral, multitouch, cancellation, release and context-menu suppression. Verify that controls stay out of the playfield and that menus remain reachable.
4. Travel from the opening to distant content, complete meaningful goals and find an optional secret through normal play. Exercise alternate routes, consequences, failure or recovery, saving and returning. Use deterministic setups for additional edge cases.
5. Inspect gameplay images on desktop and mobile. Check horizons, contact shadows, clipping, camera obstruction, animation, text and HUD contrast. Measure the busiest scene. Fix and replay failures.
6. Capture a clear screenshot of active gameplay for the release report. Document what was actually tested and any device limitations.

## 11. Registration and release

After both passes and gameplay checks succeed, register the finished game directly in **N-64 ish**.

If other work is present, isolate the intended release before generating or testing the menus and offline inventory. The builder reads every listed game's runtime files, including untracked assets. Use a clean local snapshot of the intended base plus only the project and its registration edits. Leave unrelated files, catalog edits and staged changes intact. If safe separation is impossible, save a checkpoint and report the conflict.

1. Add one entry under `## N-64 ish` in `Games.md` and one matching card inside the `data-status="n64"` section of `index.html`. Keep names, relative URLs, ordering and the static section count consistent. Check for an existing entry before resuming a release.
2. Run `node scripts/build-offline.cjs` and then `node scripts/build-offline.cjs --check`. Include generated `sidebar.html` and `offline-assets.js`. Verify that all runtime dependencies are present and that unrelated files have stayed out.
3. Verify the desktop flyout, mobile filter, search and game link. Run `node tests/pwa.cjs` with Playwright and a supported browser. Launch offline and reach a distant area that uses additional assets. Check that models, textures, sound and controls still work.
4. When publication is authorized, fetch and compare the remote again. Reconcile safely, rebuild and retest the exact intended release if the base or inventory changes. Stage only the project and the four registration files. Inspect the staged diff, commit descriptively, push without rewriting history and verify the remote commit. Preserve unrelated work. If unsafe, retain the project and record the exact blocker.
5. Send requested release notifications only after a verified push. Include the game, what to try and discover, both improvement passes, verification results, branch and commit, play link when available and a gameplay screenshot. Report delivery failures without undoing a good release.

## 12. Ready to release

- One distinct, fully playable 3D world with original Blender models, generated artwork, satisfying activities and discoveries worth seeking out.
- Two documented post-build passes, tested improvements and no unresolved material gameplay, presentation or performance issues.
- Desktop and touch play, full viewport layout, pause, recovery, replay and offline operation verified.
- One matching N-64 ish entry across menus, correct offline inventory and no unrelated changes included.
