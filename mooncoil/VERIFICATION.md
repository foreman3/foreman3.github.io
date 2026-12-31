# Mooncoil verification • Agent Yoda • 2026-12-31

Isolated local main based on c459622. Chrome on Windows via Playwright, desktop and emulated phone layouts. No physical device. Run Node tests from mooncoil with Playwright resolvable. The route server injects read-only observation, screen projection and an optional RATE multiplier into served test code only. Browser actions use keyboard, mouse and touchscreen input. Screens in screenshots/runs are local diagnostics.

## Prototype

Cloud Steps at 1440×900 and 667×375. Desktop Space and touch Fire rang the central drum and returned the pearl. Checked fin pivots, clearance, projection, legibility and the return at full speed. The dotted arc extended beyond a solid drum. Switched to a gravity preview that ends at contact and indicates banked segments. The fin now gathers the ball rather than instantly sending it to a new position. Blender 5.2.3 built Drum, Fin, Gate, Temple and Ryu. Both generated paintings loaded locally.

## Complete build • full

RATE=2 node tests/route.cjs full 1440 740. Both cleared Cloud Steps → Maple Wind → Ember Works → River Song → Frost Mirror → Thunder Bell → Star Wheel → Dragon Crown → Moon Garden, then reloaded the nine records and returned to the first court with two flares. Seven scales each. Shots in route order 5/6/3/6/3/7/3/5/5 on desktop, 5/5/3/6/3/5/3/6/6 on touch. Keyboard, pointer and CDP touch. Initial harness projection insertion missed indentation, fixed in harness before full runs. Build checks only.

## Improvement pass 1 • A → A2

Fresh 1440×900 and 667×375, same mountain route as full, keyboard Space, E, mouse aim, touch Fire/Swap/Flare, taps on the playfield and map. RATE=2.6 node tests/route.cjs A 1440 667. Both finished, reloaded, returned to Cloud Steps. A shots by route 5/3/3/6/3/5/4/6/7 and 5/4/3/6/4/5/5/6/7. Eight and nine scales respectively.

- A667-mid1 and mid5 showed messages over the gate. Moved notices to the bottom objective line, labeled the star budget and separated record points from minimum shots. Timed chains now announce their value. Learned to bank by following the changed dot color. Added instructions and a golden pearl for all nine scales.
- Immediate flares cut Ember and Frost to three shots, leaving little reason to bank or time a burst. Shortened penetration from 580 to 340 ms, made sparks disperse on contact and melted ice on completion. Tightened the gold goals and added a manual Recall for long rebounds. Buttons reflect available actions.
- A667-dragon showed the dragon diving behind the roof. On replay its face was hidden. Rotated the head, changed its altitude and position, lower the gate on victory, delayed the reveal to Dragon Crown and built a lantern stair that carries the eye into the next region. Smaller, more distant trees leave more of the painting visible.

RATE=2.5 node tests/route.cjs A2 1440 667. Same complete journeys, eight scales each, clean console, both reloads and two-flare revisits passed. Shots 5/5/8/6/6/5/5/9/5 and 5/3/3/6/3/7/5/4/7. A2667-dragon shows Ryu looking at the player, A2667-return shows the companion clear of the arch. Unscaled controls at these two sizes passed, including fullscreen refusal.


## Improvement pass 2 • B, B2 → C

Fresh alternate route Cloud Steps → River Song → Frost Mirror → Maple Wind → Moon Garden → Thunder Bell → Ember Works → Star Wheel → Dragon Crown. Took the horizontal stick or arrow to its limit, launched, recalled, restarted, interrupted the first clear, reloaded the saved drum, struck the wrong note and reset. Banked early instead of waiting for the exit. Returned after the ending, fired, reset and checked the shot record, then revisited the dragon. B desktop (RATE=2.35) shots 5/6/5/4/7/5/8/5/8. Eight scales. B 844×390 reached the summit but its shot-count wait timed out during a flare sequence. No confirmed cause. Added a launch wait before firing a second tap, checked that the pearl was still in flight and allowed an extra frame after dock. Fresh B2 touch (RATE=2.25) 5/6/3/3/6/7/3/5/6, nine scales, cleared and returned.

