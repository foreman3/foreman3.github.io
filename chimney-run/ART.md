# Santa’s Chimney Run artwork

Agent Yoda • 2026-12-24 UTC

The four illustrations were generated with the built-in imagegen tool. The transparent PNGs retained alpha. Local WebP encoding used sharp with widths and quality settings below. No external runtime assets are required.

## village.webp • original width, quality 91

Wide landscape 2:1 full-bleed environment background art for a beautiful hand-painted 2D side-scroller set on Christmas Eve. A panoramic view looking across a snowy alpine village on a clear magical night, deep sapphire and midnight indigo starry sky occupying TOP 60 percent, delicate glints of tiny stars, faint wispy sweeping luminous turquoise northern lights across the upper quarter, a bright warm ivory glowing full moon in upper right around x=78%, y=24%. Open clear dark blue sky in middle and left for gameplay. In lower 40%, layered blue and lavender snowcapped mountain peaks fading into luminous soft periwinkle mist, deep blue forested hills with incredible tiny scattered gold lights, charming distant steep-roofed chalets and a lit church steeple nestled among snow laden fir trees. Houses far away, tiny, at bottom edge. No foreground, no close up elements. Rich cobalt blues with warm amber windows, beautifully composed classic children's storybook gouache, softly brushed textures, simple expressive shapes, sophisticated magical lighting. No typography, no letters, no people, no Santa, no sleigh or reindeer, no interface, no border.

## sleigh.webp • 1000 px, quality 93

Transparent PNG game character sprite. A beautifully illustrated joyful classic Santa Claus flying a fancy curvy bright cherry-red sleigh with polished curling gold runners and a sack full of colorful wrapped gifts behind him, pulled by ONE lively leaping tan reindeer with a red harness, big friendly black eyes, handsome dark brown antlers, cream chest, dark hooves. Santa is a very prominent large character, bright red stocking hat, rosy smiling face, fluffy white moustache and big snowy beard, holding the taut fine golden reins leading to the reindeer's harness. Pure SIDE VIEW in profile facing and moving to the RIGHT. Compact silhouette with very little horizontal gap between sleigh and reindeer, both at same height. Extra wide horizontal landscape asset, aspect 2.6:1. Beautiful stylized hand painted Christmas storybook illustration with bold clean shapes, whimsical, ultra readable when small, deep warm reds and candy apple highlights, delicate dark ink contour and warm rim light, professional polished 2d platform game art. Show entire sleigh, reindeer, antlers, runners, all fully visible and isolated on TRANSPARENT background. Just the single sprite, no ground, no shadows beneath, no motion trails, no stars, no environment, no text or watermark.

## chalet.webp • 1050 px, quality 93

A transparent background horizontal 2D game asset. A single charming cozy wide alpine chalet at Christmas night, STRAIGHT ON FRONT ELEVATION square to camera, with a large WIDE RED BRICK CHIMNEY centered exactly atop the roof ridge. Wide rectangular silhouette. Show full cottage. One horizontal snowy sloped roof, no gables, top of roof is a long flat line, roof eaves festooned with evergreen garlands and small multicolored christmas lights. Chimney is very prominent, chunky, width 26 percent of the width of the house, sticks up well above ridge, capped with snow dusted red brick lip and visible dark wide oval opening on top, no smoke. Timber framed, painted festive deep forest green and warm mahogany siding. Big glowing golden windows with wooden shutters, glowing wall lanterns, red front door with wreath. Deep snow on roof in blue and lavender shadows and icicles, soft blue moonlight from above. Warm glowing fairy lights. Classic richly hand-painted children's Christmas storybook illustration with bold shapes and polished stylized detail. Isolate on transparent background, nothing else, no trees, no foreground, no text, no signage, no environment or ground plane.

## fir.webp • 600 px, quality 90

Transparent background single Christmas game sprite. Portrait orientation. Beautiful snow laden fir tree, dark forest green branches drooping down under thick puffy layers of fluffy snow, cool periwinkle blue shadows bright ivory highlights from moonlight at night, a few little glowing warm golden fairy lights, painted richly by hand for a classic Christmas children's storybook. Natural asymmetric silhouette with soft brush strokes. Full pine tree from tip to base in view. No star, no ground, no people, no words. Tree isolated on transparent background.

## Models, audio and dependencies

Original meshes in art/winter.py. Run `blender --background --factory-startup --python-exit-code 1 --python chimney-run/art/build.py` at the repository root to regenerate winter-data.js. The shared model shop bakes vertex color and occlusion. models.js decodes the geometry and draws the rotating gift and ice crystal with directional and hemisphere lights into an orthographic Three.js viewport. Canvas composites those pieces into the side-scrolling playfield. If WebGL2 is unavailable, the same flight uses 2D symbols. Effects are synthesized locally with Web Audio.

Three.js from summit-circuit/vendor, MIT license included in vendor/THREE-LICENSE.txt. Fredoka from number-grove, SIL Open Font License included in OFL.txt.
