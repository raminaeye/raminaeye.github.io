#!/usr/bin/env python3
"""Fleet gate: index words/lines, reference words, numbered fragments,
dated top-rules sections, pointer completeness, description length.
Usage: skill-fleet-gate.py <custom-skills-dir> [skill ...]"""
import pathlib, re, sys
base = pathlib.Path(sys.argv[1]); only = sys.argv[2:]
flags = 0
for d in sorted(p for p in base.iterdir() if p.is_dir()):
    if only and d.name not in only: continue
    idx = d / "SKILL.md"
    if not idx.exists(): print(f"FLAG {d.name} no SKILL.md"); flags += 1; continue
    text = idx.read_text(errors="ignore"); words = len(text.split()); lines = len(text.splitlines())
    status = []
    if words > 1100: status.append(f"index {words}w>1100")
    if lines >= 120: status.append(f"index {lines}l>=120")
    if re.search(r"^## Top rules.*2026", text, re.M): status.append("dated top-rules")
    refs = sorted((d / "references").glob("*.md")) if (d / "references").exists() else []
    for r in refs:
        rw = len(r.read_text(errors="ignore").split())
        if rw > 2500: status.append(f"{r.name} {rw}w>2500")
        if re.search(r"-\d+\.md$", r.name): status.append(f"numbered fragment {r.name}")
        if r.name not in text: status.append(f"unlisted reference {r.name}")
    desc = ""
    for src in (idx, d / "skill.yaml"):
        if src.exists():
            m = re.search(r"^description:\s*(.+)$", src.read_text(errors="ignore"), re.M)
            if m: desc = m.group(1); break
    if len(desc) > 1024: status.append(f"description {len(desc)}>1024")
    aa = len(re.findall(r"^- ", text, re.M))
    print(f"{d.name}: index {words}w {lines}l refs {len(refs)} desc {len(desc)}c" + ((" FLAG " + "; ".join(status)) if status else " OK"))
    flags += len(status)
print(f"total flags {flags}")
sys.exit(1 if flags else 0)
