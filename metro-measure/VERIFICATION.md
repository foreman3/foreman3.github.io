# Metro Measure — The Singles Collection

Agent Yoda · 2026-12-17

Replaces the seven-stop progression with sixteen independently selectable tracks. All tracks are unlocked at launch: **3 Easy, 5 Medium, 5 Hard, 3 Very hard**. Four records represent each decade from the 1960s through the 1990s. Each chart has an independent accuracy tally and locally stored personal best; restart/replay retains the chosen record, while the library can select any other record. There is no next-level progression or banked route score.

The soundtrack consists of original instrumental compositions inspired by the listed hits' era and genre. It does not reproduce their melodies, lyrics, or recordings, and should not be represented as sixteen covers. Distinct original motifs, keys, harmony, instrument envelopes, bass patterns, drum grooves, swing, and section variations provide soul, soft rock, guitar pop, disco, funk, R&B, synth-pop, house, arena rock and grunge arrangements. Audio is synthesized locally without external assets. Notes and score use the same tempo clock; game charts start two beats into each arrangement.

| # | Record | Difficulty | Era | Stylistic influence | BPM | Clear target |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Velvet Platform | Easy | 1960s | Stand by Me | 78 | 50% |
| 2 | Golden Window | Easy | 1970s | Dreams | 88 | 50% |
| 3 | Sunday Ticket | Easy | 1990s | Wonderwall | 84 | 50% |
| 4 | Cavern Express | Medium | 1960s | Twist and Shout | 112 | 65% |
| 5 | Boardwalk Radio | Medium | 1960s | Good Vibrations | 102 | 65% |
| 6 | Mirrorball Local | Medium | 1970s | Stayin’ Alive | 108 | 65% |
| 7 | Midnight Pavement | Medium | 1980s | Billie Jean | 116 | 65% |
| 8 | Uptown Transfer | Medium | 1990s | No Diggity | 92 | 65% |
| 9 | Motor City Line | Hard | 1960s | My Girl | 118 | 78% |
| 10 | Clavinet Crossing | Hard | 1970s | Superstition | 104 | 78% |
| 11 | Silver Ballroom | Hard | 1970s | Dancing Queen | 122 | 78% |
| 12 | Glass After Dark | Hard | 1980s | Sweet Dreams | 124 | 78% |
| 13 | Warehouse Sunrise | Hard | 1990s | Rhythm Is a Dancer | 128 | 78% |
| 14 | Skyline Cassette | Very hard | 1980s | Take On Me | 142 | 92% |
| 15 | Stadium Departure | Very hard | 1980s | Don’t Stop Believin’ | 136 | 92% |
| 16 | Static Terminal | Very hard | 1990s | Smells Like Teen Spirit | 148 | 92% |

## Gameplay and interface

Easy uses 32 widely spaced singles and a 230 ms timing window. Medium introduces holds and occasional pairs with a 195 ms window. Hard adds offbeats, more pairs, and longer holds with a 155 ms window. Very hard combines long mixed phrases at 136–148 BPM with a 115 ms window and 92% clear target. Every track lasts approximately 44–55 seconds; a chart always finishes before its result rather than ending at the first mistake. Timing bands award 100 / 85 / 60 points, empty taps cost 50, and early hold releases miss the tail. Bests are per track and store both accuracy and points. Earlier seven-stop baseline reports remain historical evidence only.

The picker has difficulty filters, era/influence/groove labels, BPM, duration, target and personal bests. Clicking a record starts it directly; gameplay and audio wait behind both the instructions and picker. Browsing during play freezes time and releases input, with a three-beat lead-in on resume. Tracks is available in desktop tools and mobile tools; mobile retains native four-pad multitouch. Keyboard navigation stays inside the library while it is open, and Escape resumes an active chart. Instructions remain session-scoped. Sound, help, pause, blur clearing and shared Reset are preserved.

## Verification

- Rules suite: exactly 16 unique charts and musical arrangements, exact 3/5/5/3 split, four records per decade, all charts on the musical grid, releasable same-lane hold spacing, early-release penalty, and all sixteen perfect clears.
- Full browser suite: all sixteen selected directly through the picker (starting at record 16), controlled keyboard clears at +/-25 ms, independent scores/persistence, failure/replay, no progression, help/picker/pause freeze, lead-in, sound/restart/blur, native mobile lanes/chords/holds/capture/slide/cancel, fullscreen refusal and storage denial/reduced motion. No console errors.
- Layouts inspected: 1440x900, 1024x700, 667x375, 740x390, 844x390 and 390x844. The library scrolls internally on short screens; pads stay below the playfield, at least 57 px high (68 px portrait), without document overflow.
- Four normal-clock audio checks sampled soul/funk/synth-pop/grunge output: peaks approximately .218/.185/.168/.155 with silence after returning to the picker. An offline 24-second four-decade preview was rendered from the actual instrument function for review; automated amplitude checks do not establish subjective musical quality or similarity to a hit recording.
- Host desktop frame mean 17.71 ms / p95 18.20 ms; focused mobile 17.67 / 18.20 ms. Physical-phone latency, speakers and human difficulty ratings remain unmeasured.
- Focused checks: paused-hold regrab/count-in, all four arrow mappings, compact desktop, real mobile frame timing, returning mobile Play/Review launch and library gate. The returning mobile chooser stays behind the shared launch gesture, preserving fullscreen entry/refusal handling. Active record-10 screenshot shows 41 hits/combo and 4,100 points at 16.45 seconds.
- Re-run: resolve bundled Playwright via NODE_PATH, then node metro-measure/tests/rules.cjs, node metro-measure/tests/verify.cjs, node metro-measure/tests/focused.cjs. Set METRO_OUT for browser artifacts outside the repository. Current machine-readable reports are in tests/library/; earlier baseline/pass1/final reports describe the previous seven-stop version.
