#!/usr/bin/env python3
"""Check a local copy with Python 3, without a browser or 3D tools."""
from pathlib import Path
from urllib.parse import unquote
from collections import Counter
import re
import json
import sys

root = Path(__file__).resolve().parents[1]
issues = []
links = Counter()
used = set()
def check(test, reason):
    if not test:
        issues.append(str(reason))

for path in root.rglob("*"):
    check(not path.is_symlink(), f"Symlink {path}")
    if not path.is_file():
        continue
    check(path.stat().st_size, f"Empty file {path}")
    if path.suffix not in (".md",".html",".js",".css",".py",".yaml"):
        continue
    text = path.read_text()
    check(not re.search(r"(?:/Users/|/home/|/private/tmp/|file://|[A-Z]:\\Users\\)",text) or path==Path(__file__).resolve(),f"Local path in {path}")
    targets = []
    if path.suffix == ".md":
        targets.extend(re.findall(r"\]\(([^)]+)\)",text))
    if path.suffix in (".md",".html"):
        targets.extend(re.findall(r'''(?:src|href)=["']([^"']+)["']''',text))
    if path.suffix in (".css",".html"):
        targets.extend(re.findall(r'''url\(["']?([^'")]+)''',text))
    for url in targets:
        if url.startswith(("data:","#")) or (path.suffix==".md" and url.startswith("https://")):
            continue
        dest=(path.parent / unquote(url.split("#")[0])).resolve()
        check(root in dest.parents and dest.exists(), f"{path.name} -> {url[:100]}")
        if "explanations" in path.parts and dest.suffix==".png":
            links[path.parent.name] += 1
            used.add(dest)

for name in ("SKILL.md","agents/openai.yaml","references/process.md","scripts/glb.py",
             "assets/interval/interval.blend","assets/interval/model/interval.sculta",
             "assets/interval/model/interval.glb","assets/interval/model/interval.quad.png",
             "assets/signal/index.html","assets/signal/reference.png"):
    check((root/name).is_file(),name)
photos=set((root/"references/refs").rglob("*.png"))
notes=list((root/"references/explanations").rglob("*.README.md"))
check(len(photos)==61 and used==photos,"Expected exactly 61 referenced images")
check(len(notes)==19 and all(n.name in (root/"references/evidence.md").read_text() for n in notes),"Study index")
check(links=={"nothing":102,"cmf":81},f"Reference counts {links}")
for folder in ["gallery/licenses","interval/type"]:
    for family in ["ibm-plex-mono","ibm-plex-sans","oxanium"]:
        check((root/"assets"/folder/(family+".txt")).is_file(),folder+"/"+family)
for key in "terrain orbit ink camera form daylight pattern motion".split():
    check((root/f"assets/views/{key}.png").is_file() and f"'{key}':" in (root/"assets/gallery/index.html").read_text(),key)
report=json.loads((root/"assets/interval/model/interval.report.json").read_text())
check(report["ok"] and not report["warnings"] and len(report["parts"])==232,"Interval report")
if issues:
    sys.exit("\n".join(issues))
print(f"OK • {len(photos)} images • {len(notes)} studies • {sum(links.values())} product links • 8 gallery routes • font notices • Interval files")
