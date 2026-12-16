#!/usr/bin/env python3
"""Part-based audio diff, deterministic stitching, and surgical MP3 splicing for walkthroughs.

Subcommands:
  diff   <slug> --cache <dir>                      List only units whose text/voice hash changed vs cache
  stitch <slug> --cache <dir> --out-mp3 <mp3>      Stitch cached unit WAVs with 12ms fades, gaps, and -16 LUFS loudnorm
  splice <slug> --in-mp3 <in> --sidecar <sc> ...   Cut or replace segment ranges in an existing MP3 and shift sidecar times

Requires Python 3 stdlib + ffmpeg/ffprobe on PATH (only when executing stitch/splice).
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import wave

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, TOOLS_DIR)
from align_words import strip_tags

GAP_SAME_SPEAKER = 0.35
GAP_SPEAKER_SWITCH = 0.45
GAP_SECTION_BREAK = 0.85


def _flatten_units(script: dict):
    units = []
    if "sections" in script:
        for si, s in enumerate(script["sections"]):
            for u in s.get("units", []):
                uu = dict(u)
                uu.setdefault("section_index", si)
                units.append(uu)
    else:
        units = list(script.get("units", []))
    return units


def unit_hash(u: dict) -> str:
    spk = "student" if (u.get("speaker") in ("questioner", "student")) else "narrator"
    clean = " ".join(strip_tags(u.get("spoken") or u.get("text") or "").split())
    return hashlib.sha256(f"{spk}|{clean}".encode("utf-8")).hexdigest()


def wav_duration(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def shift_sidecar_for_edit(sidecar: dict, seg_start_idx: int, seg_end_idx: int, new_dur: float) -> dict:
    """Pure function: cut (new_dur == 0) or replace segments[seg_start_idx..seg_end_idx] (inclusive)
    and shift all downstream startSeconds by delta = new_dur - old_span."""
    import copy
    out = copy.deepcopy(sidecar)
    segs = out.get("segments", [])
    if seg_start_idx < 0 or seg_end_idx >= len(segs) or seg_start_idx > seg_end_idx:
        raise ValueError(f"Invalid segment range {seg_start_idx}..{seg_end_idx} for {len(segs)} segments")

    t0 = float(segs[seg_start_idx]["startSeconds"])
    t1 = float(segs[seg_end_idx]["startSeconds"]) + float(segs[seg_end_idx]["durationSeconds"])
    old_span = max(0.0, t1 - t0)
    delta = round(new_dur - old_span, 3)

    if new_dur <= 0.0:
        # Cut segments completely
        new_segs = segs[:seg_start_idx] + segs[seg_end_idx + 1:]
        for s in new_segs[seg_start_idx:]:
            s["startSeconds"] = round(max(0.0, float(s["startSeconds"]) + delta), 3)
    else:
        # Replace single segment (or collapse range into seg_start_idx) with new_dur
        rep = copy.deepcopy(segs[seg_start_idx])
        rep["durationSeconds"] = round(new_dur, 3)
        new_segs = segs[:seg_start_idx] + [rep] + segs[seg_end_idx + 1:]
        for s in new_segs[seg_start_idx + 1:]:
            s["startSeconds"] = round(max(0.0, float(s["startSeconds"]) + delta), 3)

    out["segments"] = new_segs
    out["totalSeconds"] = round(max(0.0, float(out.get("totalSeconds", 0.0)) + delta), 3)
    return out


def cmd_diff(args):
    repo = os.path.abspath(args.repo)
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    sp = args.script or os.path.join(repo, "podcasts", f"{slug}-walkthrough-script.json")
    units = _flatten_units(json.load(open(sp, encoding="utf-8")))
    mf_path = os.path.join(args.cache, "parts-manifest.json")
    mf = json.load(open(mf_path, encoding="utf-8")) if os.path.isfile(mf_path) else {"units": {}}

    need = []
    cached = 0
    for idx, u in enumerate(units):
        h = unit_hash(u)
        prev = mf.get("units", {}).get(str(idx), {})
        wav_p = os.path.join(args.cache, f"u{idx:04d}.wav")
        if prev.get("textSha256") == h and os.path.isfile(wav_p):
            cached += 1
        else:
            reason = "missing" if not os.path.isfile(wav_p) else "changed"
            need.append((idx, reason, h[:10]))

    print(f"stitch_audio diff {slug}: {cached}/{len(units)} cached, {len(need)} to synthesize")
    for idx, reason, h in need[:40]:
        print(f"  u{idx:04d} ({reason}, hash={h})")
    if len(need) > 40:
        print(f"  ... ({len(need) - 40} more)")


def cmd_stitch(args):
    repo = os.path.abspath(args.repo)
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    sp = args.script or os.path.join(repo, "podcasts", f"{slug}-walkthrough-script.json")
    units = _flatten_units(json.load(open(sp, encoding="utf-8")))

    missing = [i for i in range(len(units)) if not os.path.isfile(os.path.join(args.cache, f"u{i:04d}.wav"))]
    if missing:
        print(f"ERROR: {len(missing)} unit WAV(s) missing in {args.cache}: {missing[:10]}", file=sys.stderr)
        sys.exit(2)

    cursor = 0.0
    seg_meta = []
    manifest_units = {}
    with tempfile.TemporaryDirectory(prefix=f"wt-stitch-{slug}-") as tmp:
        concat_list = os.path.join(tmp, "concat.txt")
        lines = []
        for idx, u in enumerate(units):
            wav_in = os.path.join(args.cache, f"u{idx:04d}.wav")
            dur = wav_duration(wav_in)
            # 12ms fade-in/out on every clip to prevent clicks at stitch seams
            faded = os.path.join(tmp, f"f{idx:04d}.wav")
            fade_out_st = max(0.0, dur - 0.012)
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_in,
                 "-af", f"afade=t=in:st=0:d=0.012,afade=t=out:st={fade_out_st:.3f}:d=0.012",
                 "-ar", "24000", "-ac", "1", faded],
                check=True,
            )
            lines.append(f"file '{faded}'\n")
            seg_meta.append({"unitIndex": idx, "startSeconds": round(cursor, 3), "durationSeconds": round(dur, 3)})
            manifest_units[str(idx)] = {"textSha256": unit_hash(u), "durationSeconds": round(dur, 3), "wav": f"u{idx:04d}.wav"}
            cursor += dur

            if idx + 1 < len(units):
                nxt = units[idx + 1]
                if nxt.get("section_index") != u.get("section_index"):
                    gap = GAP_SECTION_BREAK
                elif (nxt.get("speaker") == "student") != (u.get("speaker") == "student"):
                    gap = GAP_SPEAKER_SWITCH
                else:
                    gap = GAP_SAME_SPEAKER
                sil = os.path.join(tmp, f"g{idx:04d}.wav")
                subprocess.run(
                    ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                     "-t", f"{gap:.3f}", sil],
                    check=True,
                )
                lines.append(f"file '{sil}'\n")
                cursor += gap

        open(concat_list, "w", encoding="utf-8").writelines(lines)
        os.makedirs(os.path.dirname(os.path.abspath(args.out_mp3)), exist_ok=True)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", concat_list,
             "-af", "loudnorm=I=-16:TP=-1.0:LRA=11", "-ar", "24000", "-ac", "1", "-b:a", "96k", args.out_mp3],
            check=True,
        )

    with open(os.path.join(args.cache, "parts-manifest.json"), "w", encoding="utf-8") as f:
        json.dump({"slug": slug, "units": manifest_units}, f, indent=2)
    if args.out_segments:
        with open(args.out_segments, "w", encoding="utf-8") as f:
            json.dump({"slug": slug, "totalSeconds": round(cursor, 3), "segments": seg_meta}, f, indent=2)
    print(f"Stitched {len(units)} units -> {args.out_mp3} ({cursor:.1f}s, -16 LUFS, 96k mono 24kHz)")


def cmd_splice(args):
    sc = json.load(open(args.sidecar, encoding="utf-8"))
    segs = sc.get("segments", [])
    if args.cut:
        m = args.cut.split("-")
        s0, s1 = int(m[0]), int(m[-1])
        rep_wav = None
    elif args.replace:
        idx_s, rep_wav = args.replace.split("=", 1)
        s0 = s1 = int(idx_s)
    else:
        print("ERROR: provide --cut A-B or --replace IDX=clip.wav", file=sys.stderr)
        sys.exit(2)

    t0 = float(segs[s0]["startSeconds"])
    t1 = float(segs[s1]["startSeconds"]) + float(segs[s1]["durationSeconds"])
    with tempfile.TemporaryDirectory(prefix="wt-splice-") as tmp:
        pre = os.path.join(tmp, "pre.wav")
        post = os.path.join(tmp, "post.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", args.in_mp3, "-t", f"{t0:.3f}", "-ar", "24000", "-ac", "1", pre], check=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t1:.3f}", "-i", args.in_mp3, "-ar", "24000", "-ac", "1", post], check=True)
        parts = [pre]
        new_dur = 0.0
        if rep_wav:
            norm_rep = os.path.join(tmp, "rep.wav")
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", rep_wav,
                 "-af", "loudnorm=I=-16:TP=-1.0:LRA=11,afade=t=in:st=0:d=0.015",
                 "-ar", "24000", "-ac", "1", norm_rep],
                check=True,
            )
            new_dur = wav_duration(norm_rep)
            parts.append(norm_rep)
        parts.append(post)
        clist = os.path.join(tmp, "c.txt")
        open(clist, "w", encoding="utf-8").writelines(f"file '{p}'\n" for p in parts)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", clist,
             "-ar", "24000", "-ac", "1", "-b:a", "96k", args.out_mp3],
            check=True,
        )

    updated = shift_sidecar_for_edit(sc, s0, s1, new_dur)
    with open(args.out_sidecar, "w", encoding="utf-8") as f:
        json.dump(updated, f, indent=2)
    print(f"Spliced segments {s0}..{s1} (new_dur={new_dur:.2f}s) -> {args.out_mp3} & {args.out_sidecar}")


def main():
    ap = argparse.ArgumentParser(description="Part-based audio diff, stitching, and surgical MP3 splicing.")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_diff = sub.add_parser("diff", help="Show which units need synthesis vs cached WAVs")
    p_diff.add_argument("slug")
    p_diff.add_argument("--cache", required=True)
    p_diff.add_argument("--repo", default=os.getcwd())
    p_diff.add_argument("--script", default="")

    p_st = sub.add_parser("stitch", help="Stitch cached unit WAVs into normalized MP3")
    p_st.add_argument("slug")
    p_st.add_argument("--cache", required=True)
    p_st.add_argument("--out-mp3", required=True)
    p_st.add_argument("--out-segments", default="")
    p_st.add_argument("--repo", default=os.getcwd())
    p_st.add_argument("--script", default="")

    p_sp = sub.add_parser("splice", help="Cut or replace segments in an existing MP3 and shift sidecar timestamps")
    p_sp.add_argument("slug")
    p_sp.add_argument("--in-mp3", required=True)
    p_sp.add_argument("--sidecar", required=True)
    p_sp.add_argument("--cut", default="", help="Segment range to remove, e.g. 120-124")
    p_sp.add_argument("--replace", default="", help="Segment to replace, e.g. 104=/tmp/u104.wav")
    p_sp.add_argument("--out-mp3", required=True)
    p_sp.add_argument("--out-sidecar", required=True)

    args = ap.parse_args()
    if args.cmd == "diff":
        cmd_diff(args)
    elif args.cmd == "stitch":
        cmd_stitch(args)
    elif args.cmd == "splice":
        cmd_splice(args)


if __name__ == "__main__":
    main()
