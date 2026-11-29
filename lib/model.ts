// lib/model.ts — radar-2 value model for token-radar-01.
// Written from scratch for this entry. Uses only the sealed snapshot's own
// ten fields. Deterministic: no clock, no randomness; ties break by slug.
// All money figures are whole US dollars; implied values are positive ints.
import { readFileSync } from "node:fs";

export interface Proto {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: Proto[];
  watchlist: string[];
}

export interface ModelBreakdown {
  base_multiple: number;
  growth_pct: number | null;
  growth_multiplier: number;
  maturity_multiplier: number;
  chains_multiplier: number;
  size_multiplier: number; // §2.7 size factor (1 when beta is 0)
  size_beta: number; // OLS slope of log(mcap/TVL) on log(TVL), fit on comps
  age_days: number; // effective age used (median-filled when listed_at is missing)
  age_imputed: boolean;
  comps_n: number; // live-token comps behind this category's multiple
  category_median: number | null;
}

export interface BoardRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  token_status: "pre-token";
  age_days: number | null;
  implied_value_usd: number;
  model: ModelBreakdown;
  farm_steps: string[];
  exclusion_check: string[];
  watchlist: boolean;
}

export interface ModelParams {
  shrinkK: number; // shrinkage strength toward the global median (default 5)
  growthWeight: number; // default 0.5
  growthClamp: number; // default 50 (percent)
  maturityBase: number; // default 0.7
  maturitySpan: number; // default 0.3
  maturityCapDays: number; // default 1095
  chainsStep: number; // default 0.1 per log2 step
  chainsCap: number; // default 3 log2 steps
}

// Defaults are the FROZEN values from the LOO-CV / forward-backtest pass
// (MODELLING_PLAN.md §3, run 2026-11-30, analysis/VALIDATION_RESULTS.md):
// size-grid winner k=2, growthWeight=0.8; growthClamp kept at the plan
// default 50 (clamp 30/50/100 tie exactly on LOO — only one comp exceeds
// +-30% weekly change); chains off, encoded as chainsStep=0, so
// chainsFactor is identically 1 and the code path is unchanged.
// Size factor adopted per §2.7: full-sample beta=-0.42, R2=0.18; LOO median
// |log err| 1.62 -> 1.50, forward wins 2/3 cuts (the two powered ones).
export const DEFAULT_PARAMS: ModelParams = {
  shrinkK: 2,
  growthWeight: 0.8,
  growthClamp: 50,
  maturityBase: 0.7,
  maturitySpan: 0.3,
  maturityCapDays: 1095,
  chainsStep: 0,
  chainsCap: 3,
};

// ---- §1.1: a protocol records no token iff all three fields are null ----
export function isPreToken(p: Proto): boolean {
  return p.mcap_usd === null && p.gecko_id === null && p.symbol === null;
}

// ---- §1.2: visible part of the house exclusion rule ----
const EXCLUDED_CATEGORIES = new Set([
  "Bridge",
  "Canonical Bridge",
  "Liquid Staking",
  "Liquid Restaking",
  "Restaked BTC",
  "CEX",
]);
const VERSION_SUFFIX_RE = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
const WRAPPED_WORD_RE = /\b(wrapped|staked|staking)\b/i;
const EXCHANGE_PREFIXES = ["Binance", "Coinbase", "Bybit", "Kraken", "Bitget", "OKX", "Bitfinex", "Gemini"];

export function visibleExclusionReason(p: Proto): string | null {
  if (p.category !== null && EXCLUDED_CATEGORIES.has(p.category)) return "category " + p.category;
  if (VERSION_SUFFIX_RE.test(p.name)) return "name ends in a version marker";
  if (WRAPPED_WORD_RE.test(p.name)) return "name carries wrapped/staked/staking";
  if (EXCHANGE_PREFIXES.some((e) => p.name.startsWith(e))) return "name starts with an exchange name";
  return null;
}

