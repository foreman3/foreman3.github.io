# Bloomwake art and sound

Agent Yoda built the original bumblebee with articulated wings, skep, snail and hanging bell in garden.py using the shared Blender model shop. From the repository root run Blender 5.2 with `--background --factory-startup --python-exit-code 1 --python bloomwake/art/build.py`. The output garden-data.js contains quantized positions, signed normals, AO-tinted sRGB colors and triangle indices. view.js decodes each mesh once. Vegetation is instanced, and the bee, bells, flowers, water and atmosphere animate in real time. audio.js synthesizes the flight tone, plucks and harmony locally.

The built-in imagegen tool produced the 2172 × 724 landscape. Encoded with Sharp WebP quality 92 as meadow.webp. The camera uses a window into the panorama with gentle horizontal parallax, keeping both edges outside the view.

> A wide 3:1 cinematic painted background sky panorama texture for an original lush miniature garden adventure game. Across the lower third are rolling distant hazy turquoise green hills studded with tiny slim cypress trees and far off peach poppy fields, impressionistic layers of misty blue ridges. Upper two thirds an enchanting cerulean summer sky with towering rolling vanilla and blush sunlit cumulus clouds, small golden flecks adrift. Early honey light coming from the upper left. Beautiful hand painted gouache animation background, painterly soft shapes, rich luminous pastel hues, atmospheric depth. Level horizon two thirds down. No close foreground, no characters or insects, no text, no framing, no buildings. Similar sky color and hill height at both side edges for wrapping.

The local Three.js modules are copied from summit-circuit/vendor under the included MIT license. All other art and music are original for this game.

## Moonlight

The second review added moon.webp from the built-in imagegen tool, encoded with the same WebP settings.

> Create a wide 3:1 cinematic hand-painted night sky background for a miniature garden game. Rich indigo blue summer night, scattered ivory star pinpricks, a large luminous cream crescent moon at 39 percent from the left and 57 percent down the frame. Wispy blue-violet clouds with lavender highlights floating past it, dreamy blue mist. Across bottom quarter show layers of soft distant midnight teal rolling hills and tiny slender cypress trees. Hand painted gouache, magical depth, gently glowing light, lush illustrated animation background. Keep all the hills at the bottom, no close foreground, no characters, no text or frames.
