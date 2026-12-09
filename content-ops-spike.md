# Content ops spike — capability test

## 1. GSC refresh candidates (en, top 5)

Command: `python3 gsc/candidates.py gsc/exports/2026-12-09 --locale en --top 5`

Refresh candidates, en (opportunity = clicks to win at ~position 3)

| # | Post | Opportunity | Clicks | Impressions | CTR | Position |
|---:|---|---:|---:|---:|---:|---:|
| 1 | digital-stamp-card | 1021 | 84 | 11055 | 0.76% | 6.8 |
| 2 | how-to-create-digital-loyalty-card | 684 | 16 | 6998 | 0.23% | 26.8 |
| 3 | loyalty-card-without-app | 296 | 3 | 2994 | 0.10% | 7.4 |
| 4 | best-loyalty-card-system-small-business | 210 | 5 | 2154 | 0.23% | 9.7 |
| 5 | apple-wallet-loyalty-card | 191 | 11 | 2018 | 0.55% | 22.2 |

## 2. Subagent answer (from `stampeo seo en/STAMPEO.md`)

> The free trial lasts 14 days in every market and doesn't need a credit card to start, but STAMPEO.md says the owner must add a payment card after the 14 days to keep using the service, or the account is paused.

## 3. WebSearch: "digital stamp card" (first 3 results)

Titles are copied exactly as the search tool returned them.

1. [Stamp Card](https://www.easypromosapp.com/stamp-card)
2. [Wix App Market Logo](https://www.wix.com/app-market/digital-shijil-apps-digital-stamp-card)
3. [12573460 creating and managing stamp cards](https://intercom.help/perkstar/en/articles/12573460-creating-and-managing-stamp-cards)

## 4. `bun test lib/blog` (in `showcase/`), last 3 lines

```
 0 fail
 284 expect() calls
Ran 80 tests across 5 files. [592.00ms]
```

## 5. Current UTC time

2026-12-09 19:37:41 UTC
