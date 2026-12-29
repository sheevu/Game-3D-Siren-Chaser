# Siren Chaser • Lucknow 108

**Responsive prototype | Engineering and design review**

Open index.html in a WebGL2 browser. If local files are blocked, serve this directory with `python -m http.server 8080` and visit http://localhost:8080. Select a vehicle and driver in Garage. Start Rescue auto-accelerates. Deliver the patient within 115 seconds while keeping health above zero.

| Action | Keyboard |
|---|---|
| Steer | A / D or left / right |
| Accelerate / brake | W / S or up / down |
| Nitro | Hold Shift |
| Clear traffic | H every five seconds |
| Kick nearby traffic | Space |
| Pause / resume | Esc |

On touch screens use the steering, brake, nitro, siren and kick buttons. The white radar dot is you. Red means traffic, yellow means a ramp and green means a medical kit. Lane changes matter. A siren moves vehicles toward the road edges, so stay near the center when firing it.

## Inputs and scope

The [repository](https://github.com/sheevu/Game-3D-Siren-Chaser/tree/1c8623fd915d8afae3d5c708bf1519f17a29d8be) supplies 151 models, metadata and Blender generators. It has no existing game runtime, levels or performance baseline. This review compares the new build with the design documents. The download embeds 47 lightweight GLBs, including selectable variants and environment props. Check asset redistribution rights before public release.

Reviewed all 15 direct files in the [reference folder](https://drive.google.com/drive/folders/1LRGp3hINjfxOX_CPMEhbYC9mG4U48NXg). The development prompt defined the loop, garage and systems. The two technical requirement files informed local landmarks, colors and camera framing. The marketing note was unrelated to gameplay. No child folder was opened. The images served as visual references only.

The two metro images emphasize a parallel elevated train and dense street life. The two Ekana views emphasize long sight lines, greenery and speed. The four lko images cover the hospital, river, gate and arcade. The other three images emphasize warm old-city lighting, action callouts and the finish. The game uses live geometry, simpler shading and a quieter HUD. Missing visual elements include detailed skyline layers, animated crowds, long directional shadows, wheel spray and illustrated impact bursts.

## Route review

One continuous 1,980 m arcade course combines eleven 180 m sections. This sequence compresses geography. District names denote scenery changes, not separate completed missions. All sections were traversed in the logic test. The opening composition was checked in Chromium. The simulation covers all districts.

| Section | Current scene | Main issue and proposed change |
|---|---|---|
| Hazratganj | Shop arcades, Hindi signs, carts and Gulmohar | The opening borrows Rumi Darwaza for the skyline. Replace it here with a market crossing when geographic fidelity takes priority. |
| 1090 Chauraha | Elephant dome and old façades | The road stays straight. Add a roundabout and signal countdown. |
| Gomti Nagar | River, railings and glass towers | Add a bridge choice between a short crowded lane and a longer clear lane. |
| Janeshwar Park | Gate and palms | Add gardens and a patient-stability bonus for smooth driving. |
| Ekana Stadium | Repeated stadium modules | Keep one hero stadium, add parking crowds and event traffic. |
| Shaheed Path | River stretch and highway sign | Replace the repeated waterfront with a raised expressway and banked exit. |
| Indira Nagar | Viaduct and train | The timed train challenge spans two districts. Add platform announcements. |
| Aliganj Metro | Shared elevated metro kit | Add a named station, pillars with local artwork and pickup bays. |
| Alambagh | Old buildings and street vendors | Add a bus terminal and merging buses with warning indicators. |
| Rumi Darwaza | Wide gateway, clock tower and palace | The model's inner screen is removed at load for clearance. Test edge-lane and tall-vehicle clearance on device. |
| KGMU | Hospital buildings and entry gate | Delivery triggers at distance. Add an emergency bay, braking target and stretcher handoff. |

## System audit

| Area | Working behavior | Gap or risk |
|---|---|---|
| Architecture | Three.js, plain JavaScript, esbuild packaging and a single animation loop | No React, TypeScript, Rapier or Zustand layer. Split simulation, scene and UI before adding branching levels. |
| Driving | Auto cruise at 86 km/h, acceleration, braking, body tilt, 155 km/h boost and timed jumps | Kinematic motion and proximity tests ignore precise mesh dimensions. No suspension, drift, wheel animation or scenery collision. |
| Rescue | Health, first aid, impact penalties, timer, failure and delivery | Alternating patterns repeat. Medical kits can offset careless driving. Add a smoothness multiplier and difficulty tiers. |
| Traffic and combat | Moving vehicles, siren wave, cooldown, kick pose and points | Cleared cars disappear on contact. Kick timing is generous and works from both sides. Punch, animated knockback and door animation remain open. |
| Garage | Four vehicles, three driver modifiers, rotation button and local selection storage | No character turntable, six-stat comparison, unlock economy or persistent rescue points. |
| HUD and accessibility | Route, traffic radar, speed, health, timer, touch inputs and pause | Radar uses color alone. Add shapes, scalable text, reduced flash and remapping. Test small screens for overlays. |
| Sound | Synthesized action cues and mute | No engine load, continuous siren, traffic ambience or voice lines. |
| Reliability | Reset clears traffic flags and restores patient, timer and fuel. Blur pauses play. | No context-loss recovery, storage fallback or mid-route checkpoints. |

## Validation and performance

A Chromium WebGL smoke run displayed the start scene and reached 68 km/h after keyboard start. The scripted 60 Hz simulation checked garage entry, siren cooldown, pause, timeout, fatal collision, all sections, scoring and successful delivery. With automatic timed kicks it finished at 100 health, 8,050 points and about 32 seconds remaining. An unattended run lost the patient near 1,054 m. These are deterministic logic checks, not a human playtest or proof of visual correctness throughout the course.

The first software-rendered screenshot timed out at 30 seconds. After changing to Lambert materials and skipping repeated idle renders, Chromium produced the included screenshot. Software graphics still ran slowly. No sustained mobile or desktop frame rate has been verified. Simulation advances at most 250 ms per rendered frame, so severe stalls extend real-world mission time.

**Release priorities**

1. **Measure before adding more geometry.** Capture startup, peak memory, renderer calls, triangles and p50/p95 frame times for each district on a midrange Android phone and laptop. Target p95 below 33.3 ms on mobile and 16.7 ms on desktop. Measure again with nitro, siren and metro visible together.
2. **Reduce startup and rendering cost.** The standalone HTML is about 19 MB. All embedded models decode together. Keep this offline build and add a streamed build with district prefetch, shared texture atlases, instanced trees and lamps, and simplified distant façades. Current mitigations include bounded pixel count, section culling, shared clone geometry and idle redraw suppression. There is no true distance-based mesh LOD.
3. **Make rescue skill matter.** Score patient comfort, award clean passes and change traffic with time-of-day presets. Compare completion rates, damage per kilometer and boost usage before introducing unlock costs.
4. **Build one district-specific mission first.** Race a moving metro to a signal, then choose a riverfront diversion or a congested shortcut. Require a controlled hospital stop. Test whether players can read the choice at full boost before building more branches.

## Rebuild and reproduce

Use Node 24 and run `npm ci`, then `npm run build`. The generated index.html includes its models and renderer. Run `npm run smoke` and serve the folder. Open smoke.html with a fresh browser profile and inspect the console for PASS and the idle failure distance. The simulation test skips drawing. Edit main.js and ui.html, then rebuild. The source archive includes the lightweight GLB tier. Full textures, FBX variants and Blender scripts remain in the cloned repository.
