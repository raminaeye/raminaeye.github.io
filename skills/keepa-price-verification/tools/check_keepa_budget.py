#!/usr/bin/env python3
"""check_keepa_budget.py: Keepa token-cost calculator, response parser, and key guard.

Stdlib-only helper for keepa-price-verification:
  - Computes exact per-call and monthly token cost (1 base, max(5, 6*pages) with offers, +1 update=0).
  - Parses Keepa product JSON: converts Keepa minutes (since 2011-01-01 UTC) to ISO-8601 UTC,
    filters -1 out-of-stock sentinels, and keeps AMAZON / NEW / LISTPRICE / LIGHTNING_DEAL separate.
  - Scans a file or directory for hardcoded Keepa API keys.

Usage:
  python3 skills/keepa-price-verification/tools/check_keepa_budget.py --budget --asins 5 --checks-per-day 6
  python3 skills/keepa-price-verification/tools/check_keepa_budget.py --parse product.json
  python3 skills/keepa-price-verification/tools/check_keepa_budget.py --scan-secrets path/to/file.py
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

KEEPA_EPOCH = dt.datetime(2011, 1, 1, tzinfo=dt.timezone.utc)
LANDING_PRICE_CUTOFF = dt.datetime(2026, 2, 23, tzinfo=dt.timezone.utc)
SERIES = {
    0: "AMAZON",
    1: "NEW",
    4: "LISTPRICE",
    8: "LIGHTNING_DEAL",
}
HARDCODED_KEY_RE = re.compile(
    r"api\.keepa\.com/[^\s\"']*?[?&]key=(?!\$KEEPA_API_KEY|\$\{KEEPA_API_KEY\}|<|\{)[A-Za-z0-9_-]{12,}"
)


def keepa_min_to_utc(minutes: int) -> dt.datetime:
    return KEEPA_EPOCH + dt.timedelta(minutes=int(minutes))


def compute_budget(asins: int, offers_pages: int = 0, update_zero: bool = False, checks_per_day: int = 1) -> dict:
    if not 1 <= asins <= 100:
        raise ValueError(f"KEEPA-1: asins must be 1..100 per batch (got {asins}).")
    if offers_pages < 0:
        raise ValueError("KEEPA-1: offers_pages cannot be negative.")
    if checks_per_day < 1:
        raise ValueError("KEEPA-1: checks_per_day must be >= 1.")
    per_asin = max(5, 6 * offers_pages) if offers_pages > 0 else 1
    if update_zero:
        per_asin += 1
    per_call = per_asin * asins
    per_day = per_call * checks_per_day
    per_month = per_day * 30
    return {
        "asins": asins,
        "per_asin_tokens": per_asin,
        "per_call_tokens": per_call,
        "tokens_per_day": per_day,
        "tokens_per_30d": per_month,
    }


def latest_series_point(csv_arr: list | None) -> dict | None:
    if not csv_arr or len(csv_arr) < 2:
        return None
    for i in range(len(csv_arr) - 2, -1, -2):
        ts_min, raw_price = csv_arr[i], csv_arr[i + 1]
        if raw_price is None or int(raw_price) == -1:
            continue
        when = keepa_min_to_utc(int(ts_min))
        return {
            "utc": when.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "cents": int(raw_price),
            "dollars": round(int(raw_price) / 100.0, 2),
            "landing_price_era": when >= LANDING_PRICE_CUTOFF,
        }
    return None


def parse_response(path: Path) -> tuple[list[dict], list[str]]:
    if not path.is_file():
        return [], [f"KEEPA-2: file not found: {path}"]
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as exc:
        return [], [f"KEEPA-2: invalid JSON ({exc})."]
    products = data.get("products") if isinstance(data, dict) else None
    if products is None and isinstance(data, dict) and "csv" in data:
        products = [data]
    if not isinstance(products, list) or not products:
        return [], ["KEEPA-2: response has no 'products' list."]

    out: list[dict] = []
    errs: list[str] = []
    for idx, prod in enumerate(products, 1):
        asin = prod.get("asin") or f"product_{idx}"
        csv_list = prod.get("csv")
        if not isinstance(csv_list, list):
            errs.append(f"KEEPA-3: {asin} missing 'csv' price-history array (pass history=1).")
            continue
        baselines = {}
        for s_idx, label in SERIES.items():
            arr = csv_list[s_idx] if s_idx < len(csv_list) else None
            pt = latest_series_point(arr)
            if pt is not None:
                if label == "NEW":
                    pt["basis"] = "landing_price" if pt["landing_price_era"] else "listing_only"
                baselines[label] = pt
            else:
                baselines[label] = None
        out.append({"asin": asin, "baselines": baselines})
    return out, errs


def scan_secrets(target: Path) -> list[str]:
    if not target.exists():
        return [f"KEEPA-4: path not found: {target}"]
    files = [target] if target.is_file() else sorted(p for p in target.rglob("*") if p.is_file())
    errs: list[str] = []
    for f in files:
        try:
            text = f.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        if HARDCODED_KEY_RE.search(text):
            errs.append(f"KEEPA-4: hardcoded Keepa API key found in {f}; use $KEEPA_API_KEY env var.")
    return errs


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Keepa token calculator, CSV response parser, and API-key guard.")
    ap.add_argument("--budget", action="store_true", help="Compute Keepa token budget")
    ap.add_argument("--asins", type=int, default=1, help="ASIN count per batch (1..100)")
    ap.add_argument("--offers-pages", type=int, default=0, help="Expected offer pages (0 = omit offers)")
    ap.add_argument("--update-zero", action="store_true", help="Include +1 token freshness override")
    ap.add_argument("--checks-per-day", type=int, default=1, help="Daily polling checks")
    ap.add_argument("--parse", type=str, default=None, help="Parse a Keepa product JSON file")
    ap.add_argument("--scan-secrets", type=str, default=None, help="Scan file/dir for hardcoded Keepa keys")
    args = ap.parse_args(argv)

    if not args.budget and not args.parse and not args.scan_secrets:
        ap.error("Pass --budget, --parse <file.json>, or --scan-secrets <path>.")

    errs: list[str] = []
    if args.budget:
        try:
            res = compute_budget(args.asins, args.offers_pages, args.update_zero, args.checks_per_day)
            print(json.dumps(res, indent=2))
        except ValueError as exc:
            errs.append(str(exc))
    if args.parse:
        parsed, perrs = parse_response(Path(args.parse))
        errs.extend(perrs)
        if parsed:
            print(json.dumps(parsed, indent=2))
    if args.scan_secrets:
        errs.extend(scan_secrets(Path(args.scan_secrets)))

    if errs:
        print(f"FAIL ({len(errs)} error(s)):")
        for e in errs:
            print(f"  - {e}")
        return 1
    print("PASS: Keepa check succeeded.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
