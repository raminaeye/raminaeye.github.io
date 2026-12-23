#!/usr/bin/env python3
"""Encrypt a standalone final resume HTML with a passcode into an external AES-256-GCM JSON blob.

Usage (Muse / owner workflow — never commit the output .enc.json to GitHub):
  python3 skills/interactive-resume/tools/encrypt_resume.py \\
    --in ~/Desktop/resume-modern.html \\
    --out /tmp/full-resume.enc.json \\
    --passcode "<CHOSEN_PASSCODE>"

Then:
  1. Upload /tmp/full-resume.enc.json to your external host (e.g. Cloudflare R2 with CORS allowed for https://raminaeye.github.io).
  2. Set `window.FULL_RESUME_CONFIG.encryptedUrl` in `cv.html` to that external URL.
  3. Visitors click "Full Resume" on cv.html and enter the passcode to decrypt & view in memory (no raw file on GitHub).
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import sys
from pathlib import Path


def encrypt_aes_gcm(plaintext: bytes, passcode: str, iterations: int = 250000) -> dict:
    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
        from cryptography.hazmat.primitives import hashes
    except ImportError:
        print(
            "ERROR: 'cryptography' Python package is required (pip install cryptography).",
            file=sys.stderr,
        )
        raise SystemExit(2)

    salt = os.urandom(16)
    iv = os.urandom(12)
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=iterations,
    )
    key = kdf.derive(passcode.encode("utf-8"))
    ct = AESGCM(key).encrypt(iv, plaintext, None)
    return {
        "alg": "AES-256-GCM",
        "kdf": "PBKDF2-SHA256",
        "iterations": iterations,
        "salt": base64.b64encode(salt).decode("ascii"),
        "iv": base64.b64encode(iv).decode("ascii"),
        "ciphertext": base64.b64encode(ct).decode("ascii"),
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Encrypt final resume HTML for passcode-gated viewing.")
    ap.add_argument("--in", dest="src", required=True, help="Input standalone resume HTML path")
    ap.add_argument("--out", dest="dst", required=True, help="Output encrypted JSON blob path (upload off-GitHub)")
    ap.add_argument("--passcode", required=True, help="Passcode required to unlock")
    args = ap.parse_args()

    raw = Path(args.src).read_bytes()
    payload = encrypt_aes_gcm(raw, args.passcode)
    Path(args.dst).write_text(json.dumps(payload), encoding="utf-8")
    print(f"Encrypted {args.src} ({len(raw)} bytes) -> {args.dst} (PBKDF2-SHA256 + AES-256-GCM)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
