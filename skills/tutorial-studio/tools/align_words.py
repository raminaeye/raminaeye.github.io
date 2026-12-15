#!/usr/bin/env python3
"""Word-timing adapter for build_sidecar.py.

Supports three sources behind one interface:
1. Faster-whisper / WhisperX / TTS JSON word timestamps:
   [{"word": "...", "start": 0.12, "end": 0.45}, ...] (or per-segment dict)
2. Existing sidecar segment durations + proportional word-length estimation
   (explicitly flagged timing_source="estimated" so callers never confuse it
   with measured audio word timestamps).
"""
import difflib
import re
from typing import Dict, List, Optional, Tuple

TAG_RE = re.compile(r"\[\[(part|term|line|step):([^\]]+)\]\]")
WORD_RE = re.compile(r"[A-Za-z0-9']+")


def strip_tags(text: str) -> str:
    """Remove [[kind:id]] inline marker tags cleanly for TTS or plain display."""
    return re.sub(r"\s{2,}", " ", TAG_RE.sub("", text)).strip()


def extract_tagged_words(text: str) -> Tuple[List[str], List[Dict]]:
    """Parse inline [[kind:id]] tags and return (clean_words, events).

    Each event is {"kind": ..., "id": ..., "word_index": idx} where word_index
    is the 0-based index of the word immediately following the tag.
    """
    events: List[Dict] = []
    words: List[str] = []
    pos = 0
    pending: List[Tuple[str, str]] = []

    for m in TAG_RE.finditer(text):
        before = text[pos:m.start()]
        for w in before.split():
            if pending:
                for k, v in pending:
                    events.append({"kind": k, "id": v, "word_index": len(words)})
                pending = []
            words.append(w)
        pending.append((m.group(1), m.group(2).strip()))
        pos = m.end()

    tail = text[pos:]
    for w in tail.split():
        if pending:
            for k, v in pending:
                events.append({"kind": k, "id": v, "word_index": len(words)})
            pending = []
        words.append(w)

    # If a tag sat at the very end with no following word, attach to last word
    if pending:
        idx = max(0, len(words) - 1)
        for k, v in pending:
            events.append({"kind": k, "id": v, "word_index": idx})

    return words, events


def _norm(w: str) -> str:
    m = WORD_RE.findall(w.lower())
    return "".join(m)


def align_words_to_timings(
    transcript_words: List[str],
    measured_words: Optional[List[Dict]],
    duration_seconds: float,
) -> Tuple[List[float], List[int], str]:
    """Return (word_start_times, interpolated_indices, timing_source).

    When measured_words is provided (list of {"word", "start", "end"} relative to
    segment start), aligns transcript_words via SequenceMatcher and linearly
    interpolates unmatched words between their nearest matched neighbors.
    Otherwise falls back to character-weighted proportional estimation across
    duration_seconds (flagged as timing_source="estimated").
    """
    n = len(transcript_words)
    if n == 0:
        return [], [], "empty"

    if not measured_words:
        weights = [max(2, len(_norm(w)) + 1) for w in transcript_words]
        total_w = float(sum(weights))
        usable = max(0.2, duration_seconds - 0.15)
        t = 0.08
        starts = []
        for w in weights:
            starts.append(round(t, 2))
            t += usable * (w / total_w)
        return starts, list(range(n)), "estimated"

    t_norm = [_norm(w) for w in transcript_words]
    m_norm = [_norm(mw.get("word", "")) for mw in measured_words]
    sm = difflib.SequenceMatcher(None, t_norm, m_norm, autojunk=False)
    matched: Dict[int, float] = {}
    for i, j, size in sm.get_matching_blocks():
        for k in range(size):
            matched[i + k] = float(measured_words[j + k].get("start", 0.0))

    starts = [0.0] * n
    interp_indices: List[int] = []
    known = sorted(matched.keys())
    if not known:
        return align_words_to_timings(transcript_words, None, duration_seconds)

    for idx in range(n):
        if idx in matched:
            starts[idx] = round(max(0.0, matched[idx]), 2)
        else:
            interp_indices.append(idx)
            prev_k = [k for k in known if k < idx]
            next_k = [k for k in known if k > idx]
            if prev_k and next_k:
                p, q = prev_k[-1], next_k[0]
                frac = (idx - p) / float(q - p)
                starts[idx] = round(matched[p] + frac * (matched[q] - matched[p]), 2)
            elif prev_k:
                p = prev_k[-1]
                rem = max(0.05, duration_seconds - matched[p])
                frac = (idx - p) / float(max(1, n - p))
                starts[idx] = round(matched[p] + frac * rem, 2)
            else:
                q = next_k[0]
                frac = idx / float(max(1, q))
                starts[idx] = round(frac * matched[q], 2)

    return starts, interp_indices, "measured"
