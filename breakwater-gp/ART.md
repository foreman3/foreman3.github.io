# Breakwater GP scenery

The built-in imagegen tool generated these three distant horizons. The game uses local JPEG encodings for both the sky and water reflections. The geometry, liveries, race graphics and effects are built in code.

## atoll.jpg

Use case: photorealistic-natural. Asset type: high resolution 3D racing game sky texture. Make a borderless ultrawide 3:1 panoramic photograph from eye level on the open sea, looking across a broad bay. Vivid sunny tropical South Pacific archipelago. Rich azure blue sky with high fluffy sunlit cumulus clouds, turquoise lagoon, distant emerald jagged volcanic peaks fringed by palms and tiny beaches, crisp brilliant summer daylight. Cylindrical panorama projection. Flat straight sea-level horizon exactly 80 percent down from the top. All distant landforms and shoreline in a band between 52 and 80 percent down the frame. Majority of image is gorgeous sky. Bottom fifth is only ocean. Immersive cinematic light, natural detail, rich colors. No foreground, no close land, no boats, no people, no text, no logos, no frames.

## metro.jpg

Use case: photorealistic-natural. Asset type: high resolution 3D racing game sky texture. Make a borderless ultrawide 3:1 panoramic photograph from eye level on the open sea, looking across a broad bay. Radiant golden hour over a glittering modern resort city skyline wrapping around the bay, densely packed varied glass skyscrapers, lavender distant mountains, peach and flaming coral clouds above, deep cobalt at zenith. Low sun on the right. Cylindrical panorama projection. Flat straight sea-level horizon exactly 80 percent down from the top. All distant landforms and shoreline in a band between 52 and 80 percent down the frame. Majority of image is gorgeous sky. Bottom fifth is only ocean. Immersive cinematic light, natural detail, rich colors. No foreground, no close land, no boats, no people, no text, no logos, no frames.

## squall.jpg

Use case: photorealistic-natural. Asset type: high resolution 3D racing game sky texture. Make a borderless ultrawide 3:1 panoramic photograph from eye level on the open sea, looking across a broad bay. Epic incoming storm over the North Atlantic, mountainous rugged sea cliffs in the distance, spectacular turbulent indigo and slate blue thunderheads overhead broken by shafts of pale golden sunlight, silvery ocean spray, dramatic gale skies. Cylindrical panorama projection. Flat straight sea-level horizon exactly 80 percent down from the top. All distant landforms and shoreline in a band between 52 and 80 percent down the frame. Majority of image is gorgeous sky. Bottom fifth is only ocean. Immersive cinematic light, natural detail, rich colors. No foreground, no close land, no boats, no people, no text, no logos, no frames.

## Blender models

Each hull uses a custom bow, beam and fairing profile. The pilot leans around a saddle pivot. Pure red and green in the Blender materials are masks for team paint and trim. The decoder preserves the baked shading when changing colors.

From the repository root, use Blender 5.2 to rebuild `breakwater-gp/racecraft-data.js` from `breakwater-gp/art/racecraft.py`. The optional path after `--` also saves an editable scene. Use a new filename to preserve existing edits.

```sh
blender --background --factory-startup --python-exit-code 1 --python breakwater-gp/art/build.py -- breakwater-gp.blend
```

The shared exporter in `scripts/model-shop.py` bakes ambient occlusion and packs indexed meshes. Run `node tests/outdoors.cjs` to check them. The local shader texture `weather-field.png` is rebuilt using `python scripts/weather-field.py` with NumPy and Pillow.
