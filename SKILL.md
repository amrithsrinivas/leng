---
name: leng-design
description: Design, extend or critique original tactile industrial interfaces and physical environments in the Leng style, including Nothing/CMF-inspired components, apps, games, animated devices, hardware concepts, 3D websites and Sculta/Blender assets for Bevy. Use when asked for this style or continuing an existing Leng project. Skip unrelated functional work, general 3D troubleshooting and other visual styles.
---

# Leng design

Build a place where a person can tell **what moves, where it sits and what their action changes**. Give the whole environment physical construction. Let the most interesting visual be the actual work the person is doing.

## Start in the project

1. Find an existing direction in project notes or `.leng/direction.md`. Read the relevant implementation. Establish the user's verb, output, input, camera or viewport, and worst useful viewing distance. Trace the hand through the scene, including entry, selection, adjustment and recovery. Ask only for material unknowns, in one batch.
2. Use [the evidence index](references/evidence.md). **View** a matching finished example and the actual images linked in two relevant studies. Pick one construction relationship and one behavior. Translate each into a visible decision. Preserve the relationships while inventing the object. Avoid copying products, labels or gallery layouts. Use [the maker's notes](references/process.md) for the reasoning behind the finishes.
3. Choose the appropriate guide below. Start with the silhouette, the supporting plane and one useful live surface. At thumbnail size the hero action and the result should already be distinct.

## Design review before production

For a new direction, **show three rendered visual studies together**. Use comparable framing, the same task, real content and identical meaningful state. Vary the mechanism, spatial arrangement, material and way feedback appears. Include enough of the surroundings to judge the family. Draw the actual result of the action in each. Text descriptions and palette swaps are insufficient. A coded HTML/SVG/Canvas sheet or rendered blockouts are useful. Inspect the images yourself when possible.

Explain the tradeoff of each, recommend one, then **pause for the user to choose, combine or redirect**. Keep these studies inexpensive. No full build before selection. Respect a direction already chosen or explicit delegation. For extensions, critiques or constrained fixes use the existing direction and skip a new pitch.

## Make, test, extend

Save the chosen image and [direction record](references/review.md) in the destination project. Keep project state outside this skill. Prove one working control, readout and support at real size. Test travel, limits and return. Use its construction throughout the project while varying density, outline and scale according to use.

- [UI, content and interaction](references/ui.md) covers apps, dense environments and live illustration. Only a local browser is needed for the examples.
- [Modeling, materials and motion](references/production.md) covers hardware concepts, Sculta, Python, Blender and Cycles. Check dependencies only for the requested stages.
- [Real-time delivery](references/runtime.md) covers the separate game asset, Bevy first, then interactive web. Use alongside the modeling guide.
- [Review and continuity](references/review.md) gives the capture, correction and handoff procedure. Compare at three sizes, correct the largest mismatch, then recapture. Report observable results and untested targets.

All paths here are relative to this folder. Run `python3 scripts/check.py` after moving or changing the library. Keep the bundled examples intact and build in the destination project's own stack.
