# Make the interface feel assembled

## Compose the action first

Write one sentence that connects a gesture to a visible result. Draw that result with real data, even in the proposal. A person changing focus should see the fine hatch on a subject resolve as the background softens. A number alone hides the process. Invent a different explanation for each alternative, such as an optical split, a section showing depth or a pair of registration marks. Preserve the same final setting.

At the final size place the dominant opening first. Mount the input where the hand can reach it without covering the reading. Align a shared axis, edge or baseline across bays. Let one interruption identify the important control. Give the eye a plain area to rest. Group by what moves together. Make one exceptional gesture memorable.

Use [the stack](../assets/signal/reference.png) as a dimensional study. The first two housings are roughly 700 × 315 in the image. A 260-wide circular seat leaves about 28 above and below. Its center sits about 260 from the left and the adjacent text begins near 400. The scrubber keeps the outer width at about half that height. Translate this rhythm to your content. Avoid repeating this template.

## Construct a section through the surface

Draw from back to front. For a 400 px-wide module try the following, then inspect the shadows at 100%.

1. **Support.** Choose where weight rests. A broad soft shadow below the shell and a much shorter dark contact at its foot ground the instrument. Use a consistent upper-left source. A floating tool may cast a wider shadow than a flush rail.
2. **Shell.** Choose a silhouette and visible wall. Try a 24 px outer radius, 3 px lower wall and a narrow bright lip. For concentric cuts subtract the inset from the radius. Use restrained low-contrast grain on a wide diffuse plane. End it at a real seam. SVG turbulence filters can paint a square beyond rounded corners even with border-radius. Clip the filtered child to the housing contour and inspect the canvas outside every corner. Fasteners require room behind the edge and a believable attachment.
3. **Seat.** Trace a cut inside the shell. Put occlusion along its upper inside edge and a glint on the opposite edge. Leave a dark clearance around moving parts. Continue the pocket under a sliding cap. Keep the track, scale and printed labels anchored.
4. **Working part.** Separate cap face, wall and contact. On press let the cap descend 1–2 px, shorten the wall and tighten the shadow. On a dial place the index on a rotating child over a stationary conic light field. Align grooves to the part. Reserve bright or saturated accents for a grasp point, current sample or alarm.
5. **Information.** Use a dark gasket, a quieter lens edge and a live layer clipped inside. Shape the light away from text. Halftone, perforations and brushed rings describe material at close range. Fade them before they interfere with a line, type or target. Check aliasing at fractional scale.

In CSS use individual layers or pseudo-elements for independent motion, inset shadows for negative depth and gradients for broad reflections. SVG works for ticks and traces. Canvas suits a sampled field. Keep sampling stable across redraws, size backing pixels for display density, cap the expensive pass and render a final clean frame after dragging. Export only the work surface. See [instrument code](../assets/gallery/instruments.js) and [styles](../assets/gallery/instruments.css).

## Give the whole place a function

- A dense app can be a single milled deck. Seat navigation in a spine with a sliding locator. Rule the list like a printed register with quiet rows. Share an inspection lens across rows. Put the frequent adjustment on its edge. Mount a dialog as a lifted tray with a contact shadow and a clear return. Keep selection through close and focus the opener.
- An expressive instrument can give most of the surface to an illustration. Group calibration on a thin fascia and let the main control break the silhouette. In a game continue the same rail pitch, light source and grip into the environment, including pause and inventory. Keep distant architecture quieter than the part in hand.
- On narrow layouts keep the display and its active adjustment together. Reflow secondary bays. A long list needs scrolling, stable headings and text zoom. Avoid scaling an entire desktop face until labels are microscopic.

Use [the offline font declarations](../assets/gallery/fonts.css) with their [notices](../assets/gallery/licenses/). IBM Plex Sans for sentences and actions, IBM Plex Mono for calibration and IDs, Oxanium for a prominent technical value. Use a 5 × 7 grid for a short luminous signal where the grid matters. Keep real text available. Reserve stable digit widths, room for signs, decimals and units. Limit the number of competing voices.

## One state, several consequences

Describe value, unit, limits, step, default and cancellation. Clamp and quantize once at the boundary. Derive pointer position, fill, image, text, accessible value and export from that state in the same update. For a bounded arc compute `t = (value-min)/(max-min)`, then `angle = start + t * sweep`. Keep the zero crossing continuous by accumulating short signed angular deltas. Ignore a tiny dead zone at the center. Never wrap a bounded value at an end stop.

Prefer native range, button, checkbox or radio controls. Layer a decorative face over a real focusable input and reflect focus on the face. A custom dial needs a readable value and keyboard steps, Home/End and a non-drag route. Capture the active pointer, release on completion, cancellation or lost capture. Avoid blocking scroll outside the gesture. Use generous touch targets, shape plus color for state, readable contrast and visible focus. Honor reduced motion with immediate state changes and no idle loops. Pause offscreen drawing. Test keyboard alone and a narrow touch viewport. Verify disabled, busy, error, undo and empty states where meaningful.

### Check geometry through the gesture

At the narrowest supported width compare the document scroll width to the viewport at both limits, halfway and at a diagonal rotation. A square transparent layer behind a circular pointer can create horizontal scrolling only at certain angles. Clip decoration at the stationary collar and keep the focus outline visible. Test a touch drag that leaves the target, cancellation, an immediate reversal at each stop and reset. For a small discrete range, sweep every value and compare the numeric output, accessible value and rendered signal. A changed label alone is insufficient.
