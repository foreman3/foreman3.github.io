# Bloomwake verification

Agent Yoda • 17 December 2026 • Windows, Blender 5.2.3 LTS, Node 24 and Chrome 159.0.8154.59. Browser routes use Playwright and CDP with installed Chrome. Mobile results describe viewport, touch and display-mode emulation on this computer. No physical phone or manual audio quality assessment is claimed.

## Reproduction

Set NODE_PATH to the directory containing Playwright if needed. From the repository root use the following commands. The route server observes the current destination and position in its served copy of game.js so a pilot can steer with mouse and Space or with real CDP stick and Rush contacts. It never assigns progress, location, timing or quest data. No instrumentation ships in gameplay. Screenshots go to TEMP. The separate offline check serves unmodified files.

```
node bloomwake/tests/rules.cjs
node bloomwake/tests/route.cjs controls
node bloomwake/tests/route.cjs recovery
node bloomwake/tests/route.cjs timing
node bloomwake/tests/route.cjs A3 1440 740
node bloomwake/tests/route.cjs C 1440 844
node bloomwake/tests/offline.cjs
```

## Build checks

The early prototype used a straight hive–daisy–bud flight for scale testing. W and a held touch stick both harvested three pollen and opened the first bud. Fixed protruding stems, maximized the fluid view between touch rails and replaced the dynamic import that could miss the returning mobile launch gate. The 667 × 375 playfield went from 395 × 263 to 395 × 375. The first long touch driver released Rush five units before a web, leaving it intact as designed. Kept Rush held through the silk. Separate rule assertions exercise that difference. The complete desktop build subsequently reached the crown and collected a pearl, reloading with all seven locations cleared. Its 4,895 frame intervals averaged 17.77 ms.

The controls suite covers the session gate, sound, W/arrow movement, desktop help, blur, restart and reentry, 667 × 375 with fullscreen rejection, 740 × 390 with simulated installed fullscreen, 844 × 390 with gesture entry, 390 × 844 rotation and back, analog hold, diagonal slide, neutral, cancellation, context menu suppression, shared options, two direction contacts, preference persistence and review controls. The route runs also exercise simultaneous Rush and stick, pause, save, reload and Play. Rules cover dew loss, web rescue, race timeout, wrong chimes, dye matching, pearl uniqueness, boundaries and invalid data.

## First review • A → A2

Started empty on desktop 1440 × 900 and touch 667 × 375. Followed the white daisies, fed all four buds, carried all three drops, raced the eight hoops, rang 2–1–3–2–3, rescued all three bees, painted six flowers, spiraled up Sunspire, sought the first pearl and reloaded. Both A runs passed. Elapsed flight time to that pearl was 87.12 and 87.52 seconds during automated continuous steering.

At bell 2 the pilot was almost completely hidden on the phone. The pond was a flat disk even after restoration, foliage seemed suspended, southbound turns had little warning and crossings after the race lacked decisions. Added a separate pilot depth pass, baked plant shadows, expanding water rings, a lotus fountain, animated rescued wings, a southward camera tilt and falling petals for the crown. Chainable gold leaf tailwinds now reward lining up a crossing. Kept the precision stick response since it allowed slow water deliveries with the same control as the race. Made the race opt-in via its tracked destination to avoid hijacking a detour and added the desktop Map button.


A2 finished both routes. The 667 phone passed, but the desktop picture had black terrain and the console logged shader failures. Four isolated reloads were clean. Replaced the dynamic canvas shadow source with a bounded 1024-square RGBA data texture and repeated the whole route as A3. The bell now swings behind a visible pilot, plant shadows and soil stayed intact at launch, in Briar Maze and on the summit, and the lotus and crown both changed visibly. Desktop reached the pearl in 84.52 seconds and 740 touch in 85.88. Both passed the saved return and error checks. Desktop mean/p95 17.62/18.20 ms over 4,821 frames, phone 17.47/18.20 over 4,928. Maxima 341 and 216 ms include captures and launch. These are instrumented headless results on an Intel Iris Xe Windows host.

## Second review • B → C

Fresh 1440 desktop and 844 touch runs went to the east hedge via the first two snails and then the northeast snail, opened moonlight with three pearls and chose Briar Maze. Restored the webs before Honey Hollow, deliberately spilled dew, paused the route, recovered and finished the lotus, ridge, bells, pigment beds and summit. Took the map back to the restored spring and reset during a rematch. B finished and saved both routes but the destination after Reset still said Start wind race, even though hoop one was disarmed. Night was a dim version of the day sky, making the bell, lotus and swarm hard to distinguish. Its reward also felt mostly cosmetic.

Fixed rematch cancellation to restore a valid quest. Corrected the one-dot hint and evening ending. Added the painted crescent sky, a warm moving light, a brighter view across the field and six moving fireflies whose orbits become a persistent lantern display at the hive. The existing controls serve the new hunt. The snapshots in screenshots/pass1-before and pass1-after show the bell crossing, and pass2-before and pass2-after show the same snail at night.

Repeated the entire B journey as C with both inputs. Verified the race interruption now returned to the pearl hunt. Chased all six moving fireflies and flew home, then checked the returning player view. Both reached the fully lit hive and reopened all seven completed locations without request or console errors. C desktop recorded 7,374 frame intervals, mean 16.82 ms and p95 16.9 ms. Touch recorded 7,275, mean 16.91 ms and p95 16.9 ms. Worst intervals, including map operations and screenshot captures, were 133 and 233 ms. No gameplay state injection. Separate recovery tests passed for corrupt and denied storage, repeated returns, cancellation and confirmation of an erase, missing daytime sky and unavailable WebGL. The latter shows a reload notice.

## Performance and offline operation

The uncaptured timing run held Rush into dense Bellwood and crossed the ridge approach. Chrome used ANGLE Direct3D11 on Intel Iris Xe. Desktop measured 585 frames at 16.69 ms mean, 16.90 p95 and 33.3 maximum. The 667 touch layout measured 592 frames at 16.66 ms mean, 16.90 p95 and 17.4 maximum. A Web Audio analyser detected output on both routes and suspension on mute or opening the map. Runtime is about 1.47 MiB across twelve files, excluding tests, masters, source scripts, licenses and captures.

Tested in an isolated main checkout at 699dcd9 plus Bloomwake. The generated inventory contains 63 playable local games and 527 files. The root PWA suite checked root and subpath launch, all catalog URLs, download recovery and installed fullscreen. From the offline mobile N-64 ish filter and search, and separately the desktop flyout, launched the game cold and flew to Mirror Pond. Both captures showed the bee, meadow, water and lotus. Use BROWSER_CHANNEL=chrome for node tests/pwa.cjs.