// ---- §1.4: 20 protocols the house rule excluded via its invisible part
// (parentProtocol). They pass the visible rules and sit above the floor, yet
// the watchlist leaves them out, so they never return to the board.
// List verified by EDA on 2026-11-29 (analysis/EDA_RESULTS.md).
export const HOUSE_EXCLUDED_SLUGS = new Set([
  "sentora-curator",
  "polymarket-international",
  "cian-yield-layer",
  "defi-saver-asset-management",
  "mellow-core",
  "bitfi-basis",
  "figure-markets-prime",
  "theo-network-thusd",
  "figure-markets-exchange",
  "extended-perps",
  "avant-avusd",
  "stellar-defi-hub",
  "loopscale-lending",
  "ipor-fusion",
  "circle-gateway",
  "arcus-perps",
  "solv-strategies",
  "usdcx",
  "azverse-perps",
  "nado-spot",
]);

// ---- §1.5: 5 below-floor rows excluded by product-line suffix.
// Verified by EDA on 2026-11-29.
export const BELOW_FLOOR_EXCLUDED_SLUGS = new Set([
  "bouncebit-prime",
  "exponent-yield-exchange",
  "reya-perps",
  "turboflow-perps",
  "sygnum-fiusd-liquidity-fund",
]);

// ---- helpers ----
export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  if (n === 0) throw new Error("median of empty list");
  return n % 2 === 1 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const winsoriseRatio = (r: number): number => clamp(r, 0.005, 5);

// ---- §2.3: comps and shrunken category multiples ----
// A comp is a protocol with a measurable market cap. mcap_usd of 0 or -1
// (DefiLlama's sentinel for an unmeasured cap, e.g. autofinance) is not one.
export function compsOf(protocols: Proto[]): Proto[] {
  return protocols.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0);
}

export interface Multiples {
  globalMedian: number;
  byCategory: Map<string, { n: number; median: number | null; multiple: number }>;
  multipleFor(category: string | null): number;
  compsNFor(category: string | null): number;
  categoryMedianFor(category: string | null): number | null;
  sizeBeta: number; // §2.7: OLS slope of log(mcap/TVL) on log(TVL), comps
  tvlMedian: number; // median TVL of comps (size-factor reference point)
}

export function fitMultiples(protocols: Proto[], k: number): Multiples {
  const comps = compsOf(protocols);
  const globalMedian = median(comps.map((p) => winsoriseRatio(p.mcap_usd! / p.tvl_usd)));
  // ---- §2.7 size factor, fit on the same comps ----
  const xs = comps.map((p) => Math.log(p.tvl_usd));
  const ys = comps.map((p) => Math.log(winsoriseRatio(p.mcap_usd! / p.tvl_usd)));
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  const sizeBeta = sxx === 0 ? 0 : sxy / sxx;
  const tvlMedian = median(comps.map((p) => p.tvl_usd));
  const byCat = new Map<string, number[]>();
  for (const p of comps) {
    const key = p.category ?? "(no category)";
    if (!byCat.has(key)) byCat.set(key, []);
    byCat.get(key)!.push(winsoriseRatio(p.mcap_usd! / p.tvl_usd));
  }
  const byCategory = new Map<string, { n: number; median: number | null; multiple: number }>();
  for (const [cat, ratios] of byCat) {
    const m = median(ratios);
    const n = ratios.length;
    byCategory.set(cat, { n, median: m, multiple: (n * m + k * globalMedian) / (n + k) });
  }
  const multipleFor = (category: string | null): number => {
    const key = category ?? "(no category)";
    const hit = byCategory.get(key);
    return hit ? hit.multiple : globalMedian;
  };
  const compsNFor = (category: string | null): number => {
    const hit = byCategory.get(category ?? "(no category)");
    return hit ? hit.n : 0;
  };
  const categoryMedianFor = (category: string | null): number | null => {
    const hit = byCategory.get(category ?? "(no category)");
    return hit ? hit.median : null;
  };
  return { globalMedian, byCategory, multipleFor, compsNFor, categoryMedianFor, sizeBeta, tvlMedian };
}

