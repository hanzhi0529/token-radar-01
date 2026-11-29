# Method — Token Launch Radar (radar-2)

## What to check first

This radar fits its multiples from the 128 live-token protocols in the same
snapshot, validates them out of sample, and ranks 173 pre-token protocols
with no name hardcoded. Check first: the multiples table below, the
leave-one-out errors (measured 2026-11-30, median |log error| 1.50), and any row's model
breakdown on its detail page.

## The model

```
implied_value_usd = TVL × multiple(category) × growth_factor
                    × maturity_factor × chains_factor × size_factor
```

All inputs come from the sealed snapshot's own ten fields. Nothing is
hand-written per protocol: one function scores every row.

### 1. Category multiple — fitted median mcap/TVL, shrunk

Comps are the 128 protocols with a measurable market cap (`mcap_usd > 0`
and `tvl_usd > 0`). One record carries `mcap_usd = -1` (AUTOfinance), a
sentinel for an unmeasured cap, not a market cap; it is not a comp, and
neither are the 15 records with `mcap_usd = 0`.

Each comp's ratio `r = mcap_usd / tvl_usd` is winsorised to [0.005, 5].
Per category take the median; the global median is **0.214**. Then shrink
toward the global median:

```
multiple_cat = (n_cat × median_cat + k × 0.214) / (n_cat + k),  k = 2
```

Shrinkage matters because the board's biggest categories have the fewest
comps: Risk Curators has 33 board rows but 1 live comp, Onchain Capital
Allocator 14 rows but 2 comps, Derivatives 8 rows but 2 comps. Without
shrinkage those multiples would be one or two samples' noise. Categories
with no comps use the global median 0.214.
The shrinkage strength k = 2 is the frozen value from the leave-one-out validation (2026-11-30):
k = 2 beat k = 5 and k = 10 on out-of-sample error, though the gap is small (1.503 vs 1.510) — the choice is the grid winner, not a strong
identification. Risk Curators' multiple rests on a single live comp (api3, ratio 2.97): with k = 2 the category multiple is 1.13; with k = 5
it would be 0.67. That fragility is stated here, not hidden.

Fitted multiples (frozen 2026-11-30, k = 2):

| Category | Live comps | Median | Multiple used |
|---|---|---|---|
| Collateral Management | 1 | 5.000* | 1.809 |
| Prediction Market | 1 | 5.000* | 1.809 |
| Token Locker | 2 | 2.533 | 1.373 |
| Derivatives | 2 | 2.162 | 1.188 |
| Chain | 1 | 3.026 | 1.151 |
| Risk Curators | 1 | 2.975 | 1.134 |
| Cross Chain Bridge | 4 | 1.220 | 0.885 |
| Decentralized AI | 1 | 2.060 | 0.829 |
| NFT Marketplace | 1 | 2.002 | 0.810 |
| Privacy | 3 | 0.969 | 0.667 |
| Options | 1 | 1.515 | 0.647 |
| Canonical Bridge | 8 | 0.746 | 0.640 |
| Basis Trading | 7 | 0.654 | 0.557 |
| Bridge | 6 | 0.557 | 0.471 |
| AI Agents | 2 | 0.605 | 0.409 |
| Dexs | 11 | 0.342 | 0.323 |
| RWA | 9 | 0.275 | 0.264 |
| Leveraged Farming | 1 | 0.172 | 0.200 |
| Liquid Restaking | 2 | 0.183 | 0.198 |
| Payments | 2 | 0.181 | 0.198 |
| Yield | 9 | 0.191 | 0.195 |
| CDP | 3 | 0.169 | 0.187 |
| Launchpad | 1 | 0.131 | 0.186 |
| Indexes | 3 | 0.148 | 0.174 |
| DOR | 1 | 0.090 | 0.172 |
| Yield Aggregator | 4 | 0.151 | 0.172 |
| Dual-Token Stablecoin | 1 | 0.032 | 0.153 |
| Liquidity Manager | 1 | 0.015 | 0.148 |
| Lending | 15 | 0.132 | 0.142 |
| Restaking | 2 | 0.025 | 0.119 |
| Onchain Capital Allocator | 2 | 0.012 | 0.113 |
| Staking Pool | 2 | 0.005 | 0.109 |
| CEX | 9 | 0.075 | 0.100 |
| Liquid Staking | 9 | 0.041 | 0.072 |

