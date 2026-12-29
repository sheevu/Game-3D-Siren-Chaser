# Siren Chaser • Lucknow 108

Open the bundled **index.html** in a WebGL2 browser or run `npm ci && npm run dev` with Node 24. Rebuild after changes with `npm run build`. The game uses 47 of the repository's lightweight GLB models and works without a CDN.

Deliver the patient to KGMU in 115 seconds. Steer with A/D, change speed with W/S, boost with Shift, clear traffic with H and kick with Space. Esc pauses. Touch controls appear on small screens and touch devices.

- Earn 200 points for each damage-free district.
- Cover the 360 m from Indira Nagar through Aliganj in under 12 seconds for a 750-point metro bonus. Save nitro for this stretch.
- Select a vehicle and driver in the garage. Your selections and best successful rescue score stay in this browser.
- The HUD respects display cutouts. The renderer caps pixel count and adjusts resolution in response to frame times.

Run `npm test` with Chromium installed. Set CHROME to the browser executable if it is outside /usr/bin/chromium. The suite runs the simulation, checks HUD bounds at 14 viewport sizes, then exercises the live game in a phone-sized Chromium window. See [the audit](AUDIT.md) for design limits.

---

# Game-3D-Siren-Chaser

3D asset library and procedural asset generator for **Siren Chaser (Lucknow 108 Ambulance Game)** — 151 game-ready models (full-res and lightweight tiers), 562 standalone PBR texture atlases, preview contact sheets, structured inventory metadata, and Blender Python build scripts.

![Vehicles Preview](docs/previews/preview-vehicles.jpg)

## Repository Structure

```text
Game-3D-Siren-Chaser/
├── assets/
│   ├── models/                 # Full-res embedded PBR tier (1024/512 textures, 77.6 MB)
│   │   ├── glb/                # Primary runtime format (Three.js, Godot 4, WebGL) — 151 files
│   │   │   ├── 01_characters/  # 29 models (Police, Security, Drivers, Medical, Patient, Cow, Public)
│   │   │   ├── 02_vehicles/    # 23 models (Ambulances, Police, Autos/Rickshaws, Bikes, Cars, Bus, Metro)
│   │   │   ├── 03_environment/ # 55 models (KGMU, Landmarks, Roads, Flyovers, Metro, Trees, Signs)
│   │   │   ├── 04_props/       # 30 models (Barriers, Ramps, Stretchers, Stalls, Tools, Booster, LightBar)
│   │   │   └── 05_ui_fx/       # 14 models (3D Popups, Coin, Confetti, Impact Burst, Nitro Ring, Dust Puff)
│   │   └── fbx/                # Secondary format (Unity, Unreal, DCC) — 151 files
│   │       └── 01_characters/ ... 05_ui_fx/
│   ├── models-light/           # Lightweight web/mobile tier (512/256 textures, 55.8 MB)
│   │   ├── glb/                # 151 optimized .glb files
│   │   └── fbx/                # 151 optimized .fbx files
│   └── textures/               # 562 standalone PBR atlas maps (BaseColor / Normal / ORM / Decal)
│       ├── characters/         # 116 textures (CHR_*)
│       ├── vehicles/           # 92 textures (VEH_*)
│       ├── environment/        # 220 textures (ENV_*)
│       ├── props/              # 120 textures (PRP_*)
│       └── ui_fx/              # 14 textures (UI3D_*, FX_*)
├── docs/
│   ├── asset-inventory.csv     # Full 162-item inventory (151 3D models + 11 2D HUD items)
│   ├── asset-inventory.md      # Markdown inventory table
│   ├── asset-stats.json        # Per-model triangle counts, bounds, palette hex codes & node names
│   ├── original-pack-readme.md # Original upstream pack documentation
│   └── previews/               # 7 contact sheets & comparison renders
└── tools/
    └── asset-generator/        # Procedural Blender Python source scripts
        ├── build.py
        ├── characters.py
        ├── lib.py
        ├── pbr.py
        ├── requirements.txt
        ├── vehicles.py
        └── world.py
```

## Asset Summary

| Folder | Assets | Full GLB | Full FBX | Light GLB | Light FBX | Standalone Textures |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `01_characters` | 29 | 13.11 MB | 10.63 MB | 9.01 MB | 7.44 MB | 116 files (6.01 MB) |
| `02_vehicles` | 23 | 13.55 MB | 9.28 MB | 10.85 MB | 7.43 MB | 92 files (4.53 MB) |
| `03_environment` | 55 | 14.16 MB | 10.42 MB | 9.40 MB | 6.60 MB | 220 files (7.10 MB) |
| `04_props` | 30 | 2.64 MB | 2.31 MB | 1.83 MB | 1.73 MB | 120 files (1.45 MB) |
| `05_ui_fx` | 14 | 0.87 MB | 0.62 MB | 0.87 MB | 0.63 MB | 14 files (0.16 MB) |
| **Total** | **151** | **44.34 MB** | **33.27 MB** | **31.96 MB** | **23.82 MB** | **562 files (19.25 MB)** |