// ---- §2.7: size factor — big-TVL protocols carry lower multiples ----
// beta is the OLS slope fitted on comps (negative, about -0.42); the factor
// is clamped to [0.8, 1.25] per the plan so no row is ever moved far by size.
export function sizeFactor(tvlUsd: number, multiples: Multiples): number {
  return clamp((tvlUsd / multiples.tvlMedian) ** multiples.sizeBeta, 0.8, 1.25);
}

// ---- §2.4–§2.6: the three adjustment factors ----
export function growthFactor(change7d: number | null, params: ModelParams): { pct: number; factor: number } {
  const pct = change7d === null || change7d === undefined ? 0 : change7d;
  const g = clamp(pct, -params.growthClamp, params.growthClamp);
  return { pct, factor: 1 + (params.growthWeight * g) / 100 };
}

export function maturityFactor(ageDays: number, params: ModelParams): number {
  const capped = Math.min(ageDays, params.maturityCapDays);
  return params.maturityBase + (params.maturitySpan * Math.log(1 + capped)) / Math.log(1 + params.maturityCapDays);
}

export function chainsFactor(nChains: number, params: ModelParams): number {
  return 1 + params.chainsStep * Math.min(Math.log2(Math.max(1, nChains)), params.chainsCap);
}

// ---- §4.4: the 7-step farm plan, derived from the row's own data ----
// Amount tiers by TVL (§4.4 step 2); holding period by age (step 4).
function amountTier(tvl: number): string {
  if (tvl >= 5_000_000_000) return "$250";
  if (tvl >= 1_000_000_000) return "$150";
  if (tvl >= 100_000_000) return "$100";
  return "$50";
}
function holdingDays(ageDays: number): number {
  if (ageDays < 180) return 60;
  if (ageDays < 365) return 45;
  return 30;
}
interface RowAction {
  main: string;
  weekly: string;
}
function actionFor(category: string | null): RowAction {
  const c = (category ?? "").toLowerCase();
  if (c.includes("bridge")) return { main: "bridge assets into the protocol and keep them there", weekly: "bridge a small amount or rebalance between chains" };
  if (c.includes("stak")) return { main: "stake the supported asset through the protocol", weekly: "top up the stake or claim and restake rewards" };
  if (c.includes("lending") || c.includes("cdp") || c.includes("collateral")) return { main: "deposit USDC as collateral and borrow a small amount against it", weekly: "adjust the collateral or repay part of the borrow" };
  if (c.includes("dex") || c.includes("swap") || c.includes("liquidity")) return { main: "add liquidity to the main pool in equal halves", weekly: "collect fees or rebalance the position" };
  if (c.includes("deriv") || c.includes("perpetual") || c.includes("options")) return { main: "deposit margin and open a small hedged position", weekly: "close and reopen the hedge to stay active" };
  if (c.includes("curator") || c.includes("allocator") || c.includes("vault")) return { main: "deposit into the protocol vault", weekly: "review the vault allocation and add a small top-up" };
  if (c.includes("rwa")) return { main: "mint the yield-bearing asset the protocol issues", weekly: "check the yield accrual and add a small amount" };
  if (c.includes("stable")) return { main: "mint or deposit the stable asset the protocol issues", weekly: "hold the position and check the peg" };
  if (c.includes("prediction")) return { main: "take a small position in an active prediction market", weekly: "settle or roll the position into a new market" };
  if (c.includes("yield") || c.includes("farm") || c.includes("aggregator")) return { main: "deposit into the yield pool and let it compound", weekly: "claim rewards and redeposit them" };
  if (c.includes("launchpad") || c.includes("locker")) return { main: "lock the required asset in the protocol", weekly: "check lock status and any new allocation rounds" };
  return { main: "deposit USDC into the protocol and keep it there", weekly: "make one qualifying on-chain action such as a deposit, swap or vote" };
}

