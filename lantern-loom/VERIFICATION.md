# Lantern Loom release verification

Agent Yoda · 2026-12-03

Amidar-style lattice painting: trace every path, close squares to light paper lanterns, avoid rectangular-loop silk moths, and ring limited bells to freeze them. Four lanterns restore one bell; a cooldown keeps the moths active between rings. Canvas caches static scenery; HTML supplies readable instruments and dialogs. Plum woven paper, ivory weaver, lavender silk moths and warm lanterns vary from the previous river shooter.

The user's explicit curve overrides the older mastery-at-5 language. Level 5 retains recovery; 6 is the first mastery test; 7 requires a collision-free run. All major mechanics appear by 4. No new mechanic is hidden after 5.

| Night | Lanterns / paths | Moths / speed (edges/s) | Hearts | Clock | Initial bells / cooldown |
| --- | --- | --- | --- | --- | --- |
| 1 | 9 / 24 | 2 / .80 | 5 | 80s | 3 / 6s |
| 2 | 12 / 31 | 2 / .94 | 5 | 80s | 3 / 6s |
| 3 | 16 / 40 | 3 / 1.05 | 5 | 85s | 3 / 6s |
| 4 | 20 / 49 | 3 / 1.17 | 5 | 90s | 3 / 6s |
| 5 | 20 / 49 | 4 / 1.28 | 4 | 85s | 3 / 6s |
| 6 | 20 / 49 | 5 / 1.54 | 2 | 58s | 2 / 7s |
| 7 | 20 / 49 | 6 / 1.80 | 1 | 38s | 1 / 8s |

Each additional moth is 3.5% faster than the previous moth. Player speed stays 3.8 edges/s. The third moth crosses inner rows at 3 and gains a telegraphed eight-second reversal at 4. A hit preserves all lit paths, returns the weaver to the gate, and grants 2.5 seconds of protection. Each new night restores supplies. Loss retries the current night with the score from completed nights banked.

## Observed challenge

The browser keyboard controller cleared all seven nights without damage in 6.93 / 10.40 / 12.53 / 17.33 / 16.53 / 17.07 / 17.33 simulated seconds. It uses geometry and predicts enemy motion; it never changes world state, grants invulnerability or awards a win.

Adding 400ms of stationary decision time at every junction cleared nights 1–5 in 17.33 / 25.33 / 32.67 / 42.00 / 40.67 seconds, taking 0 / 0 / 0 / 0 / 1 hits. The same controller failed 6 after two hits with 47/49 paths, and 7 after one hit with 19/49 paths. Timing perturbations are not monotonically harder: different delays change patrol alignment. These tests establish feasible routes and recovery margins, not a human enjoyment or difficulty rating.

An independent night-5 run waited for three actual moth collisions before routing the board. It cleared in 35.70 seconds, with one heart and 49.30 seconds remaining. Night 7's single collision ends the run. Retry and all seven next-night/final-new-festival transitions passed. An ordinary-clock opening without `loomTest` cleared by native keyboard in 7.64 seconds with nine lanterns and zero damage.

## Iteration and checks

The initial functional version passed a full browser suite before two additional complete reviews. Review 1 separated the mobile score from the joystick, increased dim-thread contrast, added bell cooldown pacing and corrected chain-score popup values. Review 2 added last-five-path markers, desktop recharge feedback and further mobile instrument spacing. Each review covered the opening, all later nights, loss/retry, victory, restart, desktop art and mobile layouts. Final suites passed after those changes.

- `node --check` passes for all three runtime scripts. `node lantern-loom/tests/rules.cjs` passes graph bounds, first-lantern scoring, freeze/held-bell behavior, fixed-step consistency and seven route clears.
- `tests/verify.cjs` passes instruction state/pixel freeze, session return, keyboard movement/bell, help, pause, sound, blur clearing, restart, recovery, losses and progression. Native CDP multitouch verifies joystick hold, slide, neutral, outside capture, cancellation and simultaneous bell input. Options/buttons, shared Reset, mobile sound/pause, returning launch and refused fullscreen all pass.
- Visually inspected active night 5 at 1440×900, 667×375, 740×390, 844×390 and 390×844. HUD, joystick and actions stay outside the playfield. The HUD and joystick do not overlap. No horizontal overflow. Controls hide behind instructions; short-screen instruction content scrolls with the launch button near the top.
- `tests/focused.cjs` verifies an ordinary-clock full opening using native keyboard input and read-only state observation; it never changes the clock or rules. Ordinary mobile touch movement and bell input also run at normal speed.
- Final full-suite desktop frame mean/p95/max: 17.73/18.40/19.00ms. Focused desktop: 17.81/18.40/18.70ms; emulated mobile: 17.77/18.30/19.80ms. Physical phone performance and human thumb feel remain unmeasured.
- Storage denial and reduced motion work. The game, root arcade and unique In Work card load with clean browser consoles.
- Active gameplay screenshot: `screenshots/gameplay.png`, night 5 at 11/20 lanterns, 37/49 paths, four hearts, moths and the weaver visible. All owned test servers and Chrome processes close automatically.

## Scope and shared catalog limitation

Only `lantern-loom/` and the new registration hunks in `Games.md` and `index.html` belong to this release. Existing game edits and unrelated Flappy catalog wording are preserved and excluded from staging.

`node scripts/build-offline.cjs --check` already failed before this run's registration; it still reports stale `sidebar.html` and `offline-assets.js` (64 games / 393 runtime files after registration). The user's explicit restriction permits only Games.md and index.html outside this directory, so generated shared files were not rewritten or staged. The home-page card and direct online link are verified; shared flyout/offline installation needs a separately scoped catalog refresh.

## Reproduce

Set `NODE_PATH` to an installation containing Playwright, then run:

```powershell
node lantern-loom/tests/rules.cjs
$env:REGISTERED='1'
node lantern-loom/tests/verify.cjs
node lantern-loom/tests/focused.cjs
```

`ARTIFACT_DIR` chooses output. `BASE_URL` can target the live host. Tests own their HTTP servers and Chrome instances. Fixed-time hooks are present only with `?test=1`.
