#!/usr/bin/env python3
"""Ensure every second-narrator unit in podcasts/*-walkthrough-script.json has a matching
`speaker` (and `topicAnchor` when `about` is present) in its compiled sidecar JSON.

Never alters measured timings, audioFingerprint, or unrelated sidecar fields.

Usage:
  python3 skills/tutorial-studio/tools/sync_sidecar_speakers.py [--repo .] [--apply | --check]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def iter_script_units(sp: dict) -> list[dict]:
    if isinstance(sp.get("units"), list):
        return sp["units"]
    out: list[dict] = []
    for sec in sp.get("sections") or []:
        for u in sec.get("units") or []:
            out.append(u)
    return out


def parse_about(about) -> dict | None:
    if not about:
        return None
    if isinstance(about, dict):
        return about
    if isinstance(about, str) and ":" in about:
        k, v = about.split(":", 1)
        k, v = k.strip(), v.strip()
        if k in ("term", "part", "card", "code"):
            return {"kind": k, k: v}
        if k in ("figure", "tool", "section"):
            return {"kind": "part", "part": v}
        if k in ("sentence", "line") and v.isdigit():
            return {"kind": k, k: int(v)}
    return None


def derive_topic_anchor(seg: dict, prev_seg: dict | None = None) -> dict | None:
    """Derive a native walkthrough-player topicAnchor from a segment's own target fields
    (or the preceding segment if the student segment carries no target)."""
    for cand in (seg, prev_seg):
        if not cand:
            continue
        eref = cand.get("elementRef")
        if isinstance(eref, dict) and eref.get("card"):
            if eref.get("line") is not None:
                return {"kind": "line", "card": str(eref["card"]), "line": int(eref["line"])}
            return {"kind": "card", "card": str(eref["card"])}
        target_id = cand.get("domId") or cand.get("element")
        if target_id:
            return {"kind": "part", "part": str(target_id)}
        if cand.get("paragraphId"):
            return {"kind": "sentence", "sentence": 0}
    return None


def audit_or_sync(repo: Path, apply: bool = False) -> tuple[int, list[str], int]:
    """Return (checked_sidecars, missing_slug_msgs, updated_segments)."""
    checked = 0
    errors: list[str] = []
    updated_segs = 0
    for sc_p in sorted(repo.glob("podcasts/*-walkthrough-sidecar.json")):
        slug = sc_p.name.replace("-walkthrough-sidecar.json", "")
        sp_p = repo / "podcasts" / f"{slug}-walkthrough-script.json"
        if not sp_p.exists():
            continue
        checked += 1
        sc = json.loads(sc_p.read_text(encoding="utf-8"))
        sp = json.loads(sp_p.read_text(encoding="utf-8"))
        units = iter_script_units(sp)
        segs = sc.get("segments") or []
        stu_indices = [
            i for i, u in enumerate(units)
            if (u.get("speaker") or "").strip().lower() not in ("", "narrator", "helio")
        ]
        if not stu_indices:
            continue
        if len(units) != len(segs):
            # Fallback: check if sidecar already has >= len(stu_indices) student speakers
            sc_stu = sum(
                1 for s in segs
                if (s.get("speaker") or "").strip().lower() not in ("", "narrator", "helio")
            )
            if sc_stu < len(stu_indices):
                errors.append(
                    f"SPEAKER-SYNC-1 {slug}: script has {len(stu_indices)} student units ({len(units)} total) "
                    f"but sidecar has {sc_stu} ({len(segs)} total) — counts differ, manual sync required."
                )
            continue

        file_missing = 0
        file_changed = False
        for idx in stu_indices:
            u = units[idx]
            seg = segs[idx]
            cur_sp = (seg.get("speaker") or "").strip().lower()
            if cur_sp in ("", "narrator", "helio"):
                file_missing += 1
                if apply:
                    seg["speaker"] = "student"
                    file_changed = True
                    updated_segs += 1
            ta = parse_about(u.get("about") or u.get("topicAnchor"))
            if not ta and not seg.get("topicAnchor"):
                prev_seg = segs[idx - 1] if idx > 0 else None
                ta = derive_topic_anchor(seg, prev_seg)
            if ta and not seg.get("topicAnchor"):
                if apply:
                    seg["topicAnchor"] = ta
                    file_changed = True
                    updated_segs += 1
                else:
                    file_missing += 1
        if file_missing and not apply:
            errors.append(
                f"SPEAKER-SYNC-1 {slug}: {file_missing} second-narrator script unit(s) missing `speaker` or `topicAnchor` in sidecar."
            )
        if apply and file_changed:
            sc_p.write_text(json.dumps(sc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return checked, errors, updated_segs


def main() -> None:
    ap = argparse.ArgumentParser(description="Check or sync second-narrator speaker fields from scripts to sidecars.")
    ap.add_argument("--repo", default=".", help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write missing speaker/topicAnchor fields into sidecars")
    ap.add_argument("--check", action="store_true", help="Fail with exit 1 if any sidecar is missing speaker fields")
    args = ap.parse_args()

    repo = Path(args.repo).resolve()
    checked, errors, updated = audit_or_sync(repo, apply=args.apply)
    if args.apply:
        print(f"[APPLIED] checked={checked} sidecars, updated_segments={updated}, remaining_errors={len(errors)}")
    else:
        print(f"[CHECK] checked={checked} sidecars, missing_speaker_errors={len(errors)}")
    for e in errors:
        print("  ERROR:", e)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
