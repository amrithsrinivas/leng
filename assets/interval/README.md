# Leng Interval 01

A tabletop focus timer derived from the Leng website’s orange focus timer, precision dial, segmented gauge and switch. The desktop UI supplies the proportions. The dimensions, construction and underside are industrial design estimates.

Open **interval.blend** for the studio version, **model/interval.glb** for interchange or **model/interval.sculta** for the source geometry. The GLB uses metres. The Sculta source uses millimetres, with +Z up and the printed edge facing −Y. The orange case measures 146 × 90 mm in plan and the dial reaches 30.06 mm above the desk. The hold switch projects another 1.765 mm from the front.

## Compare the views

| View | What to inspect |
| --- | --- |
| [Face](renders/plan.png) | Compare the 1.62 case ratio with 1.63 in the page. The display takes 92% of the width, with two physical keys in a shared well. The 5 × 7 digits reuse the website's masks. |
| [Three-quarter](renders/hero.png) | Look for the shift from narrow edge highlights on the screen to softer highlights over the molded case. The indicator is a separate printed solid over the aluminum. |
| [Dial](renders/detail.png) | All 108 ridges are geometry. The 37 scale ticks stay on the shell. A real offset separates the wheel from the fixed collar. |
| [Profile](renders/profile.png) | The 22 mm deck, 23.45 mm glass crown, 26.22 mm keys and 30.06 mm dial form a deliberate height sequence. The legends on the edge leave the upper face clear. |
| [Underside](renders/base.png) | The window is recessed relative to the feet. Sixteen copper rings, three IC packages, pads and metal fasteners give the unseen side a purpose. |

The strongest translation is the dial. The page simulates the brushed highlight with a gradient. In Cycles the radial tangent and a concentric bump pattern let the light move independently of the pointer. The hardest element is the optical cover. Broad reflections can hide the tiny status line. A low-reflection material and an off-axis light keep it legible. The letters are extruded from the site's IBM Plex and Oxanium outlines.

## Inspect in Blender

The saved file uses six product collections and a separate studio. The opaque solid viewport hides the crystal, service window and studio objects. They remain enabled for the camera render. Use F12 to reproduce the lit hero view. In the Outliner select **Turn around Z** and rotate about Z to inspect the encoder. **Press play**, **Press reset** and **Slide along X** are assembly pivots. The loose pivots are for posing. The model has no limits, live timer logic or electrical simulation.

The GLB includes 758 mesh nodes and 23 materials. Use a viewer with glTF transmission and emissive strength support. If the cover appears opaque, hide Crystal and ServiceWindow, or use the Blender file. The studio lighting and brushed shader belong to the Blender version.

## Rebuild

Sculta 0.4.8-dev and the Sculta Studio Python helpers were used with Blender 5.3.1. Run from this directory with Sculta and Blender on PATH. Set SKILL to your local installation.

```sh
export SKILL="$HOME/.codex/skills/sculta-studio"
export PYTHONPATH="$SKILL/scripts${PYTHONPATH:+:$PYTHONPATH}"
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install numpy scipy fonttools brotli shapely
python3 interval.py
blender -b -P studio.py -- hero 2400 44 --save
blender -b interval.blend -P organize.py
blender -b -P studio.py -- detail 1800 30
blender -b -P studio.py -- base 1800 30
blender -b -P studio.py -- profile 1800 28
blender -b -P studio.py -- plan 1800 28
```

The generator reads the bundled font subsets in type/fonts.css. License notices are included in the same folder. To change the display use the glyph placement loop in interval.py. To change the lighting or camera, edit studio.py.

## Validation and limits

The strict run reported 232 named parts, 526 instances and zero warnings. The generator checks named meshes for watertightness, winding, degenerate faces and floor penetration. See model/interval.report.json for details. The housing and nested decorative solids overlap intentionally. This is a visual benchmark with a static display state. The charging assembly and connector are simplified. No manufacturing clearances, charging performance or working mechanisms have been validated.
