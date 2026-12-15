# Palace of Tides

The palace uses mental associations and an optional guided route. The floor number always represents **net ionic charge**, with neutral atoms at lake level. It does not encode valence or an oxidation number for an individual atom inside a polyatomic ion. The sculptures are memory aids. The beads show atom counts, not bonding, geometry or electron positions.

## Chemistry

The 60 entries are a selection for introductory study, not a measured frequency ranking. Ten neutral symbols sit at the entrance. Twenty positive ions and thirty negative ions occupy the eight other floors. The uppermost and lowest floors include extensions such as lead(IV) and ferrocyanide. Some ions are formal constituents of compounds. The display does not imply that they all occur as isolated particles in water.

The content in `chemistry.js` was checked against the [University of Wisconsin common charges](https://www2.chem.wisc.edu/deptfiles/genchem/netorial/rottosen/tutorial/modules/chemical_reactions/module4_2/charges2.htm), [University of Texas ion tables](https://ch301.cm.utexas.edu/data/ions.php) and [Eastern Illinois University chemistry tutorial](https://www.eiu.edu/eiuchem/forms/tutorial2.pdf). The [Open University discussion of ions](https://www.open.edu/openlearn/mod/oucontent/view.php?id=72184&section=3.3) explains the distinction between valency and charge.

The app stores visited and recalled stop IDs in local storage. Keep array order stable when editing these entries. The first-visit flag is session scoped. Practice offers multiple choice in both directions and a final self-assessed recall option. A check on a sign means the learner opened that stop.

## Building the art

From the repository root with Blender 5.2 on PATH, run

```sh
blender --background --factory-startup --python-exit-code 1 --python palace-of-tides/art/build.py
```

An optional `-- <new-file.blend>` saves the editable scene. The shared model-shop exporter packs 35 assemblies with per-vertex occlusion into `models.js`. The sources in `art/` use meters, +Y up and +Z facing the visitor. The runtime uses the arcade's Three.js build and license in the local vendor folder.

The built-in ImageGen tool made the following images. All assets load locally.

- `court.jpg` is the arrival illustration with the copper salt tree. The playable tree is a separate Blender model.
- `lake.jpg`, `jungle.jpg`, `cloud.jpg`, `reef.jpg`, `deep.jpg` and `cave.jpg` are photographic-style panoramic environments, also used for reflections and stair portals.
- `plants.png` is a transparent atlas of a cypress, a palm tree and wildflowers.
- `marble.jpg` is a tileable travertine surface used for the walkways.

## Verification

From the repository root run `node palace-of-tides/tests/catalog.cjs`. For browser checks install Playwright for Python and use Chrome with `python palace-of-tides/tests/walk.py 1 2 3 4 -1 -2 -3 -4 stairs check`. The test starts its own temporary loopback server and saves views in the system temporary directory under `tides-check`. The palace is available directly at `/palace-of-tides/` and is intentionally omitted from the arcade menus and offline inventory.
