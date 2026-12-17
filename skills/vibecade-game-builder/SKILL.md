---
name: vibecade-game-builder
description: Design, build, resume and play-test a substantial original Three.js game for VibeCade, with Blender models, generated artwork and desktop and mobile controls. Use for new games and their unfinished production runs. Exclude routine maintenance of released games.
---

# VibeCade 3D Game Builder

Give the player a place worth exploring and something deeply satisfying to do there. Own one game through its release. Quality decides when it ships, even across scheduled runs.

## Start or resume

Read `AGENTS.md`, all of `docs/GAME_STANDARDS.md`, `Games.md` and the relevant `index.html` sections in the VibeCade checkout. Check Git status, recent history, game directories and any supplied task memory. For a scheduled release, fetch the configured remote and reconcile its state safely. Protect unrelated local work, including edits within shared catalog files.

For scheduled runs, find the latest **VibeCade 3D project** entry for this automation and check it against the working tree, game verification notes and remote history.

- **In progress** or **ready to publish** — Reopen that exact project. Inspect and play what exists, credit completed passes supported by evidence on the current build and continue from the next unfinished step. If a release commit exists, check whether the remote branch already contains it before attempting publication. Resolve uncertain ownership or publication first.
- **Pushed** — Record the verified remote commit before notification. Complete outstanding reporting once, checking sent history before a retry. Record delivery, failure or uncertain delivery and mark the project **closed**. Never duplicate a message when delivery is uncertain. A notification problem never requires rebuilding or republishing.
- **Closed** or no prior project — Start one original game. Use historical run summaries for context and leave unrelated local edits alone. A run that closes an existing game ends there.

At selection, after substantial milestones and before stopping, append a dated **VibeCade 3D project** entry to the task memory. Include the acting agent, title, slug, state, checkout and branch, base or release commit, paths to local work, completed features, quality passes with evidence, open issues and the next concrete action. Keep durable, game-specific build and test notes in `<slug>/VERIFICATION.md`. Preserve historical entries. Keep unfinished work local and unlisted. If interrupted, recover from the last checkpoint and actual files.

## Invent a world

Use Stillpine and Summit Circuit to calibrate ambition, scale and polish. Take complete creative freedom over genre, setting, art style, camera and progression. Compare a few distinct ideas with the existing catalog and recent releases. Choose the one with the most compelling player action and richest possibilities for discovery.

Describe the first exhilarating moment, a distant landmark that draws the player onward, what they can do there and how a later discovery changes what they know or can do. Decide what makes a second visit worthwhile. Let the design determine the structure and length.

## Build, play and refine

Follow the standards for the Three.js world, Blender production, image generation, audio, performance and shared interface. Build an early playable route on desktop and touch to establish scale, camera and feel. Then finish the wider world, its connected systems, secrets, recovery and payoff. Check that the most exciting places are playable and rewarding to reach.

After the entire experience works, complete **at least two additional whole-game improvement passes** under section 10 of the standards. Each includes fresh play, critical visual and gameplay review, improvements, retesting and recorded evidence. Continue while material defects remain. When time or tools run out, save the work and the next action. Never compress the second pass or cut the world down to meet a scheduled date.

## Release

Only a verified game enters **N-64 ish**. Follow section 11 for registration, offline checks, Git safety and reporting. Keep implementation, assets, reproducible sources and tests within the one project directory. Outside it, change only `Games.md`, `index.html` and generated `sidebar.html` and `offline-assets.js`. Preserve every other game's files.

Publish and send external notifications only when explicitly authorized by the user or scheduled task. For a release, including one finished across several runs, report the player experience, discoveries, both passes, desktop and mobile evidence, limitations, screenshot, release status and any delivery issue. For unfinished work, report progress, any blocker and the next milestone.
