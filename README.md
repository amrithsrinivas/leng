# Leng Design

A Codex skill for designing tactile interfaces, 3D devices, and the spaces around them. Use it for a single control, a creative app, a game cockpit, an animated product study, or an interactive 3D website.

![Two Phase plotters showing the same signal at 60 degrees. One has a machined aluminum dial and the other has an orange slider on a clear housing.](assets/views/phase-metal-transparent/01-metal-aluminum-and-transparent-acrylic.png)

**What moves? What stays fixed? What changes when you touch it?** The two Phase instruments above answer those questions differently. On the left, a pointer turns against a fixed scale. On the right, a slider travels between two copper windings. Both mechanisms change the plot on the screen. [Follow the designs from UI to 3D](assets/views/phase-metal-transparent/03-ui-to-3d.png) or [compare their full travel](assets/views/phase-metal-transparent/04-rotary-and-linear-travel.png).

## Try it in Codex

From the root of a project, install Leng for that project.

```sh
git clone --depth 1 https://github.com/amrithsrinivas/leng.git .agents/skills/leng-design
```

For a personal installation across projects, use `~/.codex/skills/leng-design` as the destination instead. If you want to commit the skill as ordinary files in your project's repository, copy the contents of the downloaded GitHub ZIP into `.agents/skills/leng-design/` so that `SKILL.md` sits directly inside it.

Start a new Codex session in your project and try this prompt.

> $leng-design Design a pocket print studio. I want to mix two inks, preview the halftone pattern on paper, and save a swatch. Show me three directions using the same 65% mix. It should work on a phone.

For a new design, Leng asks the agent to show **three visual studies** of the same task, explain the tradeoffs, and pause for your choice. You can combine ideas or delegate the choice. For an existing project, point the agent to the design you want to continue.

## Explore the instruments

| [Terrain Table](assets/views/terrain.png) | [Orbit Pen](assets/views/orbit.png) |
| --- | --- |
| ![Terrain Table with an adjustable elevation threshold](assets/views/terrain.png) | ![Orbit Pen drawing a geometric trace](assets/views/orbit.png) |
| **[Ink Mixer](assets/views/ink.png)** | **[Pocket Camera](assets/views/camera.png)** |
| ![Ink Mixer showing the pigments and resulting swatch](assets/views/ink.png) | ![Pocket Camera framing a composition](assets/views/camera.png) |
| **[Form & Light](assets/views/form.png)** | **[Daylight](assets/views/daylight.png)** |
| ![Form and Light with controls for material and lighting](assets/views/form.png) | ![Daylight showing the relationship between time and the sky](assets/views/daylight.png) |
| **[Pattern Press](assets/views/pattern.png)** | **[Motion](assets/views/motion.png)** |
| ![Pattern Press with a repeating stamp design](assets/views/pattern.png) | ![Motion showing an editable easing curve](assets/views/motion.png) |

Open `assets/gallery/index.html` in a local browser to use the controls. Try changing the time in Daylight and watch the sky, shadow, and reflection move together. The [reference index](references/evidence.md) explains what to look for in each example and connects the design questions to 19 product studies and 61 reference images from Nothing and CMF.

## Carry a design across projects

Give the agent an action, a setting, and a way to judge the result. The same visual language can serve very different tasks.

**Game environment**

> $leng-design Build a countryside truck cab in Bevy. From the driver's seat I need to read the next turn and adjust the map scale. Show the GPS in the dashboard with the mounting hardware, worn trim, and neighboring controls. Check legibility at dusk.

**3D product and animation**

> $leng-design Design a tabletop stop-motion controller in Sculta and Blender. Give the frame wheel a fine metal grip and a fixed index. Animate the wheel advancing one frame at a time and show how the counter responds. Render a close-up and a view from the animator's chair.

**Interactive website**

> $leng-design Turn my portfolio into a slide viewer. Let visitors scrub through projects and pull one into focus. Keep the selected slide, caption, and URL in sync. Support touch, keyboard, and reduced motion.

**Continue a design in another session**

> $leng-design Read .leng/direction.md and extend the ink mixer with a twelve-swatch library. Reuse its materials and controls. Show me how selection, overwrite, and undo work at phone width.

After selection, the agent records the chosen direction in the destination project, builds one working mechanism with its readout, then checks the result at different sizes and viewing distances. The [review guide](references/review.md) shows what to save for the next session.

## From a screen to a physical object

![Interval 01 tabletop timer with an orange enclosure, recessed controls, and a machined dial](assets/interval/renders/hero.png)

[Interval 01](assets/interval/README.md) translates a browser timer into a 3D assembly. Inspect the [dial detail](assets/interval/renders/detail.png), open the [Blender scene](assets/interval/interval.blend), or take the [GLB](assets/interval/model/interval.glb) into your renderer. The model includes pivots for posing. Live timer behavior and manufacturing validation are separate steps.

| Guide | What it covers |
| --- | --- |
| [Design process](references/process.md) | How the examples use proportion, material, light, and depth |
| [UI and interaction](references/ui.md) | Controls, live illustrations, feedback, and layout |
| [Modeling and motion](references/production.md) | Sculta geometry, Blender assembly, materials, and rendering |
| [Real-time delivery](references/runtime.md) | Moving parts, display updates, performance, and testing in Bevy or on the web |
| [Skill instructions](SKILL.md) | How Codex selects references, presents directions, and continues a project |

The examples and references are bundled. A browser is enough for the UI gallery. The 3D workflows use separately installed tools such as Sculta Studio, Blender, or Rust and Bevy. The Phase examples are visual references. The editable 3D example in this repository is Interval 01.

To verify the local library, run the following from the skill directory with Python 3.

```sh
python3 scripts/check.py
```
