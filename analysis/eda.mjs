// EDA re-verification for token-radar-01 (MODELLING_PLAN.md §1–§2).
// Reads ONLY the sealed snapshot's own 10 fields. No network, no writes
// except the printed report (caller redirects to EDA_RESULTS.md).
// Usage: node analysis/eda.mjs [path/to/snapshot.json]
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const SNAP = process.argv[2] ||
  "/home/hatch/workspace/work/makefun/token-radar-01-kit/token-radar-01-kit/input/snapshot.json";
const EXPECTED_SHA = "42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393";

const raw = readFileSync(SNAP);
const sha = createHash("sha256").update(raw).digest("hex");
const snap = JSON.parse(raw.toString("utf8"));
const P = snap.protocols;
const WL = new Set(snap.watchlist);

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  if (n === 0) return null;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
const pct = (xs, q) => {
  const s = [...xs].sort((a, b) => a - b);
  if (!s.length) return null;
  const i = Math.min(s.length - 1, Math.floor(q * s.length));
  return s[i];
};
const isPreToken = (p) => p.mcap_usd === null && p.gecko_id === null && p.symbol === null;
const EXCL_CATS = new Set(["Bridge", "Canonical Bridge", "Liquid Staking", "Liquid Restaking", "Restaked BTC", "CEX"]);
const VERSION_RE = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
const WORD_RE = /\b(wrapped|staked|staking)\b/i;
const EXCHANGES = ["Binance", "Coinbase", "Bybit", "Kraken", "Bitget", "OKX", "Bitfinex", "Gemini"];
const visibleExcluded = (p) => {
  if (EXCL_CATS.has(p.category)) return "category:" + p.category;
  if (VERSION_RE.test(p.name)) return "version-suffix";
  if (WORD_RE.test(p.name)) return "wrapped/staked-word";
  if (EXCHANGES.some((e) => p.name.startsWith(e))) return "exchange-prefix";
  return null;
};

const out = [];
const L = (...a) => out.push(a.join(" "));
L("== snapshot ==");
L("sha256:", sha, sha === EXPECTED_SHA ? "(MATCHES plan)" : "(MISMATCH vs plan!)");
L("as_of:", snap.as_of, "| floor_usd:", snap.floor_usd, "| protocols:", P.length, "| watchlist:", snap.watchlist.length);
L("fields per protocol:", new Set(P.map((p) => Object.keys(p).sort().join(","))).size === 1 ? "10 (uniform)" : "MIXED!");

const pre = P.filter(isPreToken);
const withMcap = P.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0);
const mcapZero = P.filter((p) => p.mcap_usd === 0);
const tokenNoMcap = P.filter((p) => !isPreToken(p) && p.mcap_usd === null);
L("\n== token status ==");
L("pre-token (3 fields null):", pre.length);
L("with mcap > 0:", withMcap.length);
L("mcap_usd == 0:", mcapZero.length);
L("token recorded but mcap null:", tokenNoMcap.length);
L("change_7d missing:", P.filter((p) => p.change_7d === null || p.change_7d === undefined).length);
L("listed_at missing:", P.filter((p) => !p.listed_at).length);
L("category missing:", P.filter((p) => !p.category).length);
const tvls = P.map((p) => p.tvl_usd);
L("TVL min/max:", Math.min(...tvls), Math.max(...tvls));
L("max chains:", Math.max(...P.map((p) => p.chains.length)));

