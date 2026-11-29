# Token Launch Radar — radar-2

[![make.fun](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/hanzhi0529/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/hanzhi0529/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01)

Entry for the make.fun **token-radar-01** bounty: build the best token
launch radar. $1,325 USDC in escrow, deadline 2026-12-14 18:00 CST,
results 2026-12-28.

## What it does

`main.ts` (Node 22, standard library only, no network) reads the sealed
DefiLlama snapshot at `/input/snapshot.json` — 758 protocols at or above
$5M TVL, as of 2026-11-14 — and writes:

- `board.json`: 173 pre-token protocols ranked by implied launch value,
  all 40 watchlist protocols covered, each with a 7-step farm plan.
- `data.js`: the same board for the dashboard page.
- `dashboard/`: the page itself (board, detail view per protocol, live
  tokens apart, method panel, model sandbox).
- `screenshots/`: the board, a detail view, a filtered view.
- `dossier.json`: built with `buildDossier` from `vendor/makefun-board.ts`.

## The model (radar-2)

```
implied_value_usd = TVL × multiple(category) × growth_factor
                    × maturity_factor × chains_factor
```

- **Multiple**: the median mcap/TVL of the live-token comps in each
  category (128 comps), shrunk toward the global median 0.214 with k=5.
  A uniform 0.25 for every category would overstate Liquid Staking ~6×
  and understate Cross Chain Bridge ~5×.
- **Growth**: 7-day TVL change winsorised to ±50%, weight 0.5.
- **Maturity**: a log age curve from 0.70 to 1.00 over 3 years.
- **Chains**: +0.1 per log2 step, capped at 1.30.

Full method, fitted multiples, validation and limits:
`dashboard/METHOD.md`.

## Run it

```sh
node main.ts --input /path/to/snapshot.json --output out
```

Run it twice: both runs must write identical bytes. The run refuses to
write a dossier until the three screenshots exist (pass
`--allow-no-screenshots` only for a skeleton run — never submit that).

## Layout

```
main.ts                  entrypoint
lib/model.ts             radar-2 model, exclusion rules, farm plans
vendor/makefun-board.ts  kit library, byte for byte the scorer's copy
dashboard/               index.html, app.css, app.js, METHOD.md, README.md
screenshots/             1-board.jpg, 2-detail.jpg, 3-filtered.jpg
analysis/                EDA, leave-one-out CV, backtest, bootstrap, build log
```

## License

MIT — see LICENSE.