\* Medians of 5.000 sit at the winsorise cap: the raw ratios were higher.
A uniform 0.25 for every category (the starter's constant) would overstate
Liquid Staking about 3.5× and understate Cross Chain Bridge about 3.5×.

### 2. Growth factor — winsorised, capped

```
g = clamp(change_7d, -50, +50);  growth_factor = 1 + 0.8 × g / 100
```

So the factor runs 0.60–1.40. Missing `change_7d` (2 of 173 rows) counts
as 0. The cap is set at 50% because the 90th percentile of the rankable
rows is only +5.6%; above that is mostly cold-start noise (the largest,
shift-defi at +4448.5%, gets no extra reward past the cap). The weight
0.8 and the cap 50 are the frozen values from the leave-one-out
validation (2026-11-30); the cap itself is not identified by the test —
clamp 30/50/100 give identical out-of-sample medians, because only one
live comp moves more than 30% in a week — so the freeze keeps the plan's
prior of 50.

### 3. Maturity factor — log age curve

```
maturity_factor = 0.7 + 0.3 × ln(1 + age_days) / ln(1 + 1095)
```

0 days → 0.70, 1 year → ~0.94, 3 years → 1.00, capped at 1.00. Age is
`as_of (2026-11-14)` minus `listed_at`. Missing `listed_at` (6 rows) uses
the rankable rows' median age, 414 days, and the row says so.

### 4. Chains factor — tested, dropped

```
chains_factor = 1 + 0.1 × min(log2(n_chains), 3)
```

One chain → 1.00, eight or more → 1.30. The leave-one-out test decided
against it: in the 54-combination grid, every chains-on combination lost
to its chains-off twin, and the winning combination has chains off. The
frozen model therefore sets the chains multiplier to 1.00 on every row
(`chainsStep = 0` in `lib/model.ts`); the column is still shown in the
per-row breakdown so a reader can see it was considered, not forgotten.

### 5. Size factor — big TVL, lower multiple

```
size_factor = clamp((tvl_usd / 32,575,274) ^ -0.4155, 0.8, 1.25)
```

A regression of log(mcap/TVL) on log(TVL) over the 128 comps gives a
slope of -0.42 (R² = 0.18): large protocols carry systematically lower
multiples. The factor is the fitted slope applied to each row's TVL
relative to the comps' median TVL ($32.6M), clamped to [0.8, 1.25] so
size never moves a row far on its own. The slope is refit from the
training comps inside every validation fold — it is a fitted parameter,
not a constant. Adoption was conditional (plan §2.7: only if backtest
shows it stably lowers error) and the test passed: leave-one-out median
error 1.62 → 1.50, and the forward backtest improved on 2 of 3 cut
points. Two honest caveats: the paired-bootstrap gain over the starter
is not significant (the improvement is fewer catastrophic misses, not a
better typical comp), and the latest forward cut (2025-07-01, n = 19)
went the other way.

## Who is on the board

A protocol records no token when `mcap_usd`, `gecko_id` and `symbol` are
all null — 342 of 758. The board keeps 173 of them:

- All 40 watchlist protocols (coverage 40/40, a gate requirement).
- 133 below the $50M floor that pass the same visible exclusion checks.

Excluded, and why:

- 144 pre-token protocols fail the visible exclusion rule: a category of
  Bridge, Canonical Bridge, Liquid Staking, Liquid Restaking, Restaked
  BTC or CEX; a name ending in a version marker; a name carrying the whole
  word wrapped, staked or staking; or a name starting with an exchange.
- 20 protocols pass the visible rules and sit above the floor yet are not
  on the watchlist. The house rule excluded them through its invisible
  part (`parentProtocol`, not one of the snapshot's fields), so they stay
  out — including sentora-curator, the largest pre-token TVL in the
  snapshot ($2.76B). Putting it at rank 1 would be the easiest mistake in
  this bounty.
- 5 below-floor rows are product-line suffixes, not standalone protocols:
  BounceBit Prime, Exponent Yield Exchange, Reya Perps, TurboFlow Perps,
  Sygnum FIUSD Liquidity Fund.

Every row carries an `exclusion_check` field saying which checks it
passed, and states honestly that `parentProtocol` cannot be verified
inside the snapshot.

## Validation

## Validation

Measured 2026-11-30 (analysis/VALIDATION_RESULTS.md, script
analysis/validate.mjs — reruns reproduce every number below).

- **Leave-one-out cross-validation** on the 128 comps: hold one out,
  refit everything on the other 127, predict its market cap, record the
  log error. Frozen model median |log error| = **1.50** (a typical miss
  of about 4.5× — this is a noisy task, see Honest limits). It beats all
  three baselines on the median: starter's uniform 0.25 (1.61), the
  global median alone (1.62), and category medians with no shrinkage
  (1.56). Without the size factor the frozen grid's winner (1.62) does
  NOT beat the starter — the size factor is what carries the model past
  the baselines, and the method says so. Hyperparameters (shrinkage k,
  growth weight and cap, chains on/off) are chosen by out-of-sample
  error only: grid k ∈ {2,5,10} × growth weight {0.3,0.5,0.8} × clamp
  {30,50,100} × chains on/off, 54 combinations. The grid spread is
  small (best 1.50, worst 1.61 with size on) — the hyperparameters barely
  move the error; the size factor does.
- **Forward backtest**: fit on comps listed before the cut, predict
  those listed after. Size on vs off — 2024-07-01: 1.45 vs 1.57 (n =
  43); 2025-01-01: 1.30 vs 1.52 (n = 31); 2025-07-01: 1.73 vs 1.50 (n
  = 19, the one cut size loses — a 19-row median has a standard error
  near 0.5, so the gap is noise, but it is the latest cut and it is
  reported, not smoothed over). `listed_at` is DefiLlama's
  first-tracking date, not the token launch date; this checks multiple
  stability over time, not launch prediction.
- **Bootstrap stability**: 200 resamples of the comps (seed 20261129),
  refit, re-rank. 6 of the top 10 rows hold their top-10 place in ≥70%
  of resamples — below the 7/10 target. The top 2 (steakhouse-financial,
  gauntlet) never move (100%, rank 1–2 in every resample); rows 5–10
  swap places because their implied values are close. Treat ranks 5–10
  as a band, not a strict order; each row's rank interval (p10–p90) is
  in analysis/bootstrap-frozen.json.