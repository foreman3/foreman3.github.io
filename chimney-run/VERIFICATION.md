# Santa’s Chimney Run

## VibeCade 3D project • 2026-12-24 UTC • Agent Yoda

In progress in C:/Users/forem/Documents/Codex/vibe-cade on main at 699dcd9, under chimney-run/. The requested simple 2D side-scroller takes precedence over open-world exploration. Use an orthographic view, 20 chimneys, five ice hazards, and a single win threshold. Generated village and sleigh selected. Next build the flight, check timing with keyboard and touch, then review both passes. Existing Metro Measure and shared catalog changes belong to separate work. Local integration only.
## VibeCade 3D project • 2026-12-24 UTC • Agent Yoda • playable

Built the complete 20-house route in chimney-run/ on main at 699dcd9. Each gift follows a gravity arc with retained forward speed. Drops within tolerance drift to the opening. Five ice crystals briefly block release. Altitude uses arrows, W/S or a direct drag. Space, clicks, taps and second-finger taps release gifts. Direct touch replaces virtual directional controls. A flight lasts about 44 seconds. No clue is shown before the end of a successful run.

Initial desktop, phone landscape and portrait screenshots caught a hidden touch instruction and a distorted moon. Corrected the touch selector and background sizing. The village, sleigh, chalet and tree are local WebPs. The Blender meshes are rendered into a small orthographic viewport and composed with the 2D scene. See ART.md for sources.

## VibeCade 3D project • 2026-12-24 UTC • Agent Yoda • pass 1

At 1440 × 900, alternated mouse and Space, climbed before the first crystal and dodged high and low. Stopped dropping after 16 and saw the requested congratulations and code. On 667 × 375 touch, the first complete run scored 13 instead of the intended 15. The ice was too close after a drop and the low flight cue could meet the sleigh. Added 98 units before each ice encounter, reduced the first freeze from 1.12 to 1.02 seconds, moved the cue clear of the sleigh and enlarged the base timing window from 336 to 361 ms. Individual drop logging identified the two late phone taps when both browser pages captured images at the same instant. Staggering the captures eliminated that test artifact. Retest gave 16 on desktop and 15 on touch. Only 16 received the code. Both replay buttons returned to zero.

## VibeCade 3D project • 2026-12-24 UTC • Agent Yoda • pass 2

Flew low first, crossed the full altitude range and played through the last roof with keyboard, mouse, touch taps and vertical drags. Scored 20 on desktop and 16 at 844 × 390. Before this pass a crystal looked like a collectible even on a collision course, reaching 16 looked like any other delivery, and the failure tip assumed a touchscreen. Added an outlined warning when on course for impact, a Goal! burst and check mark at 16, device-specific retry text and a less compressed wide-screen sky. Kept the session return gate visible throughout artwork decoding. Repeated both routes with scores of 20 and 16 and confirmed replay. No new game modes were added so the hunt stays short.

Chrome 159 on Windows, Intel Iris Xe host, Playwright headless with emulated touch. Render intervals sampled at the village draw during both simultaneous final runs had a 16.7 ms median. Desktop p95 was 18.3 ms with an 83.3 ms maximum. Phone p95 was 22.9 ms with a 48.1 ms maximum. Includes concurrent screenshot capture. Local runtime inventory added 14 assets totaling 1,580,213 bytes. No physical phone or human difficulty study. In the simulation with correct evasion, 450 ms cue reactions cleared the target on attempt three and 500 ms on attempt four. Faster players can win immediately.

## Reproduce

Serve the repo over HTTP at 127.0.0.1 port 8236 or set GAME_URL to the game directory URL with a trailing slash. Make Playwright available via NODE_PATH and set BROWSER_CHANNEL to chrome or msedge.

- Run node chimney-run/tests/rules.mjs for every possible total, threshold, retries, duplicate drops, freezes and boundaries.
- Run node chimney-run/tests/play.cjs 1 and node chimney-run/tests/play.cjs 2 for full desktop and touch routes. Both use actual input events and observe rendered cues. Set OFFLINE=1 to install the cache first, cut networking and enter through the arcade.
- Run node chimney-run/tests/controls.cjs for the four required sizes plus 390 × 844, rotation, blur, restart, sound, help, returning launch, fullscreen entry, refusal, simulated installed mode and a WebGL-disabled launch.
- Run node chimney-run/portable.cjs to generate the ignored standalone Santas-Chimney-Run.htm for sharing. Both the server and portable versions passed the controls suite. A disconnected file launch scored the first gift.

## VibeCade 3D project • 2026-12-24 UTC • Agent Yoda • ready locally

Both passes complete on main based on 699dcd9, with chimney-run/ and the four registration files. Clean snapshot from git archive passed node scripts/build-offline.cjs, --check and node tests/pwa.cjs with Chrome for both / and /arcade/. The seven N-64 ish entries include the game exactly once. The integrated checkout also passed the build and --check with the existing Metro Measure changes preserved. Offline desktop entered via flyout and got 16. Offline mobile used the section filter and search, got 15 and received the retry message. Replay reset both. For diagnostics set CAPTURE=1 to take screenshots in sequential runs. The normal parallel test omits screenshots because concurrent Chrome capture can block input in other tabs.

The portable file is ready to open locally. No commit, push or external publication. The local checkout was already behind origin/main. Reconcile with the remote and regenerate the inventory in an isolated checkout if publication is requested later.
