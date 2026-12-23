# From an approved view to an editable object

Start with [Interval 01](../assets/interval/README.md). Open [plan](../assets/interval/renders/plan.png), [profile](../assets/interval/renders/profile.png), [detail](../assets/interval/renders/detail.png) and [hero](../assets/interval/renders/hero.png). Compare the silhouette at the intended use size before studying ridges. A studio render, an animation rig, a manufacturing design and a game asset have different acceptance tests.

## Choose the route

- For a visual pitch use a drawing or blockout at the intended angle. For presentation or animation use an editable master and lit scene. For a game or website also use [runtime delivery](runtime.md). Work with the project's existing tools when required.
- Inspect capabilities only as needed. For the Interval path check `sculta --version`, `blender --version` and Python imports in the chosen environment. The Sculta Studio helpers are a separate dependency from the CLI. Use the locally installed Sculta Studio skill if available. [Rebuild commands](../assets/interval/README.md#rebuild) include environment setup and versions. Copy the example to a fresh working folder before running it. Launch Blender in a separate background process. The studio script resets the scene and the organizer overwrites its working blend file.
- With no generator, inspect the packaged mesh, report and views. With no Blender, complete the scale drawing, editable geometry and available export checks. With neither, produce the measured plan, section, material and motion specifications or a coded preview as appropriate. Identify the precise missing stage and what remains unverified. Never claim a drawing is a 3D result.

## 1 · Plan a mechanism

Record the nearest interaction and farthest recognition shots, target frame size, footprint, dominant dimensions, stationary surfaces, contact points, joint axis, end stops and what has to clear the moving part. Put a hand or common object in the scale study. Include a rear or underside when the player can see it. Identify mount, power or cable path where relevant. Keep estimates distinct from measured hardware.

Use millimeters in Sculta, Z up, front toward −Y for this pipeline. Lay out the face on XY. For a drawing with origin top left, width W and height H, map normalized u,v to `((u−.5)W, (.5−v)H)`. Decide which alignments survive foreshortening. Block out in plain gray. Inspect plan, front, side, three-quarter and actual play view. If the active cap disappears behind the lip, fix the heights now.

Interval's width of 146 mm and depth of 90 mm preserve the UI ratio. Its deck is 22 mm high, glass 23.45, keys 26.22 and dial about 30. Those different heights catch separate highlights and give fingers a path. Design a new section for the hand and viewing distance at issue. Never treat these values as universal clearances.

## 2 · Generate and inspect

Read [interval.py](../assets/interval/interval.py) by operation. Use a small Python generator when a shared dimension affects multiple parts. Keep dimensions, materials, semantic names and mechanical anchors near the top. Run from the working directory so relative outputs are predictable.

1. Derive shell, seal, underside and seat from shared contours. Look at `contour`, `profile` and `cut`. Reserve honest depths for the lip, gasket, lens, mask and content. Extend cutters beyond the outer plane to prevent coincident surfaces. Build the seat before the cap. Inspect a cutaway for unintended overlap.
2. Revolve a section for the dial and bearing. Center the bore, clearance, ticks and shaft on one anchor. Instance repeated ribs or ports. Keep marks on the face that owns them. The example uses 108 grip ridges and 37 fixed ticks. A new pitch follows projected resolution and the chosen step count.
3. For a grille, open real counterbores through the visible surface and put dark receivers behind the openings. Check at a grazing angle for filled holes or daylight. For text use the bundled font outlines and a small physical print offset or a decal. Inspect the face normal and winding of holes in letters. Avoid coplanar print. For hardware concepts include the parting line, attachment, service access and cable clearance where visible or needed.
4. Export the source, report, quad view and interchange mesh. Follow the assertions at the end of the generator. Inspect dimensions, warnings, watertightness of closed parts, winding, degenerates, floor contact and names. Check a rotated and fully depressed pose for intersections and floating artwork. Record intentional visual overlaps. Check assembly fit separately. Hardware production requires engineering tolerances, materials and physical validation beyond this visual workflow.

## 3 · Build the studio

See [studio.py](../assets/interval/studio.py) for material and light construction. Start with a neutral camera matched to the approved view. Verify a 146 mm reference span measures 0.146 m after import. Use a broad off-axis key traced across the rim, softer fill and a restrained edge reflection. Place a floor at the actual contact. Lock exposure and view transform for comparisons. Inspect an unlit silhouette and a neutral gray pass before adding finish.

- Use a broad diffuse lobe and fine low-strength bump on the molded deck. Keep the inside of the cut smoother. A chamfer needs enough projected width to catch a highlight. Adjust bevel width before boosting contrast.
- On machined metal, use an axis-centered radial tangent and a very fine concentric bump. Move the lamp, then turn the dial. A pointer follows the cap while the broad reflection responds to illumination and view. Wrongly centered texture coordinates make rings crawl.
- Separate dark mask, display and optical cover. Slide the light until the smallest legend is legible through glass. Lower unwanted reflections or use a simpler cover. Keep emissive marks distinct when bloom is off. Test the display in a second light.
- For age, identify touch, abrasion and dust paths. Polish the grip peaks, wear an exposed lip and settle a trace of dust under the collar. Preserve a clean sightline. Repeated scratches across every material erase scale.

## 4 · Rig and animate

[organize.py](../assets/interval/organize.py) groups parts under empties while preserving their world pose. For a new device give each joint a neutral transform and local axis. Parent the pointer, print and grip to the wheel. Leave the scale, lens and recess fixed. Put the press axis normal to the seat. Add physical limits explicitly. The supplied empties only support posing.

Storyboard rest, approach, contact, travel, actuation, release and settled state. Drive the pose and readout from one parameter. For a push key try contact at frame 3, bottom at 5, hold to 9 and return by 13 at 60 fps, then tune to force and travel. A latch stays put. Direct dragging follows the input. Apply damping on release only where the mechanism warrants it. Check reverse, interruption and a second press during recovery. Review at speed and step through contact. Watch for swimming lettering, clipped fingers, popping reflections and flickering ribs. Save the source, rig, plan, working view, close-up and relevant poses. Continue to runtime when the object must respond in a scene.

## Verify the saved rig

A new rig can show the requested value in its custom properties while its drivers still display the initial frame. On two survey instruments the first evaluation disagreed with the dial. Save, close and reopen the packed scene in a fresh background Blender process before final rendering. Set a non-default state before returning to the initial one. Update the view layer and inspect evaluated geometry and shader inputs.

- At minimum, midpoint, maximum and return, measure a point on the moving cap in the stationary frame. Track the parent origin too. On a rotary control the origin stays fixed while the surface mark travels. Check a point on the scale stays still.
- Derive an expected angle, digit selection and contour level independently from the setting. Check the evaluated rotation and the material driver values against them. Capture two different poses. Ensure a lens, decal or baked digit has not hidden the change.
- Reimport the lighter export into an empty scene. Use the actual exported node names and local axes. Project a known UV landmark onto the mesh and check orientation. Confirm moving children, material slots and surface clearances at both ends of travel. A file inventory cannot establish these facts.