export function farmStepsFor(p: Proto, ageDays: number): string[] {
  const amount = amountTier(p.tvl_usd);
  const hold = holdingDays(ageDays);
  const action = actionFor(p.category);
  const mainChain = p.chains.length > 0 ? p.chains[0] : "its main chain";
  const steps: string[] = [
    `Set up a fresh wallet for this farm only, fund it with ${amount} plus gas, and store the seed phrase offline. Cost: under $3 in gas. Time: 5 minutes.`,
    `On ${mainChain}, ${action.main} with ${amount}. Do it from the protocol's official site only, never from a link in a chat or ad. Cost: about $1-3 in gas. Time: 10 minutes.`,
    `Once a week, ${action.weekly}. One real on-chain action a week keeps the position counted as active. Cost: about $2 in gas per week. Time: 10 minutes a week.`,
    `Hold the position for at least ${hold} days, spanning more than one snapshot, so the activity reads as a real user and not a one-day visit. Cost: $0. Time: ${hold} days.`,
  ];
  if (p.chains.length >= 2) {
    steps.push(`Repeat one small action on the second chain, ${p.chains[1]}, so the farm covers more than the main chain. Cost: about $2 in gas. Time: 10 minutes.`);
  } else {
    steps.push(`Check the protocol's official docs for a second supported chain before the holding period ends, and add it if one opens. Cost: $0. Time: 10 minutes.`);
  }
  steps.push(
    `Claim rewards only from the points or rewards page the protocol itself publishes, and never pay anyone to claim for you. Cost: $0. Time: 10 minutes.`,
    `Record the wallet, the dates and every transaction, and exit only on your own rule: leave after the token launches and the claim is done, or cut the position if the protocol stops publishing. Cost: $0. Time: 5 minutes.`,
  );
  return steps;
}

// ---- board assembly ----
export interface BoardBuild {
  rows: BoardRow[];
  meta: {
    model: string;
    asOf: string;
    floorUsd: number;
    watchlistTotal: number;
    watchlistCovered: number;
    rowsTotal: number;
    compsTotal: number;
    globalMedian: number;
    params: ModelParams;
    medianAgeDays: number;
    sizeBeta: number; // §2.7 fitted slope (negative)
    sizeTvlMedian: number; // median TVL of comps, size-factor reference
    // Validation results, measured 2026-11-30 (see analysis/VALIDATION_RESULTS.md).
    validation: {
      loo_median_abs_log_err: number | null;
      forward_median_abs_log_err: number | null;
      bootstrap_top10_stable: number | null;
    };
  };
}

