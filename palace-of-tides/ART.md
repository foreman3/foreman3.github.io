# Palace of Tides

The palace uses mental associations and an optional guided route. The floor number always represents **net ionic charge**, with neutral atoms at lake level. It does not encode valence or an oxidation number for an individual atom inside a polyatomic ion. The sculptures are memory aids. The beads show atom counts, not bonding, geometry or electron positions.

## Chemistry

The 100 entries cover introductory chemistry and some extensions. They are a study selection, not a frequency ranking. Ten neutral symbols sit at the entrance. Thirty-eight positive ions and fifty-two negative ions occupy the eight other floors. The uppermost and lowest floors include extensions such as lead(IV) and ferrocyanide. Some ions are formal constituents of compounds. The display does not imply that they all occur as isolated particles in water.

The content in `chemistry.js` was checked against the [University of Wisconsin common charges](https://www2.chem.wisc.edu/deptfiles/genchem/netorial/rottosen/tutorial/modules/chemical_reactions/module4_2/charges2.htm), [University of Texas ion tables](https://ch301.cm.utexas.edu/data/ions.php) and [Eastern Illinois University chemistry tutorial](https://www.eiu.edu/eiuchem/forms/tutorial2.pdf). The [Open University discussion of ions](https://www.open.edu/openlearn/mod/oucontent/view.php?id=72184&section=3.3) explains the distinction between valency and charge.

Additional references include [Texas State](https://gato-docs.its.txst.edu/jcr%3A58ec13cc-29e4-40e0-8a5c-2ef3ec5e673b/Learning%20the%20Common%20Ions.pdf), [Chandler-Gilbert Community College](https://www.cgc.edu/sites/default/files/inline-files/names-and-formulas-of-common-lons.pdf), [Cerritos College](https://www.cerritos.edu/academics/divisions/sem/chemistry/chem_100/Handouts/Polyatomic%20Ions.pdf), [McLean High School](https://mcleanhs.fcps.edu/sites/default/files/media/inline-files/Ion%20list%20and%20practice.pdf) and [New Mexico Tech](https://nmt.edu/academics/chemistry/people/jaltig/docs/CommonIons.pdf).

## Using the pictures

Each pedestal carries one story. On the walk, neutral neon is a knee switching a neon sign on. In Coral Passage, look for the nitrogen knight with two lights, then the same knight inside a triangular pizza slice. Say “knight light” for nitrite and “knight ate” for nitrate.

An O ring at each corner of a triangle gives three oxygens. A square gives four. An arc of seven rings represents a week. White hats stand for hydrogen. These patterns are counting aids only. The floor gives the charge of the whole group. For individual metal ions, a pair of matching objects often cues the charge. Open the card to check the formula before generalizing a clue.

### Finding your way

The lift groups the 100 stops into 25 areas with a two-column directory that follows the actual sides of the route. **Walk from here** faces the entrance landmark of a later area. Follow the inlaid line or use **Tour**. The [walking map](screenshots/walking-map.jpg) shows the two longest paths, with the entrance at the top of each column.

- On +2, the twin waterwheels, ironworks, quicksilver pool and freight lift divide the walk. On +3, the chromium, manganese, iron and cobalt characters repeat the same left-right arrangement with different charges.
- On −1, a hat stand, castle, twin ladders, lighthouse, ship and sleeping cat mark turns. At the ladders, follow chlorine on the left and bromine on the right. The missing oxygen rings on the halides at the entrance are intentional.
- On −2, sulfide slides with selenide near the entrance. The carbon and chromium stops separate them from the surfers at Surf Break.

Choose **Hide signs** in the lift or press **B** to name a sculpture before opening the card. **Practice → Picture round** shows the sculpture and floor, with an optional spoken-style clue. Other modes test the charge, name or formula and allow self-assessment. A [picture guide](screenshots/memory-guide.jpg) shows all 100 stops from the highest floor down.

Use **Watch scene** on a card to see the full stage with signs hidden. The counter works through each atom, or each CN group in the two Ferris wheels. The rings, hats and cabins light up in turn. Listen for the separate rising or falling charge tones, or follow the plus and minus signs on screen. Walking cancels the sequence. Tapping the caption returns to the card.

The app stores visited and recalled stop IDs in local storage. Keep the catalog IDs stable in `chemistry.js`. Edit `route.js` to change the walk independently of the notebook. The first-visit flag is session scoped. A check on a sign means the learner opened that stop.

## Building the art

From the repository root with Blender 5.2 on PATH, run

```sh
blender --background --factory-startup --python-exit-code 1 --python palace-of-tides/art/build.py
```

An optional `-- <new-file.blend>` saves the editable scene. The shared model-shop exporter packs 80 assemblies with per-vertex occlusion into `models.js`. The characters and props in `art/characters.py` combine with the older keepsakes in `sculpture.js`. `art/theatre.py` supplies the landmarks for `crossings.js`. Earlier scenery stays editable in Blender and is filtered out of the download. The walk, picture round, comparison thumbnails and study sheets share the same sculptures. The sources in `art/` use meters, +Y up and +Z facing the visitor. The runtime uses the arcade's Three.js build and license in the local vendor folder.

The built-in ImageGen tool made the following images. All assets load locally.

- `court.jpg` is the arrival illustration with the copper salt tree. The playable tree is a separate Blender model.
- `lake.jpg`, `jungle.jpg`, `cloud.jpg`, `reef.jpg`, `deep.jpg` and `cave.jpg` are photographic-style panoramic environments, also used for reflections and stair portals.
- `plants.png` is a transparent atlas of a cypress, a palm tree and wildflowers.
- `marble.jpg` is a tileable travertine surface used for the walkways.

## Verification

From the repository root run `node palace-of-tides/tests/catalog.cjs`. For browser checks install Playwright for Python and use Chrome with `python palace-of-tides/tests/walk.py 1 2 3 4 -1 -2 -3 -4 routes scenes portraits stairs check`. The test starts its own temporary loopback server and saves views in the system temporary directory under `tides-check`. The optional `routes` argument checks landmark arrivals and a guided crossing. The `scenes` argument tests scene replays. The optional `portraits` argument renders the walking map, the full picture guide, a numbered contact sheet and selected study cards. The palace is available directly at `/palace-of-tides/` and is intentionally omitted from the arcade menus and offline inventory.
