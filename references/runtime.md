# Deliver an object that works in a scene

## Set the shot and budget

Identify the player's action, smallest legible mark, typical screen coverage, closest and farthest distances, lens, target hardware, resolution, input devices and loading and frame budgets. Use the project's limits. State unknowns. A 60 Hz target gives the **whole frame** about 16.7 ms. Determine the instrument's share by measuring a representative scene before adding it.

Place a blockout at the real mounting angle. Walk toward it. Test the silhouette at approach distance, value at use distance and contact at inspection distance. Move the housing or tilt the face before adding floating prompts. Repeat the section, rail pitch and lighting across the room, work surface, adjacent instruments and menus. Give the object a place to dock.

## Derive a runtime variant

Keep the high-detail master and its rig intact. Save an export copy. Interval's Sculta GLB is a studio input. The pivots from [organize.py](../assets/interval/organize.py), procedural finishes and light rig live in Blender. Its many printed solids and emitter instances demonstrate what to consolidate.

1. Preserve contact edges, large radii, silhouette, gaps and joint boundaries. Merge compatible static surfaces within culling groups. Instance repeated parts where the renderer benefits. Bake print, AO and high-frequency grooves with correct UVs, mipmaps and tangent basis. Do not bake a moving shadow into the shell or a light streak into the wheel. Retain real ribs for close silhouettes. Replace subpixel repetition with filtered roughness or a normal map for distant views.
2. Map base color and emission as color data. Treat normals, occlusion, roughness and metalness as data textures. Test the target renderer's channel packing, exposure and tone mapping. Reproduce anisotropy only where supported. Provide opaque dark glass with an inset emissive display as a fallback if transmission is unreliable. Check a moving light and check bloom off.
3. Use one dynamic display material, texture atlas or render target for changing cells. Draw only when state or time changes. Keep static legends on the correct surface and size strokes for projected pixels. Guard against z-fighting, mip bleed and dark edges through transparent covers.
4. Apply mesh scale before rigging. Preserve local joint origins and parenting. Name semantic nodes uniquely within a device. Export selected assemblies to glTF/GLB without studio lights or floor. Export meters, Y up. In the conventional conversion Sculta/Blender (x,y,z) mm becomes (x,z,−y)/1000 m. Let the exporter convert once. Confirm by measuring a landmark and inspecting a known positive motion after import.
5. Run `python3 scripts/glb.py path/to/device.glb Housing DialPivot Display` with the chosen node names. Use a full [glTF validator](https://github.com/KhronosGroup/glTF-Validator) when available. Reimport into an empty scene, rotate to both stops, verify the center stays fixed and the pointer follows. Test the real engine independently.

## Example of a handoff

Store the equivalent of this table beside the export. Record local axes **after import**, neutral transforms, units and sign. Replace the example numbers with the approved mechanism.

| Node | Ownership | Verification |
| --- | --- | --- |
| Housing / Scale | Static rest frame and printed ticks | No rotation under adjustment |
| DialPivot / Pointer | Local +Y, rest index at the first tick, clockwise 270° from above | Dial center stays fixed as the index reaches both stops |
| DialHit | Simplified selectable volume, larger than the cap | Glass and print ignore picking |
| Display | Independent UV region, emissive when active | Readable in a bright exterior and a dark room |
| Confirm | Press along local −Y by 0.001 m | Return to saved rest translation without cumulative drift |

For a 0–1000 m, 10 m step example store an integer tick in 0…100. Set tick from clamped, rounded input. Derive `meters = tick * 10`, `t = tick / 100`, `rotation = rest * local_axis_rotation(−t * 270°)`. At 640 m the turn from rest is −172.8°. Feed that same elevation to the terrain shader and readout. For a slider interpolate between local end positions. For a rotating map decide whether the index or scale is fixed. Only one should move relative to the other.

## Bevy first

Read the project's Cargo manifest, lockfile and version-matched [Bevy glTF documentation](https://docs.rs/bevy/latest/bevy/gltf/index.html). Use installed examples from the matching version. In the 0.20.1 reference tree see `gltf/update_gltf_scene.rs` for `WorldAssetRoot` and `GltfAssetLabel::Scene(0)`, `picking/mesh_picking.rs` for hits, `3d/render_to_texture.rs` for a display and `diagnostics/log_diagnostics.rs` for diagnostics. Confirm the APIs for the actual project.

1. Load the scene under a marked root. Attach persistent state to the logical instrument or a stable ID. After the scene is populated, walk this root's descendants once and bind names to entities, recording rest transforms and checking material slots. Diagnose absent or duplicate nodes with file and expected role. Rebind on reload. Do not change shared materials globally for a single unit's reading.
2. Implement approach, focus, capture, adjust, release and exit. Ray hit a forgiving proxy or intersect the plane in joint-local space. For a ring accumulate wrapped angle deltas from the previous vector, ignoring the center. For a slider project onto the rail axis. Suppress camera look only during capture. Release on focus loss, cancel, despawn and exit. Route keyboard and controller steps through the same state update. Keep walking away possible.
3. Order input, state update, pose, display and terrain updates explicitly. Derive local transforms from rest each frame. Keep direct manipulation responsive. Separate a cosmetic spring from the exact value. For a contour use distance from the selected height with a screen-space antialiased thickness. Choose a terrain spanning both limits. A missing line outside its range needs an explicit indication.
4. Verify minimum, midpoint, maximum, a return to a previous value and exit/reentry. Test a second copy at another orientation. Capture the same state as the studio and UI at use scale, then from the actual play camera. Run a release build on the named device. Log cold load, frame-time distribution after warm-up, resolution, draw calls, geometry and memory where measurable. Compare without the object and with repeated instances. Flag unavailable counters. A mesh count is not a draw-call measurement.

## 3D web adaptation

Reuse the joint contract and display logic. Check loader support for each compressed or extended material. With Three.js see [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) and [renderer counters](https://threejs.org/docs/pages/WebGLRenderer.html). Show a sized poster while loading and keep accessible DOM controls usable if graphics fail. Translate pointer coordinates relative to the canvas, raycast the proxy, capture through drag and restore scrolling on release. Provide keyboard and touch steps plus a visible focus treatment. Keep DOM and 3D values bidirectionally consistent. Resize camera and render targets together, cap pixel ratio on constrained devices, redraw on demand and stop idle motion under reduced motion. Dispose owned GPU resources on teardown. Check a cold mobile load, resize, context recovery, multiple instances and the active mechanism under real browser lighting. Report web and game verification separately.

## Coordinate a family across tools

When several people or agents share production, agree on a compact handoff before they model. Use one physical unit, reference pose, set of role names, display orientation and signed value convention. Let each instrument keep its own proportions and mechanism. For each moving role give the parent, pivot, local travel from the reference pose and an expected result at each end. For each display give UV bounds, aspect, alpha and the owner of the lettering. Declare which parts are static, even if they look movable.

The [survey UI](../assets/survey/ui.png), [Cycles studies](../assets/survey/studio.png) and [Bevy bench](../assets/survey/family.png) show this in practice. All three devices start at 640 m. The wheel moves 270°, the rail moves 151.2 mm, and the rim travels a full revolution. At 0 and 1000 m the rim points to noon. Only the stored value distinguishes the two stops. The family shares map data while each device retains its own setting.

For changing images, preserve the source data range through export. Clamping submerged terrain to zero before plotting can turn a contour into a filled lake. Test end values against the original field. Verify that updated textures refresh every mip level sampled at play distance. If only the base level changes, regenerate the rest or use an appropriate single-level sampler. Finally, launch the packaged build in an unrelated folder to catch assets loaded from the development directory.
