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

## Lodge characters

The two original material sheets were created with the built-in ImageGen tool and encoded as WebP. Blender builds the meshes, fits the UVs to each quadrant and exports the character parts for Three.js.

Run from the repository root with Blender 5.2. Omit the optional argument after `--` to generate just the runtime model data.

```sh
blender --background --factory-startup --python-exit-code 1 --python stillpine/art/people.py -- Stillpine-People.blend
```

### terrace.webp

Create one square, seamless 2 by 2 material atlas for a realistic alpine ski lodge video game, no borders, no captions, no gutters. It consists of four exactly equal square tiles in a grid. Each tile fills its entire quadrant. Orthographic, soft neutral flat studio lighting, photographic material detail, no shadows on background, no lettering or logos. TOP LEFT quadrant: a tightly framed straight-on front headshot of a fictional 40 year old mountain guide, a man with warm olive skin, full short brown beard and mustache, outdoorsy cheekbones, twinkling eyes, relaxed closed lips and rust orange ribbed beanie. TOP RIGHT quadrant: similarly tightly framed straight-on front headshot of a fictional 35 year old woman with brown skin, warm brown eyes, relaxed small smile, long dark curly hair at sides and a cream cable-knit beanie. Both faces completely straight, looking directly at camera, identical scaling, ears near tile edges, eyes halfway down each tile, bottom of chin nearly touching bottom edge, hats cropped off at top, background solid dark brown. BOTTOM LEFT quadrant is a close up flat lay of just the front torso fabric of a realistic deep petrol teal quilted puffer ski jacket. BOTTOM RIGHT is a similar close up of the front torso of a burnt red orange quilted puffer ski jacket. Both jackets laid flat, central vertical zipper, horizontal down baffles, small diagonal zipped chest pocket, realistic subtle creases and seams; fabric fills each square completely from edge to edge with no collars, neck, hands, head or sleeves. This is for wrapping textures onto 3D models.

### cedar.webp

Create a perfectly square game texture atlas with FOUR equal square tiles, a 2 by 2 grid. No lines or borders. Art direction: sophisticated hand-painted feature animation for a mountain adventure game. Deliberately stylized, painterly animated character shading, clearly illustrated, not photographic. Top left quadrant: an orthographic perfectly front-facing close up FACE of a fictional adult woman in her mid thirties. Amber brown skin, warm hazel expressive eyes, defined dark eyebrows, arched nose, sculpted cheeks, freckles, warm closed lips, relaxed expression. Dark chestnut hair brushed back away from her forehead into a high bun, ears exposed. Center her face symmetrically in the square, eyes halfway down, chin near the bottom edge, close crop at the hairline so the bun is out of view. Solid brown background. Top right quadrant: the SAME stylized face and head in exact 90 degree side profile looking to the LEFT, ear clearly visible, aligned eyes and chin with first head. These two tiles show only the head and face. Bottom left quadrant: seamless uniform texture of ivory thick terrycloth towel material seen very close with one horizontal woven teal stripe near the upper edge. Bottom right quadrant: seamless texture of neatly combed chestnut dark brown wavy hair strands all running vertically from top to bottom, with soft painterly highlights. Fill each quadrant precisely edge to edge. Only the four tiles, no text anywhere.
