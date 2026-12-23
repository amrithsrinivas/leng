# Leng · Notes from building the collection

## The timer

I started with the open orange CMF Buds Pro 2 case. Its simplest useful detail was the contrast between the grainy orange floor and the smooth ledges emerging from deep pockets. I carried one orange through the timer shell, sidewall and key pocket. The deepest edge of that pocket gets most of its contrast from shadow. Switch to the silver shell and the depth still reads.

The Phone (4b) has a different idea worth keeping. It concentrates the active marks in one window. The rest of the product stays calm. For the timer I put the digits, state and remaining-time strip under a continuous black lens. A single point next to FOCUS sets the scale for the finer dots. The small speaker grille repeats that pitch in the case. The timer has visual feedback only.

The play key borrows the width hierarchy of Ear Note. Both keys sit in one continuous cut. I sized the reset key to fill the short end of the cut, then let play take the remaining space. On press, the visible sidewall disappears and the contact shadow shortens. The surrounding cut stays still.

## The dial

Compare the CMF Watch 3 Pro index marks with the concentric grooves in Headphone (1) Pro. One tells you where you are. The other reveals a surface as it catches light.

In the gallery dial, marks live on the stationary ring. The brushed cap carries a radial grain and a broad conical reflection. Only the index and the lit part of the scale change as you drag. Rotating the reflection with the index would suggest a lamp attached to the knob.

## The switch

The coral Clip Pro shows the dark pocket underneath its rounded body. The mint Headphone Pro provides the larger, softer surrounding surface. Putting those finishes together works because one is a grip and one is a support. The cap hides the unused end of the track. The exposed power mark changes sides, so the state remains visible in grayscale.

## Comparison and testing

- In the first wide preview the headline and clock numerals crowded each other. I opened up the letter spacing. The separation between flip leaves still needs to cut cleanly through both digits.
- The original five experiments were built for an embedded viewer. When moved to this page, an old save callback stopped the script before the first object rendered. I removed the viewer dependency, then checked the rendered objects, selections and motion again.
- Inspect a component in the gallery, change it and close it. The enlarged view moves the working control itself. State stays with the part.
- Test the silhouette, then inspect the smallest working size. Texture should quietly disappear before a pointer, numeral or target becomes difficult to see.

## Typography

Use IBM Plex Sans for prose and control names, IBM Plex Mono for legends and code, and Oxanium for numeric displays. The flip clock uses the center of each numeral as its hinge. The Oxanium font declaration adjusts the ascent and descent so the digits sit on that centerline. The timer keeps its own 5 × 7 dot grid.

The Latin WOFF2 files are embedded in `../assets/gallery/fonts.css` so the site also opens from disk. The stylesheet lists the Fontsource packages and versions. Keep the three notices in `../assets/gallery/licenses/` when redistributing the fonts.

## Working files

Open `../assets/gallery/index.html` directly. The timer and gallery are in `main.js` and `style.css`. The five adapted studies are in `experiments.js` and `experiments.css`. The ten Create and Explore experiments are in `instruments.js` and `instruments.css`. Each one initializes on first use. The printed label, halftone print, orbit drawing and postcard export the canvas artwork separately from its housing. The page uses only local files. Original product images remain outside the site.
