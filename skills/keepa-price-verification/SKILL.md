---
name: keepa-price-verification
description: Query and verify live Amazon product prices, price history, offer counts, and sales-rank data through the Keepa API without browser scraping.
---

# Keepa Price Verification

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start keepa-price-verification
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack keepa-price-verification <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate keepa-price-verification --set response_json=<product.json> --set target_path=<path>
```

Verify live Amazon product pricing, historical price baselines, and deal quality through the Keepa API when direct browser access hits automated-agent blocks or a tracker requires API-backed coverage.

## When to Use
- Amazon serves an automated-access block page and you need a verified current Amazon price.
- You need historical Amazon price series to evaluate whether a deal is genuine.
- A price or sale tracker requires reliable Amazon lane coverage without HTML scraping.

## Setup and Token Cost Model
1. Obtain a paid Keepa API key from `https://keepa.com/#!api` (monthly plans scale by tokens refilled per minute).
2. Read the API key from the `$KEEPA_API_KEY` environment variable. Never hardcode, echo, or commit a real API key in source files, logs, or chat.
3. Account for exact per-product token costs before calling:
   - **Base lookup:** `1` token per ASIN.
   - **With `offers` parameter (replaces base cost):** `6` tokens per found offer page (up to `10` offers per page), with a `5`-token minimum when retrieval succeeds on a product with zero offers.
   - **Freshness override (`update=0`):** adds `1` extra token when Keepa's last update is under `1` hour old.

## Product Price Lookup
```http
GET https://api.keepa.com/product?key=$KEEPA_API_KEY&domain=1&asin={ASIN1,ASIN2,...}&history=1
```
- **Marketplace `domain` codes:** `1`=US, `2`=GB, `3`=DE, `4`=FR, `5`=JP, `6`=CA, `8`=IT, `9`=ES, `10`=IN, `11`=MX.
- **Batching:** up to `100` comma-separated ASINs per request.
- **`history=1`:** includes the `csv` price-history arrays in the response.
- **`offers`:** integer `20` to `100` specifying how many offers to retrieve per product; omit unless offer-level seller details are required.

## Reading the Response
Each entry in the `csv` array stores flat alternating `[keepa_minute, price, keepa_minute, price, ...]` pairs:
- **Timestamps:** Keepa minutes elapsed since `2011-01-01` UTC; convert to UTC before reporting.
- **Prices:** integers in the marketplace's smallest currency unit (cents for USD).
- **Out-of-stock sentinel:** `-1` means out of stock or no active offer at that timestamp, never a real price.

| Series Index | Keepa `CsvType` | Meaning and Baseline Rule |
|---|---|---|
| `csv[0]` | `AMAZON` | Amazon's own retail price; prefer this for the Amazon retail baseline. |
| `csv[1]` | `NEW` | Lowest marketplace new price (including Amazon). Entries on or after `2026-02-23` are landing price (listing + shipping); earlier entries are listing price only. |
| `csv[4]` | `LISTPRICE` | MSRP / manufacturer list price. |
| `csv[8]` | `LIGHTNING_DEAL` | Active Lightning Deal price. |

- **Never mix baselines:** Keep `AMAZON`, `NEW`, `LISTPRICE`, and Buy Box series separate and label which series every reported price came from.

## Quick Current-Price Check
- For the latest price without full historical charting, read the last non-`-1` value in `csv[0]` (Amazon retail) or `csv[1]` (lowest marketplace new).

## Token Budget and Operating Limits
- **Reference budget:** `5` tracked products × `6` checks/day (every `4h`) = `30` tokens/day (`~900` tokens/month base).
- **Offer discipline:** enable `offers` only when deal verification depends on third-party offer pages, since a single found offer page costs `6` tokens for that ASIN.
- **No speculative bulk calls:** Keepa is a metered paid API; smoke-test with `1` ASIN to confirm `$KEEPA_API_KEY` works before wiring recurring schedules.
- **Latency expectation:** Keepa data lags live Amazon changes by minutes to hours; report timestamps alongside prices rather than treating values as instant.
