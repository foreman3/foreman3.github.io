# Stillpine

The built-in imagegen tool produced these four local textures. Terrain, lighting, lifts, cabins, wildlife and the skier are rendered in code.

## range.jpg

Use case: photorealistic-natural. Asset type: distant sky and alpine panorama texture for a 3D game. Create a real, borderless 3:1 ultra wide panoramic photograph, captured from a high Rocky Mountains ski summit in brilliant clean winter daylight. Cylindrical panorama, sweeping distant and middle-distance wilderness landscape with magnificently detailed jagged sharp snowy mountain ranges across the full width, rugged summits separated by deep valleys filled with subtle low haze and mist, forested foothills. Far below on the right side in the valley a distant frozen blue lake and tiny alpine town. Deep rich azure sky fading lighter blue toward horizon, some high wisps of cloud and fluffy white clouds near mountains. Breathtaking sense of distance, cinematic contrast, sunlit pearly snow on granite, crisp clear cool blue shadows. No sun disc, sky fills top 43% to 50% of the frame, mountain tips around 45% down, horizon at 60%, valleys and foothills all the way down to bottom. No foreground, no close trees, no slope under camera, no people, no lifts, no text, no borders.

## fir.webp

Use case: photorealistic-natural. Asset type: game cutout texture, transparent background. A single tall full mature Rocky Mountains subalpine fir tree in deep winter seen from the side. Vertical 1:2 portrait, frame the entire tree edge to edge from tip to exposed brown trunk base with small margin and absolutely nothing else. Very natural irregular slightly asymmetrical silhouette, thick pillows of soft white snow weighing down tiers of dark pine green branches, lower branches spread wide and taper upward to a pointed crown. Photographic fine detail, winter daylight, cool blue shadowed undersides and softly bright white snow on top of each branch. Isolated on transparent background. No ground, no falling snow, no detached snow, no shadows on ground, no other trees, no text.

## peaks.jpg

Use case: photorealistic-natural. Asset type: mountainous wilderness panorama for a 3D winter ski game. Borderless ultrawide 3:1 panorama, cylindrical projection, from a ski summit at midday in the Dolomites, looking across a huge winter valley. Striking white craggy dolomite rock spires rising like immense castles above a sea of frosty foothills, very tall imposing peaks at the center, clear winter day, rays of brilliant sun catching the white snow and rocky pinnacles, natural shadows in cool blue. A long ribbon of frozen lake, winding river, snow blanketed fir forests and a detailed alpine village far down in the valley in the lower middle of the frame. Summit tops start around 35% down, sky deep azure blue fading to pale blue with wisps of cloud, horizon at 60%, sides fall away to distant blue mountain ranges and forested valleys. Bottom quarter only remote valley floor. No sun disc, no foreground, no nearby trees or mountainside, no people, no text, no borders. Grand scale, exceptionally realistic, fine detail.

## ice.webp

Use case: photorealistic-natural. Asset type: isolated front-facing photographic texture for the face of a frozen alpine waterfall in a 3D game. On transparent background, create a wide freestanding natural rocky crag viewed from the front at ground level. The entire cliff face and both side edges visible. Massive gorgeous pale glacial blue frozen waterfall cascades down the central 2/3 of the cliff face, intricate translucent turquoise ice curtains, dagger-like icicles, lacy white frost streaks and bulbous frozen pools with snow drifts underneath. Rugged gray brown craggy layered granite boulders on left and right flanks topped with thick pillows of powder snow. Crown with a few small snow-laden alpine firs. Soft sunshine, cool blue shadows. Landscape aspect approximately 3:2 with compact strong silhouette, slopes to the ground at the edges. No sky or surroundings, no foreground snowfield, no people, no signage.

## Blender models

The rider has separate limbs, poles, jacket, pack and helmet. The Carver skis and Freeride board use shaped sidecuts and turned-up tips. The Pioneer lift uses one instanced mesh for all moving chairs.

From the repository root, use Blender 5.2 to rebuild `stillpine/alpine-data.js` from `stillpine/art/alpine.py`. The optional path after `--` also saves an editable scene. Use a new filename to preserve existing edits.

```sh
blender --background --factory-startup --python-exit-code 1 --python stillpine/art/build.py -- stillpine.blend
```

The shared exporter in `scripts/model-shop.py` bakes ambient occlusion and packs indexed meshes. Run `node tests/outdoors.cjs` to check them. The local shader texture `weather-field.png` is rebuilt using `python scripts/weather-field.py` with NumPy and Pillow.
