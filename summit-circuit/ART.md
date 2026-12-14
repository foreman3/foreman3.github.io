# Summit Circuit sky panoramas

Generated with the built-in imagegen tool and encoded as local JPEG textures. Prompts in file order (sky0, sky1, sky2).

Use case: photorealistic-natural. A breathtaking ultrawide panoramic environment background plate for a 3D alpine flight simulator. Aspect 3:1, 3072x1024. Looking horizontally from a high ridge across a vast open mountain valley in the Swiss Alps on a crystal clear summer day, late afternoon sparkling light from the left. Epic blue sky occupying the TOP 65 percent of the frame, rich deep azure at the top fading to bright cyan lower near horizon, white majestic billowing scattered cumulus banks in sunlight with delicate wispy high cirrus. Across the bottom third a distant very realistic panoramic sawtooth range of rugged snow streaked Alps and glaciers, craggy gray rocky mountain peaks lit up with subtle warm cream highlights, cool blue shadowed faces, tallest summit on the right third, dip in the middle. Layered misty blue forested foothills fading to blue atmospheric haze across the very bottom sliver. No near objects or foreground, no valley floor, no sun disk, no people, vehicles, aircraft, buildings, text, UI or borders. Wide panoramic landscape photography, stunning sharp natural detail, confident rich colors.

Use case: photorealistic-natural. An ultrawide panoramic environment background plate for a 3D flight simulator. Aspect 3:1, 3072x1024. Looking horizontally from a high ridge across a vast mountain valley. Epic alpine sunset, sun disk clearly visible just above the horizon slightly right of center, glowing white gold, radiant peach and fiery coral rim-lit clouds billowing in a deep periwinkle blue sky, breathtaking thin luminous streaks. Across bottom third only: hazy layers of distant rugged alpine mountain peaks, purple and blue silhouettes in atmospheric perspective, with touches of intense pink alpenglow on snow. Warm sky fills top 68 percent. Strong deep colors, romantic and adventurous. No foreground, no valley floor, no people, vehicles, aircraft, buildings, text, UI or borders. Wide panoramic landscape photography, stunning sharp natural detail.

Use case: photorealistic-natural. An ultrawide panoramic environment background plate for a 3D flight simulator. Aspect 3:1, 3072x1024. Looking horizontally from a high ridge across a vast mountain valley. Majestic Utah red-rock canyon country, distant layered red sandstone buttes and towering mesas in the bottom third only with a central deep valley, rich sunlit golden red light from the right cutting under dark stormy blue clouds, shadows in deep indigo, wispy rain shafts in distance. Dramatic parting storm, late afternoon. Turquoise and blue sky and clouds occupy the upper 68 percent. Epic photorealistic cinematic color. No foreground, no valley floor, no people, vehicles, aircraft, buildings, text, UI or borders. Wide panoramic landscape photography, stunning sharp natural detail.

The separate foliage atlas (firs.webp) uses the same built-in tool.

Use case: photorealistic-natural. A photorealistic 3D game foliage asset on a fully transparent alpha background. Two isolated tall full mature alpine fir trees side by side with clear space between them, same height. Square image. Exactly one evergreen centered in left half and one centered in right half, each occupies approximately 42% the width and 94% of the height of entire image. Left is dark forest green tall Norway spruce, right is sunlit green silver fir, fine natural irregular broken edges, individually detailed feathery branches, warm sunlight from upper left, cool deep blue-green shading on right sides. Vertical trunks, visible short stem at base, extremely sharp. Full trees visible from top to root, no cropping. No shadows on ground, no ground, no rocks, no scenery, isolated trees on transparent background only.

## Blender model library

The sixteen original model assemblies in Summit Circuit are built with Blender 5.2. The editable geometry lives in `art/airfield.py` and `art/valley.py`. The builder sets up the scene, material slots and local pivot points, welds vertices with BMesh and bakes short-range ambient occlusion using Blender's BVH ray casts.

Run the following from the repository root with Blender on PATH. The optional destination after `--` saves a separate, editable Blender scene. Use a new filename to preserve previous edits.

```sh
blender --background --factory-startup --python-exit-code 1 --python summit-circuit/art/build.py -- SummitCircuit.blend
node scripts/build-offline.cjs
node scripts/build-offline.cjs --check
```

The script regenerates `fleet-data.js` from the Python definitions. Edits made only to a saved Blender scene stay in that scene. Each collection becomes a named model. Each moving part uses a local origin at its pivot. Positions use game metres, with positive X to the right, positive Y up and negative Z forward.

Each record holds a part name, surface finish, origin, quantization factor, vertex count and base64 buffer. Vertices use three signed little-endian 16-bit coordinates, three signed normal bytes and three unsigned color bytes, followed by little-endian 16-bit triangle indices. `fleet.js` shares geometry between instances and samples the active panorama for reflections. `airfield.js` projects silhouettes onto the apron. `falls.js` animates the waterfall and mist over the Blender cliffs.

The Blender entry point uses the shared `scripts/model-shop.py` exporter. `outdoors.js` decodes the meshes, supplies the cloud shader and renders a low-resolution reflection on desktop. Mobile uses the sky, a river depth map and animated surface normals. Rebuild the shared `weather-field.png` with `python scripts/weather-field.py` using NumPy and Pillow.
