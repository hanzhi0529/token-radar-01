// Frozen-model bootstrap (MODELLING_PLAN.md §3.3) — rerun AFTER the freeze.
// Uses the frozen DEFAULT_PARAMS (k=2, gw=0.8, chains off, size factor on)
// via the real buildBoard, so the stability numbers describe the board that
// will actually ship. 200 reps, fixed seed 20261129 (same as validate.mjs).
// Usage: node analysis/bootstrap-frozen.mjs [snapshot.json]
// Writes analysis/bootstrap-frozen.json; prints the per-row table.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { loadSnapshot, compsOf, buildBoard, isPreToken, DEFAULT_PARAMS } from "../lib/model.ts";

const SNAP = process.argv[2] ||
  "/home/hatch/workspace/work/makefun/token-radar-01-kit/token-radar-01-kit/input/snapshot.json";
const EXPECTED_SHA = "42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393";
const OUT_JSON = new URL("./bootstrap-frozen.json", import.meta.url).pathname;

const raw = readFileSync(SNAP);
const sha = createHash("sha256").update(raw).digest("hex");
if (sha !== EXPECTED_SHA) throw new Error(`snapshot sha mismatch: ${sha}`);
const snap = loadSnapshot(SNAP);
const P = snap.protocols;
const comps = compsOf(P);
const preTokenRows = P.filter((p) => isPreToken(p));

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

console.log("frozen params:", JSON.stringify(DEFAULT_PARAMS));
const base = buildBoard(snap, DEFAULT_PARAMS);
console.log(`base board: ${base.rows.length} rows, watchlist ${base.meta.watchlistCovered}/${base.meta.watchlistTotal}, globalMedian=${base.meta.globalMedian.toFixed(4)}`);
const top10 = base.rows.slice(0, 10);
console.log("base top-10:", top10.map((r) => `${r.rank}.${r.slug}`).join(" "));

const rng = mulberry32(20261129);
const stayCount = Object.fromEntries(top10.map((r) => [r.slug, 0]));
const rankSamples = Object.fromEntries(top10.map((r) => [r.slug, []]));
for (let rep = 0; rep < 200; rep++) {
  const resampled = [];
  for (let i = 0; i < comps.length; i++) resampled.push(comps[Math.floor(rng() * comps.length)]);
  const b = buildBoard({ ...snap, protocols: [...resampled, ...preTokenRows] }, DEFAULT_PARAMS);
  const topSet = new Set(b.rows.slice(0, 10).map((r) => r.slug));
  for (const r of top10) {
    if (topSet.has(r.slug)) stayCount[r.slug]++;
    const row = b.rows.find((x) => x.slug === r.slug);
    if (row) rankSamples[r.slug].push(row.rank);
  }
}
let stableRows = 0;
const rows = top10.map((r) => {
  const frac = stayCount[r.slug] / 200;
  if (frac >= 0.7) stableRows++;
  const rs = rankSamples[r.slug];
  console.log(`  ${r.slug.padEnd(28)} stays top-10 ${(frac * 100).toFixed(0)}%  rank p10=${q(rs, 0.1)} p50=${q(rs, 0.5)} p90=${q(rs, 0.9)}`);
  return { slug: r.slug, category: r.category, stay_in_top10: frac,
    rank_p10: q(rs, 0.1), rank_p50: q(rs, 0.5), rank_p90: q(rs, 0.9) };
});
console.log(`top-10 rows stable (>=70%): ${stableRows}/10 (target >=7)`);
writeFileSync(OUT_JSON, JSON.stringify({
  frozen_params: DEFAULT_PARAMS,
  reps: 200, seed: 20261129,
  top10_stable_rows: stableRows, top10_stable_frac: stableRows / 10, rows,
}, null, 2) + "\n");
console.log("written to analysis/bootstrap-frozen.json");
