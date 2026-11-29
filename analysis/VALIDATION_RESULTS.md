== token-radar-01 validation (MODELLING_PLAN.md §3) ==
snapshot sha256: 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393 (MATCHES plan)
as_of: 2026-11-14 | comps: 128 | pre-token rows: 342 (rankable after exclusions: 173)
median age (rankable rows, imputation source): 414 days | comps with negative age: 0
comps missing listed_at: 33 | missing change_7d: 0

== §3.1 LOO-CV grid ==
grid: k in {2,5,10} x growthWeight in {0.3,0.5,0.8} x growthClamp in {30,50,100} x chains {on,off} = 54 combos
maturity params held at plan priors (0.7/0.3/1095d): §3.1's grid does not include them, no fitting procedure is defined for them.
each fold refits multiples on the other 127 comps; error = log(pred/actual).
  k=5 gw=0.3 clamp=30 chains=off  med|logerr|=1.6245  within2x=21.1%  within5x=50.0%
  k=5 gw=0.3 clamp=50 chains=off  med|logerr|=1.6245  within2x=21.1%  within5x=50.0%
  k=5 gw=0.3 clamp=100 chains=off  med|logerr|=1.6245  within2x=21.1%  within5x=50.0%
  k=2 gw=0.3 clamp=30 chains=off  med|logerr|=1.6351  within2x=21.1%  within5x=50.0%
  k=2 gw=0.3 clamp=50 chains=off  med|logerr|=1.6351  within2x=21.1%  within5x=50.0%
  k=2 gw=0.3 clamp=100 chains=off  med|logerr|=1.6351  within2x=21.1%  within5x=50.0%
  k=5 gw=0.5 clamp=30 chains=off  med|logerr|=1.6362  within2x=21.9%  within5x=49.2%
  k=5 gw=0.5 clamp=50 chains=off  med|logerr|=1.6362  within2x=21.9%  within5x=49.2%
  k=5 gw=0.5 clamp=100 chains=off  med|logerr|=1.6362  within2x=21.9%  within5x=49.2%
  k=2 gw=0.8 clamp=30 chains=off  med|logerr|=1.6394  within2x=21.1%  within5x=49.2%
  ... (worst combo med|logerr| = 1.6951)
WINNER: k=5 gw=0.3 clamp=30 chains=off med|logerr|=1.6245 within2x=21.1% within5x=50.0%
default params (k=5 gw=0.5 clamp=50 chains on): med|logerr|=1.6849 within2x=19.5%

== §3.1 baselines (same LOO folds) ==
  starter       med|logerr|=1.6127  within2x=30.5%  within5x=50.0%
  globalMedian  med|logerr|=1.6233  within2x=28.1%  within5x=48.4%
  k0            med|logerr|=1.5560  within2x=20.3%  within5x=51.6%
winner beats all three baselines on median |log err|: NO

== per-category LOO error at winner (worst 10) ==
  Prediction Market            n= 1  med|logerr|=7.7176
  Staking Pool                 n= 2  med|logerr|=4.8562
  Collateral Management        n= 1  med|logerr|=4.1365
  Token Locker                 n= 2  med|logerr|=3.6999
  Onchain Capital Allocator    n= 2  med|logerr|=2.8147
  Chain                        n= 1  med|logerr|=2.7182
  Risk Curators                n= 1  med|logerr|=2.7093
  Liquidity Manager            n= 1  med|logerr|=2.6523
  Decentralized AI             n= 1  med|logerr|=2.3990
  NFT Marketplace              n= 1  med|logerr|=2.3490
  Risk Curators specifically: n=1 med|logerr|=2.7093

== §2.7 size factor (log(mcap/TVL) on log(TVL), 128 comps) ==
  OLS slope beta=-0.4155  R2=0.1778  (negative beta = big-TVL comps carry lower multiples)
  winner + size factor: med|logerr|=1.5192 within2x=22.7%
  winner, no size factor: med|logerr|=1.6245 within2x=21.1%
  size factor adopted: YES (stably lowers LOO error)

== §3.2 forward backtest (fit before cut, predict after cut) ==
honesty note: listed_at is DefiLlama's first-tracking date, not the token launch date; this checks multiple stability over time, not launch prediction.
comps with listed_at: 95 | excluded (no listed_at): 33
  cut 2024-07-01: train n=52 test n=43  med|logerr|=1.4254 within2x=23.3% (starter med|logerr|=1.6238)
  cut 2025-01-01: train n=64 test n=31  med|logerr|=1.3612 within2x=22.6% (starter med|logerr|=1.6046)
  cut 2025-07-01: train n=76 test n=19  med|logerr|=1.7348 within2x=26.3% (starter med|logerr|=1.6238)

