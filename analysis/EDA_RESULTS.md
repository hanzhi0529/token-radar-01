== snapshot ==
sha256: 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393 (MATCHES plan)
as_of: 2026-11-14 | floor_usd: 50000000 | protocols: 758 | watchlist: 40
fields per protocol: 10 (uniform)

== token status ==
pre-token (3 fields null): 342
with mcap > 0: 128
mcap_usd == 0: 15
token recorded but mcap null: 272
change_7d missing: 4
listed_at missing: 113
category missing: 0
TVL min/max: 5007171 116083653379
max chains: 176

== rankable after visible exclusion rules (§1.2) ==
pre-token: 342 -> rankable: 198 -> excluded: 144
exclusion reasons: {"version-suffix":11,"category:Bridge":28,"category:Canonical Bridge":15,"category:CEX":42,"category:Liquid Staking":38,"wrapped/staked-word":5,"category:Restaked BTC":2,"category:Liquid Restaking":3}
watchlist in rankable: 40 | watchlist NOT rankable: none
>=floor but NOT on watchlist: 20
their slugs: arcus-perps, avant-avusd, azverse-perps, bitfi-basis, cian-yield-layer, circle-gateway, defi-saver-asset-management, extended-perps, figure-markets-exchange, figure-markets-prime, ipor-fusion, loopscale-lending, mellow-core, nado-spot, polymarket-international, sentora-curator, solv-strategies, stellar-defi-hub, theo-network-thusd, usdcx
below-floor rankable: 138

== below-floor name-pattern triage (§1.5) ==
name-pattern hits: 5
 - bouncebit-prime | BounceBit Prime | TVL 11443356
 - exponent-yield-exchange | Exponent Yield Exchange | TVL 45177163
 - reya-perps | Reya Perps | TVL 9800082
 - sygnum-fiusd-liquidity-fund | Sygnum FIUSD Liquidity Fund | TVL 14194453
 - turboflow-perps | TurboFlow Perps | TVL 6664850
EXCLUDE (Prime/Exchange/Perps/Fund): bouncebit-prime, exponent-yield-exchange, reya-perps, sygnum-fiusd-liquidity-fund, turboflow-perps
KEEP (Vaults/Earn/Curator etc.): 
FINAL BOARD: 40 (watchlist) + 133 (early) = 173

== comps & multiples (§2.3) ==
comps (mcap>0): 128
global median mcap/TVL (winsorised): 0.21380325885644053
  Collateral Management: n=1 median=5.000
  Prediction Market: n=1 median=5.000
  Chain: n=1 median=3.026
  Risk Curators: n=1 median=2.975
  Token Locker: n=2 median=2.533
  Derivatives: n=2 median=2.162
  Decentralized AI: n=1 median=2.060
  NFT Marketplace: n=1 median=2.002
  Options: n=1 median=1.515
  Cross Chain Bridge: n=4 median=1.220
  Privacy: n=3 median=0.969
  Canonical Bridge: n=8 median=0.746
  Basis Trading: n=7 median=0.654
  AI Agents: n=2 median=0.605
  Bridge: n=6 median=0.557
  Dexs: n=11 median=0.342
  RWA: n=9 median=0.275
  Yield: n=9 median=0.191
  Liquid Restaking: n=2 median=0.183
  Payments: n=2 median=0.181
  Leveraged Farming: n=1 median=0.172
  CDP: n=3 median=0.169
  Yield Aggregator: n=4 median=0.151
  Indexes: n=3 median=0.148
  Lending: n=15 median=0.132
  Launchpad: n=1 median=0.131
  DOR: n=1 median=0.090
  CEX: n=9 median=0.075
  Liquid Staking: n=9 median=0.041
  Dual-Token Stablecoin: n=1 median=0.032
  Restaking: n=2 median=0.025
  Liquidity Manager: n=1 median=0.015
  Onchain Capital Allocator: n=2 median=0.012
  Staking Pool: n=2 median=0.005

== age / growth / chains (rankable rows) ==
age_days median/p10/p90/max/missing: 418 73 905 1845 7
change_7d median/p10/p90/min/max/missing: -3.7632000000000003 -12.9245 5.645 -72.7093 4448.4747 2
max growth row: shift-defi 4448.4747 TVL 47599147
below-floor chains median/p90/max: 1 5 45
all-protocol max chains: 176

## 复核结论（2026-11-29 15:0x，EDA 脚本实测 vs 方案）

- 快照 sha256 与方案一致；758 协议、40 watchlist、10 字段统一；pre-token 342、rankable 198、board 173（40+133）全部与方案一致。
- 20 只 house-excluded slug 与方案 §1.4 名单一字不差；5 只 below-floor 排除 slug：bouncebit-prime、exponent-yield-exchange、reya-perps、sygnum-fiusd-liquidity-fund、turboflow-perps，与方案 §1.5 一致。
- 8 只保留行全部在快照内且均为 pre-token、below-floor：exponent-strategy-vaults、felix-vaults、perena-vaults、plasma-saving-vaults、ultrayield-vaults、vault-street、hyperbeat-earn、ultrayield-curator。
- **差异 1（comps 数量）**：方案写 comps 129 只，实测 128 只。根因：`autofinance`（AUTOfinance，Yield 类）的 `mcap_usd` 是 **-1**（DefiLlama 的未知市值哨兵值，不是真实市值），方案的 EDA 把它算进了 comps。正确口径：comps 须 `mcap_usd > 0`，即 128 只；`-1` 与 `0` 同按“有 token 记录但无可测市值”处理，不进 comps。连带影响：Yield 类 comps n=10→9。
- **差异 2（全局中位数）**：方案写全局 median mcap/TVL 0.205，实测 winsorised 中位数 **0.2138**（128 只 comps）。Yield 类中位数 0.180→**0.191**。其余品类中位数与方案表一致（方案表只列了 n≥3 的 14 个品类；全表 34 个品类见上）。
- **差异 3**：方案 §0.5 写“有 mcap：144 只”是对的（mcap 非 null 共 144 = 128 个 >0 + 15 个 =0 + 1 个 -1），但“129 只可用 comps”应改为 128 只。
- 结论：模型常数（全局中位数、品类倍数）以本次实测为准，最终值仍由 12-01/02 的 LOO-CV 与前向回测冻结；方案 §2.3、§0.5、附录 C 的 129/0.205/0.180 三处数字待同步修正，不影响时间表。
- 年龄/增长/链数统计与方案完全一致（年龄 median 418、p10 73、p90 905、max 1845、缺失 7；增长 median -3.76%、max +4448.5% shift-defi；below-floor 链数 median 1、p90 5、max 45）。
