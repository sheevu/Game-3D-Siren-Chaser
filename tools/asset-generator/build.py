"""Build every model: python build.py [output_dir] [name_filter]
or via Blender: blender --background --python build.py -- [output_dir] [name_filter]
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pbr import export
from characters import all_characters
from vehicles import all_vehicles
from world import all_environment, all_props, all_ui

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
out = argv[0] if len(argv) > 0 else "../pack"
flt = argv[1] if len(argv) > 1 else ""
groups = [("01_Characters", all_characters), ("02_Vehicles", all_vehicles), ("03_Environment", all_environment),
          ("04_Props", all_props), ("05_UI_FX", all_ui)]
stats = []
for folder, fn in groups:
    for m in fn():
        if flt and flt not in m.name:
            continue
        export(m, os.path.join(out, folder), os.path.join(out, "Textures"))
        lo, hi = m.bounds()
        stats.append({"folder": folder, "name": m.name, "tris": m.tris(),
                      "width": round(hi[0]-lo[0], 2), "height": round(hi[1]-lo[1], 2), "length": round(hi[2]-lo[2], 2),
                      "colors": m.colors[:6], "parts": [k for k, v in m.parts.items() if v["faces"]]})
        print("OK", m.name, m.tris(), flush=True)
os.makedirs(out, exist_ok=True)
stats_path = os.path.join(out, "stats.json")
if flt and os.path.exists(stats_path):
    with open(stats_path, "r", encoding="utf-8") as f:
        old = json.load(f)
    new = {s["name"]: s for s in stats}
    merged = [new.get(s["name"], s) for s in old]
    existing_names = {s["name"] for s in old}
    merged.extend(s for s in stats if s["name"] not in existing_names)
    with open(stats_path, "w", encoding="utf-8") as f:
        json.dump(merged, f, indent=1)
else:
    with open(stats_path, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=1)