- B844-limit predicted a bank through a lower catch rail. Shared the same catch boundary between preview and motion. B844-wrong gave a clear prompt, so kept the forgiving retry but gave individual drums their own pitch, with expanding strike rings. The moving targets could crowd the scale. Moved the diamonds outward, re-spaced the moving drums and adjusted the test banks.
- Collecting a scale removed a 750-point opportunity from later score attempts. A gold echo now pays once per repeat run and is saved on reload. The nine small inlays show the collection. Finding all nine now gives each bank a short automatic flare. The star and score goals remain separate.
- B1440-revisit clipped Ryu's horns. Pulled the camera back, lowered and shifted the resting pose and brought the pagodas forward. Improved the fireball silhouette with a moving flame tail. C844-revisit and C844-dragon show the companion and end pose clear of the arch.

RATE=2.15 node tests/route.cjs C 1440 844 repeated the entire alternate trip with all nine scales on both. Desktop 5/5/4/4/5/6/7/6/8 and touch 5/5/3/5/7/8/4/4/6. Records, replay and the interruption checks passed without page or console errors. node tests/route.cjs showcase 1440 used a completed save fixture for three real-time rail flares, resets and an echo bank on Cloud Steps with reload. Captured the first summit bank as screenshots/gameplay.jpg.

## Controls and failure checks

- node tests/route.cjs controls 740 844 and controls 667 1440 at normal speed. Chrome fullscreen entered at 740×390 and 844×390, simulated rejection at 667×375. Verified blocked first launch, hidden actions, rail separation, horizontal precision hold, off-axis slide, two-finger Swap, reverse, neutral, cancellation, context-menu suppression, switch to Buttons, release and persistence. No vertical direction in this game. Fired in 390×844 portrait, rotated back. Desktop arrow and drag, help pause, mute, sound analyser, blur, reset, map, reload with Review controls, retained drum and explicit erasure. Play on returning touch covered by the full routes. Installed display-mode emulation at 667 passed without requesting fullscreen.
- node tests/route.cjs recovery 667 740 844 1440 tested denied storage, forced WebGL failure with readable recovery message, blocked textures with continued play, and corrupt JSON. Expected missing asset and WebGL errors only. node tests/rules.mjs exercises locks, saves, resets and 1,125 bounded trajectories across all nine courts.

## Release measurements

Node scripts/build-offline.cjs and --check. 67 local games, 571 files, 11 runtime assets for Mooncoil (about 1.98 MiB), production scripts, diagnostics and release screenshot excluded. Only this game, Games.md, index.html and generated sidebar.html and offline-assets.js staged in the isolated clone. N-64 ish count 11.

Ran node tests/offline.cjs from mooncoil with Chrome, Intel Iris Xe via ANGLE Direct3D11. Served unmodified files over HTTP, let service worker finish, disconnected, entered via mobile N-64 ish filter and search or desktop game flyout. Cleared first gate, picked River Song and rang first drum, verified saved progress and non-silent audio. Repeated six switches between unlocked courts. Reloaded with a separate summit save fixture offline, played flares among drums, Ryu and fireballs and reset four times. No failed local requests or page exceptions. Real time requestAnimationFrame intervals in milliseconds, count / mean / p95 / max.

| View | Opening through River Song | Six more changes | Dragon Crown |
| --- | --- | --- | --- |
| 740×390 touch emulation | 417 / 18.55 / 18.4 / 355.1 | 212 / 17.75 / 18.5 / 19.1 | 588 / 17.74 / 18.4 / 20.0 |
| 1440×900 | 423 / 17.77 / 18.2 / 35.5 | 206 / 17.80 / 18.3 / 18.6 | 675 / 17.74 / 18.2 / 18.8 |

One short loading hitch can occur when first entering a different court. Across cold runs the worst interval was 463 ms. Added diagnostics, shader preparation, a stable light count as fireballs appear and fewer unchanged HUD writes. Moved measurement end before the diagnostic screenshot. The final long interval on emulated touch was at River Song with zero shots, pearl safely docked, no main thread long task observed. No assumption about driver or OS cause. Subsequent switches and summit play were smooth. No deadline during transitions. The game caps catch-up to 65 ms with at most 1/180 s per step, suspends while hidden or paused, and reuses its actor and geometry pools, renderer and single animation loop across resets.


Final inventory dfcf8e950dc0a7b0. BROWSER_CHANNEL=chrome node tests/pwa.cjs from the root passed manifest, icons, install choices, responsive menu, 68 catalog links, all local games offline, fallback and both menu checks at / and /arcade/. Interrupted download, failed and successful updates, retry and installed fullscreen recognition passed. Repeated controls at all four sizes after render warmup changes. Syntax, rules, whitespace and staged file comparison with newline normalization passed.
