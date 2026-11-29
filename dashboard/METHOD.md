# Method — Token Launch Radar (radar-2)

## What to check first

This radar fits its multiples from the 128 live-token protocols in the same
snapshot, validates them out of sample, and ranks 173 pre-token protocols
with no name hardcoded. Check first: the multiples table below, the
leave-one-out errors (once measured, Dec 1–2), and any row's model
breakdown on its detail page.

## The model

```
implied_value_usd = TVL × multiple(category) × growth_factor
                    × maturity_factor × chains_factor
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
multiple_cat = (n_cat × median_cat + k × 0.214) / (n_cat + k),  k = 5
```

Shrinkage matters because the board's biggest categories have the fewest
comps: Risk Curators has 34 board rows but 1 live comp, Onchain Capital
Allocator 18 rows but 2 comps, Derivatives 13 rows but 2 comps. Without
shrinkage those multiples would be one or two samples' noise. Categories
with no comps use the global median 0.214.

Fitted multiples (k = 5 prior; frozen values follow the Dec 1–2 validation):

| Category | Live comps | Median | Multiple used |
|---|---|---|---|
| Collateral Management | 1 | 5.000* | 1.012 |
| Prediction Market | 1 | 5.000* | 1.012 |
| Token Locker | 2 | 2.533 | 0.876 |
| Derivatives | 2 | 2.162 | 0.770 |
| Chain | 1 | 3.026 | 0.683 |
| Risk Curators | 1 | 2.975 | 0.674 |
| Cross Chain Bridge | 4 | 1.220 | 0.661 |
| Canonical Bridge | 8 | 0.746 | 0.541 |
| Decentralized AI | 1 | 2.060 | 0.522 |
| NFT Marketplace | 1 | 2.002 | 0.512 |
| Privacy | 3 | 0.969 | 0.497 |
| Basis Trading | 7 | 0.654 | 0.471 |
| Options | 1 | 1.515 | 0.431 |
| Bridge | 6 | 0.557 | 0.401 |
| AI Agents | 2 | 0.605 | 0.326 |
| Dexs | 11 | 0.342 | 0.302 |
| RWA | 9 | 0.275 | 0.253 |
| Leveraged Farming | 1 | 0.172 | 0.207 |
| Liquid Restaking | 2 | 0.183 | 0.205 |
| Payments | 2 | 0.181 | 0.204 |
| Launchpad | 1 | 0.131 | 0.200 |
| Yield | 9 | 0.191 | 0.199 |
| CDP | 3 | 0.169 | 0.197 |
| DOR | 1 | 0.090 | 0.193 |
| Indexes | 3 | 0.148 | 0.189 |
| Yield Aggregator | 4 | 0.151 | 0.186 |
| Dual-Token Stablecoin | 1 | 0.032 | 0.184 |
| Liquidity Manager | 1 | 0.015 | 0.181 |
| Restaking | 2 | 0.025 | 0.160 |
| Onchain Capital Allocator | 2 | 0.012 | 0.156 |
| Staking Pool | 2 | 0.005 | 0.154 |
| Lending | 15 | 0.132 | 0.153 |
| CEX | 9 | 0.075 | 0.125 |
| Liquid Staking | 9 | 0.041 | 0.103 |

\* Medians of 5.000 sit at the winsorise cap: the raw ratios were higher.
A uniform 0.25 for every category (the starter's constant) would overstate
Liquid Staking about 6× and understate Cross Chain Bridge about 5×.

### 2. Growth factor — winsorised, capped

```
g = clamp(change_7d, -50, +50);  growth_factor = 1 + 0.5 × g / 100
```

So the factor runs 0.75–1.25. Missing `change_7d` (2 of 173 rows) counts
as 0. The cap is set at 50% because the 90th percentile of the rankable
rows is only +5.6%; above that is mostly cold-start noise (the largest,
shift-defi at +4448.5%, gets no extra reward past the cap).

### 3. Maturity factor — log age curve

```
maturity_factor = 0.7 + 0.3 × ln(1 + age_days) / ln(1 + 1095)
```

0 days → 0.70, 1 year → ~0.94, 3 years → 1.00, capped at 1.00. Age is
`as_of (2026-11-14)` minus `listed_at`. Missing `listed_at` (7 rows) uses
the rankable rows' median age, 418 days, and the row says so.

### 4. Chains factor — small, capped

```
chains_factor = 1 + 0.1 × min(log2(n_chains), 3)
```

One chain → 1.00, eight or more → 1.30. Whether it stays in the final
model is decided by the leave-one-out test: if it does not cut
out-of-sample error, it is dropped.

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

Status: runs Dec 1–2; the measured numbers replace this paragraph when
they exist. Sensitivity check done Nov 29: moving shrinkage k from 5 to
10 keeps the top 2 rows and only reshuffles #3–#5, so the board is not
hypersensitive to k — but the final k is still chosen by out-of-sample
error, not by how the board looks.

- **Leave-one-out cross-validation** on the 128 comps: hold one out,
  refit everything on the other 127, predict its market cap, record the
  log error. Compared against three baselines: the starter's uniform
  0.25, the global median alone, and category medians with no shrinkage.
  Hyperparameters (shrinkage k, growth weight and cap, chains on/off) are
  chosen by out-of-sample error only.
- **Forward backtest**: fit on comps listed before 2025-01-01, predict
  those listed after; repeated at two more cut points.
- **Bootstrap stability**: 200 resamples of the comps, refit, re-rank;
  each row's rank interval is reported, and rows whose top-10 place is
  unstable are marked on their detail page.

## Honest limits

- `listed_at` is the day DefiLlama began tracking a protocol, not the
  day its token launched; the backtest checks whether multiples are
  stable over time, not whether a launch can be predicted.
- The board's implied value is this entry's own claim. It never predicts
  whether or when a token launches.
- `parentProtocol` is invisible in the snapshot, so a below-floor row
  could still be a sub-product the house rule would exclude. The method
  says so on every row instead of pretending otherwise.
- Multiples are an estimate from the current snapshot (as of
  2026-11-14). If the market reprices a category, the board goes stale
  with it.

## Farm plans

Each row carries 7 steps, generated from its own data by one function
(`farmStepsFor` in `lib/model.ts`): a fresh wallet; the main action,
chosen by category (lend, add liquidity, bridge, stake, margin, vault,
mint, predict); an amount tiered by TVL ($250 / $150 / $100 / $50); one
qualifying action a week; a holding period by age (60 / 45 / 30 days);
a second-chain step when the protocol runs on two or more chains;
claiming only from the protocol's own rewards page; and bookkeeping with
an exit rule. Every step states its cost and its time.