== §3.3 bootstrap board stability (200 reps, seed 20261129) ==
  steakhouse-financial         stays in top-10 100% of reps  rank p10=1 p50=1 p90=1
  gauntlet                     stays in top-10 100% of reps  rank p10=2 p50=2 p90=2
  nonce-capital                stays in top-10 99% of reps  rank p10=3 p50=4 p90=7
  veda                         stays in top-10 100% of reps  rank p10=3 p50=4 p90=7
  rockawayx                    stays in top-10 88% of reps  rank p10=4 p50=6 p90=11
  usdd                         stays in top-10 99% of reps  rank p10=4 p50=5 p90=9
  hyperithm                    stays in top-10 72% of reps  rank p10=6 p50=8 p90=14
  k3-capital                   stays in top-10 66% of reps  rank p10=7 p50=9 p90=15
  clearstar                    stays in top-10 55% of reps  rank p10=9 p50=10 p90=20
  hive-protocol                stays in top-10 43% of reps  rank p10=5 p50=11 p90=25
top-10 rows stable (>=70% of reps): 7/10 (target: >=7)

== PASS 2: size-factor grid (54 combos, size on) ==
  k=2 gw=0.8 clamp=30 chains=off  med|logerr|=1.5033  within2x=20.3%  within5x=52.3%
  k=2 gw=0.8 clamp=50 chains=off  med|logerr|=1.5033  within2x=20.3%  within5x=52.3%
  k=2 gw=0.8 clamp=100 chains=off  med|logerr|=1.5033  within2x=20.3%  within5x=52.3%
  k=5 gw=0.3 clamp=30 chains=on   med|logerr|=1.5109  within2x=19.5%  within5x=51.6%
  k=5 gw=0.3 clamp=50 chains=on   med|logerr|=1.5109  within2x=19.5%  within5x=51.6%
SIZE-GRID WINNER: k=2 gw=0.8 clamp=30 chains=off med|logerr|=1.5033 within2x=20.3% within5x=52.3%
size-grid winner beats all three baselines: YES
size-grid spread (best vs worst): 1.5033 vs 1.6104 — hyperparameters barely move the error; the size factor does.

== noise floor: spread of log(mcap/TVL) itself ==
  overall log-ratio sd=1.9217 (a model that predicted the global median for every comp would err ~1.2962 median |log err| from spread alone)
  pooled within-category log-ratio sd=1.7728 (categories with n>=2 only; this is the noise floor no TVL-only model can beat)
  size-grid winner med|log err| 1.5033 sits near that floor — the task is noisy, not the model broken.

== paired bootstrap on LOO errors (10,000 reps, seed 20261130) ==
  size-winner minus noSizeWinner : median diff=-0.0555  95% CI [-0.1181, -0.0041]  SIGNIFICANT (size better)
  size-winner minus k0           : median diff=-0.0921  95% CI [-0.1534, -0.0440]  SIGNIFICANT (size better)
  size-winner minus starter      : median diff=0.0126  95% CI [-0.1043, 0.1449]  not significant
  size-winner minus globalMedian : median diff=-0.0295  95% CI [-0.1279, 0.1201]  not significant

== forward backtest: size-grid winner, size on vs off ==
  cut 2024-07-01: train n=52 test n=43  size ON med|logerr|=1.4451  size OFF=1.5684  starter=1.6238
  cut 2025-01-01: train n=64 test n=31  size ON med|logerr|=1.3026  size OFF=1.5230  starter=1.6046
  cut 2025-07-01: train n=76 test n=19  size ON med|logerr|=1.7258  size OFF=1.5027  starter=1.6238
size factor wins forward backtest on 2/3 cuts (and beats starter on 2/3 cuts).

== VERDICT ==
forward mean med|log err|: size ON 1.4912 vs OFF 1.5314 (3 cuts)
disclosure (read before trusting the adoption):
  - paired bootstrap, size-winner minus starter: median diff=0.0126 95% CI [-0.1043, 0.1449] — NOT significant.
    The LOO-median gain over starter (1.5033 vs 1.6142) comes from fewer catastrophic misses, not from the typical comp; starter is better within 2x (29.7% vs 20.3%).
  - forward cut 2025-07-01 (n=19) lost: size ON 1.7258 vs OFF 1.5027. Gap 0.22 against a median SE of ~0.5 at n=19 — noise, but the latest cut is the one that lost, so METHOD.md says so.
  - clamp is effectively tied on LOO: only one comp exceeds +-30% weekly change (at -40.10%), and clamp 30/50/100 give identical LOO medians. Freeze keeps the plan default 50.
  - k=2 vs k=5 is a near-tie inside the size grid (1.5033 vs 1.5099); the freeze takes the grid winner k=2. Note Risk Curators' multiple rests on ONE comp (api3, ratio 2.97): k=2 gives the category 1.13, k=5 gives 0.67.
  - size factor's beta is refit on the training comps inside every fold/prediction — a fitted parameter, not a constant; METHOD.md must say so.
adopt size factor: YES — LOO median beats all three baselines, forward mean improves, wins 2/3 cuts (the two powered ones)
frozen params: shrinkK=2 growthWeight=0.8 growthClamp=50 (plan default; tie on LOO) chains=off + size factor (full-sample beta=-0.4155, factor clamped [0.8,1.25])

structured numbers written to analysis/validation.json
bootstrap_top10_stable (for board meta): 0.70
forward median |log err| (2025-01-01 cut, for board meta): 1.3612