> Both **full-res** (`assets/models/`, 1024/512 PBR atlases, JPEG Q84/82) and **light-res** (`assets/models-light/`, 512/256 PBR atlases, JPEG Q78/75) share identical geometry, node hierarchies, and filenames. Canonical model IDs (`CHR_*`, `VEH_*`, `ENV_*`, `PRP_*`, `UI3D_*`, `FX_*`) are preserved so they stay aligned with `docs/asset-inventory.csv`, `docs/asset-stats.json`, and `tools/asset-generator/`.

## Preview Gallery

| Characters | Environment |
| :---: | :---: |
| ![Characters](docs/previews/preview-characters.jpg) | ![Environment](docs/previews/preview-environment.jpg) |

| Props | UI & FX |
| :---: | :---: |
| ![Props](docs/previews/preview-props.jpg) | ![UI FX](docs/previews/preview-ui-fx.jpg) |

| Ambulance Door Open | Before / After Upgrade |
| :---: | :---: |
| ![Ambulance Door Open](docs/previews/ambulance-door-open.png) | ![Compare Before After](docs/previews/compare-before-after.jpg) |

## Model Conventions

- **Coordinate system:** Y-up, forward = `+Z`, pivot = bottom center, units = meters.
- **Scale:** Characters `1.70 m` tall (patient lying, cow at real scale). Ambulance vans & 4×4s `5.0 m` long.
- **Materials:** Two-material PBR setup (`MAT_<name>`, `MAT_<name>_Glow`) plus optional `MAT_<name>_Decal` for signage/text panels.
- **Animation-ready node names** (no skeleton/rig required):
  - Characters: `Leg_L`, `Leg_R`, `Arm_L`, `Arm_R`, `Torso`, `Head`
  - Vehicles: `Wheel_*`, `LightBar` (plus openable side door on supported ambulances)
  - Traffic signal: `Lamp_Red`, `Lamp_Amber`, `Lamp_Green`
  - Hospital gate: `Gate_L`, `Gate_R`

## Engine Quick Start

### Three.js / WebGL
Use `assets/models/glb/` (or `assets/models-light/glb/` for faster web loading):
```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gltf = await new GLTFLoader().loadAsync('assets/models/glb/02_vehicles/VEH_Ambulance_Core.glb');
scene.add(gltf.scene);

const wheels = [];
gltf.scene.traverse((obj) => {
  if (obj.name.startsWith('Wheel_')) wheels.push(obj);
});
// In your render loop: wheels.forEach((w) => (w.rotation.x += speed * dt));
```

### Godot 4
Drag any `.glb` folder from `assets/models/glb/` into the FileSystem dock and drop models directly into your scene.

### Unity
Import `.fbx` files from `assets/models/fbx/` into `Assets/`. If a model appears grey, select it → **Materials** tab → **Extract Textures**. (For `.glb` in Unity, use the `glTFast` package.)

## Regenerating / Editing Assets

The procedural generator scripts live in `tools/asset-generator/`. They require **Blender** (or Python 3.13 + `bpy`), **NumPy**, **Pillow**, and **SciPy**.

### Option A: Using Blender 5.2+ (recommended on Windows)
```powershell
# Install Pillow and SciPy into Blender's user modules folder (NumPy & bpy are bundled)
"C:\Program Files\Blender Foundation\Blender 5.2\5.2\python\bin\python.exe" -m pip install --target "$env:APPDATA\Blender Foundation\Blender\5.2\scripts\addons\modules" pillow scipy

# Rebuild a single model into ./rebuilt
cd tools\asset-generator
"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python build.py -- ..\..\rebuilt VEH_Ambulance_Core
```

### Option B: Standalone Python 3.13
```bash
cd tools/asset-generator
pip install -r requirements.txt bpy
python build.py ../../rebuilt VEH_Ambulance_Core
```

> **Fonts note:** `tools/asset-generator/lib.py` automatically detects Linux Noto fonts (`/usr/share/fonts/truetype/noto/...`) and falls back to Windows system fonts (`arialbd.ttf` / `Nirmala.ttc`). For best Devanagari shaping on Windows, install Noto Sans Devanagari Bold and Pillow with `raqm` support.

## Legal & Notes

- The medical emblem is a **blue six-arm star** rather than a red cross (the red cross symbol is legally protected in India).
- Public-safety billboards use fictional artwork with no official government emblem. Review real-world landmark/institution names (such as *KGMU*) before commercial publishing.