L("\n== rankable after visible exclusion rules (§1.2) ==");
const rankable = [];
const exclReasons = {};
for (const p of pre) {
  const r = visibleExcluded(p);
  if (r) exclReasons[r] = (exclReasons[r] || 0) + 1;
  else rankable.push(p);
}
L("pre-token:", pre.length, "-> rankable:", rankable.length, "-> excluded:", pre.length - rankable.length);
L("exclusion reasons:", JSON.stringify(exclReasons));
const wlRankable = rankable.filter((p) => WL.has(p.slug));
L("watchlist in rankable:", wlRankable.length, "| watchlist NOT rankable:", [...WL].filter((s) => !rankable.some((p) => p.slug === s)).join(",") || "none");
const aboveFloorNonWl = rankable.filter((p) => !WL.has(p.slug) && p.tvl_usd >= snap.floor_usd);
L(">=floor but NOT on watchlist:", aboveFloorNonWl.length);
L("their slugs:", aboveFloorNonWl.map((p) => p.slug).sort().join(", "));
const belowFloor = rankable.filter((p) => !WL.has(p.slug) && p.tvl_usd < snap.floor_usd);
L("below-floor rankable:", belowFloor.length);

L("\n== below-floor name-pattern triage (§1.5) ==");
const SUFFIX_RE = /(Prime|Exchange|Perps|Spot|Gateway|International|Asset Management|Fund)$/i;
const hits = belowFloor.filter((p) => SUFFIX_RE.test(p.name));
L("name-pattern hits:", hits.length);
for (const p of hits) L(" -", p.slug, "|", p.name, "| TVL", p.tvl_usd);
const PRODUCT_SUFFIX = /(Prime|Exchange|Perps|Fund)$/;
const excl5 = hits.filter((p) => PRODUCT_SUFFIX.test(p.name));
const keep8 = hits.filter((p) => !PRODUCT_SUFFIX.test(p.name));
L("EXCLUDE (Prime/Exchange/Perps/Fund):", excl5.map((p) => p.slug).join(", "));
L("KEEP (Vaults/Earn/Curator etc.):", keep8.map((p) => p.slug).join(", "));
const boardN = wlRankable.length + (belowFloor.length - excl5.length);
L("FINAL BOARD:", wlRankable.length, "(watchlist) +", belowFloor.length - excl5.length, "(early) =", boardN);

L("\n== comps & multiples (§2.3) ==");
const comps = P.filter((p) => p.mcap_usd > 0 && p.tvl_usd > 0);
L("comps (mcap>0):", comps.length);
const ratio = (p) => Math.min(5, Math.max(0.005, p.mcap_usd / p.tvl_usd));
L("global median mcap/TVL (winsorised):", median(comps.map(ratio)));
const byCat = {};
for (const p of comps) (byCat[p.category] ??= []).push(ratio(p));
const rows = Object.entries(byCat).map(([c, rs]) => [c, rs.length, median(rs)]).sort((a, b) => b[2] - a[2]);
for (const [c, n, m] of rows) L(`  ${c}: n=${n} median=${m.toFixed(3)}`);

L("\n== age / growth / chains (rankable rows) ==");
const asOf = new Date(snap.as_of + "T00:00:00Z").getTime();
const ages = rankable.map((p) => p.listed_at ? Math.round((asOf - new Date(p.listed_at + "T00:00:00Z").getTime()) / 86400000) : null).filter((x) => x !== null);
L("age_days median/p10/p90/max/missing:", median(ages), pct(ages, 0.1), pct(ages, 0.9), Math.max(...ages), rankable.length - ages.length);
const gs = rankable.map((p) => p.change_7d).filter((x) => x !== null && x !== undefined);
L("change_7d median/p10/p90/min/max/missing:", median(gs), pct(gs, 0.1), pct(gs, 0.9), Math.min(...gs), Math.max(...gs), rankable.length - gs.length);
const maxG = rankable.reduce((a, p) => (p.change_7d ?? -1e9) > (a.change_7d ?? -1e9) ? p : a);
L("max growth row:", maxG.slug, maxG.change_7d, "TVL", maxG.tvl_usd);
const ch = belowFloor.map((p) => p.chains.length);
L("below-floor chains median/p90/max:", median(ch), pct(ch, 0.9), Math.max(...ch));
L("all-protocol max chains:", Math.max(...P.map((p) => p.chains.length)));

console.log(out.join("\n"));
