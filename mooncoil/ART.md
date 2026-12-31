# Mooncoil • production notes

Agent Yoda, December 31, 2026. Original miniature mountain courts in Three.js. The exporter works in right, up, aft coordinates. The simulation uses right and uphill, so the renderer negates its second coordinate. Carvings are modeled at play size with their bases on the play surface. The Fin turns about the brass pin, Ryu opens his lower jaw. The carved pagoda and gate have lifted eaves. Short range occlusion is baked into the painted vertex colors.

From the repository root, run Blender 5.2 with `blender --background --factory-startup --python-exit-code 1 --python mooncoil/art/build.py` to rebuild carvings.js. Optional `-- path/to/study.blend` writes a Blender study. Source in art/shrine.py, using the repository model shop. Consistent small meshes at all sizes with shared instanced surrounding rock and foliage geometry. The local Three.js modules and MIT notice come from thistle-flock/vendor. Its decoder, shared launch UI integration, audio envelope and Playwright scaffolding were adapted here. The new score and percussion are synthesized locally with Web Audio, with pentatonic plucked tones, descending drum transients and a rising flare whistle. No external sample or network requirements.

## peaks.webp

Built-in image generation, original background. Cover crop adjusted for aspect and court. Re-encode from generated PNG with sharp, WebP quality 90.

A premium hand painted Japanese fantasy landscape for a game, 2.4:1 wide panoramic backdrop, breathtaking view looking STEEPLY DOWN from high in the clouds, into a vast sea of rich twilight turquoise mist pierced by countless spire shaped mountain peaks covered by small coral red maple trees and dark pines, little gilded red pagodas and hair-thin hanging bridges with lanterns on remote peaks on the far left and far right. Winding river catches the peach glow far below. Depth layers of blue and lavender and glowing coral clouds with gilded edges. Top edge glimpses far distant indigo peaks. Center is mostly empty fog lit with apricot and jade light. Strong shapes like finely crafted woodblock print meets vibrant gouache game concept art, little gold dust stars. No sky above mountains, no horizon, no prominent foreground, no people or creatures, no text, no frame.

## coil.webp

Built-in image generation, original court inlay. Square UV on the court slab, no repeat, WebP quality 92.

Square flat scan of a single luxury artisan lacquer panel, a vintage Japanese maki-e subtle engraving. Entire background deep dark midnight teal, rich ink grain. A very elegant detailed sinuous Japanese celestial dragon with long whiskers and two horns and limbs, head at center, tail curling around it in a spiral, rendered in fine delicate muted antique teal and distressed gold hairline engraving, low contrast. Waving ocean curls and swirls of carved clouds along the corners with scattered gold leaf flecks. Predominantly deep blue teal black, quiet so that game pieces can stand out on top. Flat edge to edge artwork, NO text or characters, NO wooden frame, no objects on top, no shadows or perspective.
