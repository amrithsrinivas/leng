#!/usr/bin/env python3
"""Quick GLB inventory. Inspect required node names in the default scene."""
import argparse
import json
import struct
from collections import Counter
from pathlib import Path

def inspect(path, expected):
    with path.open("rb") as f:
        magic, version, size, length, tag = struct.unpack("<4s4I", f.read(20))
        if (magic,version,size,tag) != (b"glTF",2,path.stat().st_size,0x4E4F534A):
            raise ValueError("Expected GLB v2 with a JSON first chunk and matching size")
        doc = json.loads(f.read(length))
    names = Counter()
    totals = Counter()
    def visit(i, chain):
        if i in chain:
            raise ValueError("Cyclic node graph")
        n = doc["nodes"][i]
        name = n.get("name", "")
        names[name] += 1
        if name in expected:
            print(name, {k:n[k] for k in ("matrix","translation","rotation","scale") if k in n})
        if "mesh" in n:
            totals["mesh_nodes"] += 1
            for p in doc["meshes"][n["mesh"]]["primitives"]:
                mode = p.get("mode", 4)
                count = doc["accessors"][p.get("indices",p["attributes"]["POSITION"])]["count"]
                if mode == 4:
                    totals["triangles"] += count // 3
                elif mode in (5,6):
                    totals["triangles"] += max(0,count-2)
                else:
                    totals["non_triangle_primitives"] += 1
        for child in n.get("children", []):
            visit(child, chain | {i})
    for root in doc["scenes"][doc.get("scene",0)].get("nodes", []):
        visit(root, set())
    print(dict(totals), "materials", len(doc.get("materials", [])), "bytes", size)
    print("Extensions", doc.get("extensionsUsed", []))
    if "EXT_mesh_gpu_instancing" in doc.get("extensionsUsed", []):
        print("GPU instance multipliers excluded")
    issues = {name:names[name] for name in expected if names[name]!=1}
    if issues:
        raise SystemExit(f"Required exactly once in this scene, found {issues}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file",type=Path)
    parser.add_argument("nodes",nargs="*")
    args = parser.parse_args()
    inspect(args.file, args.nodes)