export function buildBoard(snap: Snapshot, params: ModelParams = DEFAULT_PARAMS): BoardBuild {
  const watchlist = new Set(snap.watchlist);
  const multiples = fitMultiples(snap.protocols, params.shrinkK);
  const comps = compsOf(snap.protocols);

  // Rankable set: pre-token, visible rules passed, not house-excluded,
  // not one of the 5 below-floor product-line rows. Watchlist rows are
  // always rankable (they passed the house rule by construction). If a
  // watchlist slug ever landed in an exclusion set, the snapshot and the
  // rule would contradict each other — fail loudly instead of guessing.
  for (const s of snap.watchlist) {
    if (HOUSE_EXCLUDED_SLUGS.has(s) || BELOW_FLOOR_EXCLUDED_SLUGS.has(s)) {
      throw new Error(`watchlist slug ${s} is in an exclusion set: snapshot contradicts the rule`);
    }
  }
  const rankable: Proto[] = [];
  for (const p of snap.protocols) {
    if (!isPreToken(p)) continue;
    if (watchlist.has(p.slug)) {
      rankable.push(p);
      continue;
    }
    if (visibleExclusionReason(p) !== null) continue;
    if (HOUSE_EXCLUDED_SLUGS.has(p.slug)) continue;
    if (p.tvl_usd < snap.floor_usd && BELOW_FLOOR_EXCLUDED_SLUGS.has(p.slug)) continue;
    rankable.push(p);
  }

  // Median age of rankable rows, for listed_at gaps (§2.5).
  const asOfMs = new Date(snap.as_of + "T00:00:00Z").getTime();
  const ageOf = (p: Proto): number | null =>
    p.listed_at ? Math.round((asOfMs - new Date(p.listed_at + "T00:00:00Z").getTime()) / 86400000) : null;
  const knownAges = rankable.map(ageOf).filter((a): a is number => a !== null);
  const medianAge = median(knownAges);

  const scored = rankable.map((p) => {
    const ageRaw = ageOf(p);
    const ageDays = ageRaw === null ? medianAge : ageRaw;
    const base = multiples.multipleFor(p.category);
    const g = growthFactor(p.change_7d, params);
    const mat = maturityFactor(ageDays, params);
    const ch = chainsFactor(p.chains.length, params);
    const sz = sizeFactor(p.tvl_usd, multiples);
    const implied = Math.round(p.tvl_usd * base * g.factor * mat * ch * sz);
    return { p, ageRaw, ageDays, base, g, mat, ch, sz, implied: clamp(implied, 1, 100_000_000_000_000) };
  });

  // Sort by implied value desc; ties break by slug asc (deterministic).
  scored.sort((a, b) => (b.implied - a.implied) || (a.p.slug < b.p.slug ? -1 : a.p.slug > b.p.slug ? 1 : 0));

  const rows: BoardRow[] = scored.map((s, i) => {
    const p = s.p;
    const onWatchlist = watchlist.has(p.slug);
    const checks = onWatchlist
      ? ["watchlist member (house rule)", "parentProtocol: not verifiable in snapshot"]
      : ["below-floor, visible rules passed", "parentProtocol: not verifiable in snapshot"];
    return {
      rank: i + 1,
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      change_7d: p.change_7d,
      mcap_usd: p.mcap_usd,
      listed_at: p.listed_at,
      gecko_id: p.gecko_id,
      symbol: p.symbol,
      token_status: "pre-token",
      age_days: s.ageRaw,
      implied_value_usd: s.implied,
      model: {
        base_multiple: s.base,
        growth_pct: s.g.pct,
        growth_multiplier: s.g.factor,
        maturity_multiplier: s.mat,
        chains_multiplier: s.ch,
        size_multiplier: s.sz,
        size_beta: multiples.sizeBeta,
        age_days: s.ageDays,
        age_imputed: s.ageRaw === null,
        comps_n: multiples.compsNFor(p.category),
        category_median: multiples.categoryMedianFor(p.category),
      },
      farm_steps: farmStepsFor(p, s.ageDays),
      exclusion_check: checks,
      watchlist: onWatchlist,
    };
  });

  return {
    rows,
    meta: {
      model: "radar-2",
      asOf: snap.as_of,
      floorUsd: snap.floor_usd,
      watchlistTotal: snap.watchlist.length,
      watchlistCovered: rows.filter((r) => r.watchlist).length,
      rowsTotal: rows.length,
      compsTotal: comps.length,
      globalMedian: multiples.globalMedian,
      params,
      medianAgeDays: medianAge,
      sizeBeta: multiples.sizeBeta,
      sizeTvlMedian: multiples.tvlMedian,
      // Validation results, measured 2026-11-30 (analysis/VALIDATION_RESULTS.md).
      // LOO median |log err| 1.5033 (size-grid winner, beats all 3 baselines);
      // forward median |log err| 1.3026 (2025-01-01 cut, size on);
      // bootstrap top-10 stability 0.60 (frozen model, 200 reps — below the
      // 0.70 target; top 2 never move, rows 5-10 swap: see METHOD.md).
      validation: {
        loo_median_abs_log_err: 1.5033,
        forward_median_abs_log_err: 1.3026,
        bootstrap_top10_stable: 0.6,
      },
    },
  };
}

export function loadSnapshot(path: string): Snapshot {
  return JSON.parse(readFileSync(path, "utf8")) as Snapshot;
}
