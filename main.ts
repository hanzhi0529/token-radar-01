// main.ts — entrypoint for token-radar-01 (program/v1).
// Reads the sealed snapshot, writes the ranked board, the dashboard data,
// copies dashboard/ and screenshots/, and writes dossier.json with
// buildDossier from vendor/makefun-board.ts (the kit's library, byte for
// byte the scorer's own copy). Node 22+, standard library only, no network.
// Deterministic: two runs write identical bytes.
import {
  mkdirSync,
  copyFileSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-board.ts";
import {
  buildBoard,
  loadSnapshot,
  fitMultiples,
  compsOf,
  DEFAULT_PARAMS,
  type BoardRow,
  type Snapshot,
} from "./lib/model.ts";

const DASHBOARD_BUDGET_BYTES = 60000; // self-imposed, plan §4.1
const DOSSIER_MAX_BYTES = 1_500_000; // 1.5 MiB gate cap (approx; exact check is bytes)

interface Args {
  input: string;
  output: string;
  allowNoScreenshots: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = {
    input: "/input/snapshot.json",
    output: process.env.MAKEFUN_OUTPUT_DIR || "/output",
    allowNoScreenshots: false,
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--input" && argv[i + 1]) args.input = argv[++i];
    else if (argv[i] === "--output" && argv[i + 1]) args.output = argv[++i];
    else if (argv[i] === "--allow-no-screenshots") args.allowNoScreenshots = true;
    else throw new Error(`unknown argument: ${argv[i]}`);
  }
  return args;
}

// ---- gate self-checks (plan appendix A, items 2–5) ----
function verifyBoard(rows: BoardRow[], watchlist: string[]): void {
  if (rows.length < 100 || rows.length > 4000) throw new Error(`board rows ${rows.length} outside 100..4000`);
  const seen = new Set<string>();
  let prev = Infinity;
  let allSame = true;
  let firstVal = -1;
  rows.forEach((r, i) => {
    if (r.rank !== i + 1) throw new Error(`rank ${r.rank} at position ${i}`);
    if (seen.has(r.slug)) throw new Error(`duplicate slug ${r.slug}`);
    seen.add(r.slug);
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0 || r.implied_value_usd > 100_000_000_000_000) {
      throw new Error(`bad implied_value_usd for ${r.slug}: ${r.implied_value_usd}`);
    }
    if (r.implied_value_usd > prev) throw new Error(`implied value rises at rank ${r.rank}`);
    prev = r.implied_value_usd;
    if (firstVal === -1) firstVal = r.implied_value_usd;
    else if (r.implied_value_usd !== firstVal) allSame = false;
    if (!r.name) throw new Error(`empty name for ${r.slug}`);
    if (!Array.isArray(r.farm_steps) || r.farm_steps.length < 3 || r.farm_steps.length > 12) {
      throw new Error(`farm_steps count ${r.farm_steps?.length} for ${r.slug}`);
    }
    for (const s of r.farm_steps) {
      const t = s.trim();
      if (t.length < 20 || t.length > 600) throw new Error(`farm step length ${t.length} for ${r.slug}`);
    }
  });
  if (allSame && rows.length >= 2) throw new Error("all implied values are equal: not a ranking");
  const missing = watchlist.filter((s) => !seen.has(s));
  if (missing.length > 0) throw new Error(`watchlist not covered: ${missing.join(", ")}`);
}

function copyDir(src: string, dst: string): number {
  mkdirSync(dst, { recursive: true });
  let bytes = 0;
  for (const entry of readdirSync(src)) {
    const s = join(src, entry);
    const d = join(dst, entry);
    const st = statSync(s);
    if (st.isDirectory()) bytes += copyDir(s, d);
    else if (st.isFile()) {
      copyFileSync(s, d);
      bytes += st.size;
    }
  }
  return bytes;
}

function listFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...listFiles(p));
    else if (st.isFile()) out.push(p);
  }
  return out;
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const repoRoot = fileURLToPath(new URL(".", import.meta.url));
  const outDir = resolve(args.output);
  mkdirSync(outDir, { recursive: true });

  const snap: Snapshot = loadSnapshot(args.input);
  const { rows, meta } = buildBoard(snap, DEFAULT_PARAMS);
  verifyBoard(rows, snap.watchlist);

  // Dashboard byte budget (§4.1): dashboard/ source must stay ≤ 60,000 bytes
  // so the whole of it fits in the dossier's 65,536-byte text.
  const dashSrc = join(repoRoot, "dashboard");
  const dashFiles = listFiles(dashSrc);
  const dashBytes = dashFiles.reduce((n, f) => n + statSync(f).size, 0);
  if (dashBytes > DASHBOARD_BUDGET_BYTES) {
    throw new Error(`dashboard/ source ${dashBytes} bytes exceeds budget ${DASHBOARD_BUDGET_BYTES}`);
  }
  if (dashFiles.length > 400) throw new Error(`dashboard/ has ${dashFiles.length} files, cap is 400`);

  // Live-token view (§1.6): top 24 already-trading protocols by mcap.
  const live = compsOf(snap.protocols)
    .sort((a, b) => b.mcap_usd! - a.mcap_usd!)
    .slice(0, 24)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      mcap_usd: p.mcap_usd,
      tvl_usd: p.tvl_usd,
      ratio: p.mcap_usd! / p.tvl_usd,
    }));

  // Category multiples table for the method panel + sandbox.
  const multiples = fitMultiples(snap.protocols, DEFAULT_PARAMS.shrinkK);
  const multiplesTable = [...multiples.byCategory.entries()]
    .map(([category, v]) => ({ category, n: v.n, median: v.median, multiple: v.multiple }))
    .sort((a, b) => b.multiple - a.multiple);

  const boardJson = JSON.stringify({ rows }, null, 2) + "\n";
  writeFileSync(join(outDir, "board.json"), boardJson);
  const dataJs =
    "window.RADAR = " +
    JSON.stringify({ meta, multiples: multiplesTable, live, rows }, null, 2) +
    ";\n";
  writeFileSync(join(outDir, "data.js"), dataJs);

  copyDir(dashSrc, join(outDir, "dashboard"));

  // Screenshots: copied when present; the dossier needs at least one.
  const shotsSrc = join(repoRoot, "screenshots");
  let shotCount = 0;
  if (existsSync(shotsSrc)) {
    const shots = readdirSync(shotsSrc).filter((f) => {
      const p = join(shotsSrc, f);
      return statSync(p).isFile() && !f.startsWith(".") && /\.(png|jpe?g)$/i.test(f);
    });
    if (shots.length > 0) {
      copyDir(shotsSrc, join(outDir, "screenshots"));
      shotCount = shots.length;
      for (const f of shots) {
        const sz = statSync(join(shotsSrc, f)).size;
        if (sz > 512 * 1024) throw new Error(`screenshot ${f} is ${sz} bytes, cap is 512 KiB`);
      }
      if (shotCount > 4) throw new Error(`screenshots: ${shotCount} files, cap is 4`);
    }
  }

  if (shotCount === 0) {
    if (!args.allowNoScreenshots) {
      throw new Error("screenshots/ holds no images; build the three screenshots first (or pass --allow-no-screenshots for a skeleton run)");
    }
    console.error("WARNING: no screenshots; skipping dossier.json (skeleton run only, never submit this)");
  } else {
    // Write dossier.json with exactly the gate's call, so dossier_matches
    // holds by construction; then rebuild and byte-compare.
    const dossier = buildDossier(outDir, { text_max_bytes: 65536 });
    writeFileSync(join(outDir, "dossier.json"), dossier);
    const rebuilt = buildDossier(outDir, { text_max_bytes: 65536 });
    if (!Buffer.from(dossier).equals(Buffer.from(rebuilt))) {
      throw new Error("dossier.json does not match a rebuild: not deterministic");
    }
    if (dossier.length > DOSSIER_MAX_BYTES) {
      throw new Error(`dossier.json is ${dossier.length} bytes, cap is 1.5 MiB`);
    }
    console.log(`dossier.json: ${dossier.length} bytes`);
  }

  console.log(`board: ${rows.length} rows, watchlist ${meta.watchlistCovered}/${meta.watchlistTotal}`);
  console.log(`comps: ${meta.compsTotal}, global median multiple: ${meta.globalMedian.toFixed(4)}`);
  console.log(`dashboard/: ${dashFiles.length} files, ${dashBytes} bytes (budget ${DASHBOARD_BUDGET_BYTES})`);
  console.log(`top 5: ${rows.slice(0, 5).map((r) => `${r.rank}.${r.slug} $${r.implied_value_usd.toLocaleString("en-US")}`).join(" | ")}`);
  console.log(`wrote ${outDir}`);
}

main();
