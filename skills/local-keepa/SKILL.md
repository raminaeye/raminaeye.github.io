

# Keepa API Skill

Live Amazon product data, price history, and deal tracking via the Keepa API. Use when Amazon blocks direct browser access (AI-agent block page) and you need real Amazon prices.

## When to use
- Amazon serves the "unauthorized AI agent" block page and you need a product's current Amazon price
- You need Amazon price history for deal detection
- The Sale Tracker needs Amazon lane coverage without scraping

## Setup
1. Get an API key from https://keepa.com/#!api (paid plans, billed monthly; plans differ by tokens generated per minute)
2. Store the key via `credentials.request_api_access` for service `keepa`, never in chat or files
3. Each product lookup costs 1 token per ASIN (base). The `offers` parameter replaces the base cost: 6 tokens per found offer page (up to 10 offers per page), with a 5-token minimum when retrieval succeeds but the product has no offers. Forcing a fresh update with `update=0` can add 1 token when the last update is under an hour old

## Product price lookup
```
GET https://api.keepa.com/product?key={KEY}&domain=1&asin={ASIN1,ASIN2,...}&history=1
```
- `domain=1` is Amazon US. Other domains: 2=GB, 3=DE, 4=FR, 5=JP, 6=CA, 8=IT, 9=ES, 10=IN, 11=MX
- Up to 100 ASINs per call. The `offers` parameter takes a value of 20 to 100: the number of offers to retrieve per product
- `history=1` includes price history CSV data

## Reading the response
The `csv` field holds price history as flat arrays: `[time1, price1, time2, price2, ...]`
- Times are Keepa minutes (minutes since 2011-01-01); convert to UTC
- Prices are in the marketplace's smallest currency unit (cents for USD)
- Price of `-1` means out of stock / no offer at that time, not a real price

CsvType indices that matter:
- `csv[0]` = AMAZON: Amazon's own retail price. Prefer this for the buy-box price.
- `csv[1]` = NEW: lowest marketplace new price (Amazon itself counts as part of the marketplace). Entries on or after 2026-02-23 are the landing price (listing price plus shipping); earlier entries are the listing price only
- `csv[4]` = LISTPRICE: MSRP / list price
- `csv[8]` = LIGHTNING_DEAL: Lightning Deal price

Never mix AMAZON, NEW, LISTPRICE, and Buy Box into one baseline. Label each series separately.

## Quick current-price check
For just the latest price without full history, read the last non-`-1` value in `csv[0]` (Amazon) or `csv[1]` (marketplace new).

## Token budget
- 5 tracked products x 6 checks/day (every 4h) = 30 tokens/day, ~900/month base
- Add `offers` only when deal details matter; one found offer page already costs 6 tokens for that product

## Limits
- This is a paid API. Do not make speculative or bulk calls.
- Start with one ASIN to verify the key works before wiring it into a schedule.
- Keepa data lags real-time by minutes to hours; it is not instant.
Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.
## Available connectors

Use `muse.connector_search` to find the current connector docs before following
recovered instructions.
