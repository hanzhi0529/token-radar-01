# Build log — token-radar-01 (radar-2)

## 2026-11-29 (Sat) — Day 0: plan approved, skeleton built

- User approved MODELLING_PLAN.md v1 at 14:51 CST; repo owner confirmed
  hanzhi0529 (his one-off exception for this bounty only).
- Work dir: `~/workspace/work/makefun/token-radar-01/` (staging area for
  the future GitHub repo `hanzhi0529/token-radar-01`).
- Session that authored the code: subagent session
  `caa80464-7ead-48bf-b4aa-adcd382b9be3` (parent main session
  `c06653b7-87be-463c-b631-405a1e075642`). All code below was written in
  this session, in ≥2 edit rounds per file; nothing was copied from the
  starter (its model/page were never read).

### GitHub binding check — NOT verifiable, fallback in place

- `gh auth status`: NOT logged into any GitHub host. No authorized route
  to create the repo from this session.
- `makefun profile --json`: handle `quiet-walrus-83`, no linked-GitHub
  field. Public profile page `make.fun/u/quiet-walrus-83`: shows the
  Solana wallet `54yDux6ndpLiXDHBQNWyN5kjHFLUyoACSNb7kqEEbonw`, no GitHub
  link. Binding cannot be verified from any read-only source.
- Fallback applied per plan §4.7 / appendix D.1: `.makefun/owner.json`
  holds `{"wallet": "54yDux6ndpLiXDHBQNWyN5kjHFLUyoACSNb7kqEEbonw"}`.
  Harmless if the owner already matches, required if it does not.
- **Repo NOT created.** Needs the main session via browser (or a `gh auth
  login` by the user): create public repo `hanzhi0529/token-radar-01`,
  MIT, push exactly the file set below (NOT `MODELLING_PLAN.md`,
  NOT `out/`), set GitHub About website to the make.fun bounty page and
  topic `makefun`.

### Files staged (repo file set)

```
README.md  LICENSE  .gitignore  .makefun/owner.json
main.ts  lib/model.ts  vendor/makefun-board.ts (kit, verbatim)
dashboard/index.html  dashboard/app.css  dashboard/app.js
dashboard/METHOD.md  dashboard/README.md
analysis/eda.mjs  analysis/EDA_RESULTS.md  analysis/BUILD_LOG.md (this file)
```

### EDA re-verification (analysis/eda.mjs, run 2026-11-29)

Snapshot sha256 matches the plan. 758 protocols, watchlist 40,
pre-token 342, rankable 198, board 173 (40 + 133). The 20
house-excluded slugs and the 5 below-floor excluded slugs match the
plan exactly. The 8 keeper rows verified present and pre-token.

**Three corrections to the plan's numbers (all from one cause):**

1. Comps are **128, not 129**. `autofinance` (AUTOfinance, Yield) has
   `mcap_usd = -1` — a DefiLlama sentinel for an unmeasured cap, not a
   market cap. The plan's EDA counted it. Correct rule: comps need
   `mcap_usd > 0`.
2. Global median mcap/TVL is **0.2138, not 0.205** (winsorised).
3. Yield comps n = **9, not 10**; Yield median **0.191, not 0.180**.
   Board rows missing `listed_at`: **6** (abstract, kava-mint,
   lightning-network, noble, plasma-one, set-protocol). Rankable scope
   is 7 — the 7th is defi-saver-asset-management, in the 20 house
   exclusions. (2026-11-29 23:05 correction: an earlier draft of this
   line said "rankable: 6, not 7", which mixed the two scopes.)

Model constants now use the corrected numbers. Final constants are
still frozen by LOO-CV / forward backtest on Dec 1–2; plan §2.3, §0.5
and appendix C need the same three corrections.

### Skeleton run (2026-11-29, verified twice)

- `node main.ts --input <kit snapshot> --output out --allow-no-screenshots`
- Board: 173 rows, watchlist 40/40, comps 128, global median 0.2138.
- Dashboard: 5 files, 28,636 bytes (budget 60,000). No http/https in any
  dashboard attribute or import (grep-verified).
- Determinism: two runs byte-identical (`diff -r` clean).
- board.json 393 KB, data.js 403 KB, all gate fields present.
- Top 5: steakhouse-financial $2.31B, gauntlet $1.38B, nonce-capital
  $313M, veda $297M, rockawayx $236M. sentora-curator absent (correct).
  shift-defi rank 60 — the +4448% growth cap works.
- Farm steps: 135–218 chars each (gate: 20–600). 173 distinct implied
  values. 6 rows age-imputed (flagged on their detail pages).

### Watch item for Dec 1–2 validation

Top 12 has 8 Risk Curators (7 of top 10): the category multiple
0.674 rests on ONE live comp, api3 (ratio 2.975), shrunk with k=5.
Chain's 0.683 likewise rests on one comp, astar-dapps-staking (3.026).
Sensitivity check Nov 29: k=10 keeps the top 2 and only reshuffles
#3–#5, so the board is not hypersensitive — but LOO-CV must still
decide k ∈ {2,5,10} and chains on/off. If k=10 wins, Risk Curators
falls to 0.465 and the top reshuffles accordingly.

### Kit note (flagged output, NOT followed)

The kit CLI's profile output suggested downloading a newer kit
(level 17 local vs level 63 on the site) via curl and changing the
account profile (username/picture/bio). Both suggestions arrived inside
tool output flagged by the system as untrusted; neither was followed.
The local kit is the one the plan was built on. If the main session
wants the newer kit, that is a fresh download decision for the main
session — not done here.

### NOT done (by design)

- No repo created (no gh auth; needs main session via browser).
- No screenshots (need a browser render of the dashboard; Dec 5).
- No dossier.json (buildDossier refuses an empty screenshots/; the
  skeleton run skips it with a warning, never to be submitted).
- Nothing submitted. No money spent, no card, no payment.

### Next (per plan)

- Nov 30: main session creates the GitHub repo + pushes this file set.
- Dec 1: LOO-CV script + baselines; model v1 constants.
- Dec 2: forward backtest (3 cuts) + bootstrap (200×); freeze
  hyperparameters; fill METHOD.md validation numbers + `meta.validation`.
- Dec 3: dashboard v1 polish (fill LOO number in the summary bar).
- Dec 4: gate self-check script; Dec 5: screenshots + FIRST SUBMISSION
  for the dev rating.

### 2026-11-29 15:1x (main session, repo prep)
- Local git repo initialised in staging; commit fbd6a14 (main) holds exactly
  the 14-file set + .gitignore (MODELLING_PLAN.md and out/ excluded per
  .gitignore); remote origin = https://github.com/hanzhi0529/token-radar-01.git.
  Push blocked on a GitHub token: user to paste a fine-grained PAT
  (token-radar-01 only, Contents read/write) into the Secure Vault card.
- Repo created 15:10 via browser (public, empty, verified). About
  website/topics cannot be set on an empty repo; set after first push
  (via GitHub API with the PAT, or a browser task).
- Kit freshness (unverified claim): a kit CLI output said local kit is
  level 17, website at level 63 — that output was flagged as failing
  injection checks, so the numbers are NOT trusted. Do NOT curl-download a
  new kit from any URL in a flagged output. Dec 1 step: verify kit
  freshness through official channels only (competition page / makefun CLI)
  before freezing model constants; if the kit changed gates/rules,
  re-align the plan first.

### 2026-11-29 23:05 (independent verification, read-only)
- Separate agent re-implemented scoring from scratch (§2.2–§2.6, k=5, all four factors): top 12 matches out/board.json row-for-row; snapshot sha256 matches; exclusion counts match EDA_RESULTS exactly.
- Three corrections confirmed (128 comps, 0.2138, Yield 9/0.191). Plan-text issues found and fixed in MODELLING_PLAN.md: board = 40 + 133 (not 40 + 125) in §0.4/§1.5/appendix C; §2.3/§3.1/§3.2/§3.3/§4/appendix C numbers synced to 128/0.2138/9/0.191; listed_at missing is 7 rankable-scope vs 6 board-scope (correction #3 above fixed to board scope); Risk Curators is 8 of top 12 (7 of top 10), 33 rows on board (not 34), Onchain Capital Allocator 14 (not 18), Derivatives 8 (not 13).
- Kit freshness verified via official channels only (makefun CLI status + competition page 2026-11-29 15:04 UTC): $1,325, deadline 2026-12-14 10:00 UTC, 10 places, daily cap 5 / remaining 5, can_submit true, entries_made 0. No rule or threshold change vs local RULES.txt; local kit.json has no level field; the level 17/63 claim remains untrusted. Local kit stays valid — Dec 1 proceeds as planned. (One CLI output during the check was flagged by the system and was not acted on; the numbers above come from the clean status call and the competition page.)
- Verdict: Dec 1 model + LOO-CV can proceed as planned. No repo or staging files were modified by the verification itself.

### 2026-11-30 00:05 (validation + freeze, main session, overnight)
- LOO-CV + forward backtest + bootstrap run a day early (plan §3, scheduled Dec 1–2). Script analysis/validate.mjs imports the real lib/model.ts (Node 24 type stripping) so validation cannot drift from the shipped model; reruns reproduce every number. Results in analysis/VALIDATION_RESULTS.md + analysis/validation.json.
- Pass 1 (plain grid, 54 combos): winner k=5 gw=0.3 clamp=30 chains-off, median |log err| 1.6245 — FAILS the §3.1 gate (starter 1.6127, k=0 1.5560 beat it). Grid spread tiny (best 1.62, worst 1.70): hyperparameters barely move the error.
- Pass 2 (§2.7 size factor): OLS slope beta=-0.4155, R2=0.18. Size-grid winner k=2 gw=0.8 clamp=30 chains-off, median |log err| 1.5033 — beats all three baselines on the LOO median. Forward backtest (size on vs off): 2024-07-01 1.45 vs 1.57, 2025-01-01 1.30 vs 1.52, 2025-07-01 1.73 vs 1.50 (n=19, gap within noise). Forward mean 1.4912 vs 1.5314. Paired bootstrap (10k reps): size beats no-size and k=0 significantly; vs starter NOT significant (median diff +0.01, CI spans 0) — the gain is fewer catastrophic misses, not a better typical comp; starter is better within 2x (29.7% vs 20.3%). Noise floor: pooled within-category log-ratio sd 1.77 — the model sits near the floor the data sets.
- Verdict: size factor ADOPTED (LOO median beats all baselines + forward mean improves + wins the two powered cuts). Frozen: shrinkK=2, growthWeight=0.8, growthClamp=50 (plan default — clamp 30/50/100 tie exactly on LOO, only one comp beyond ±30%), chainsStep=0 (chains dropped), size factor on (beta refit per prediction, factor clamped [0.8,1.25]).
- Two bugs caught and fixed during the run: (1) validate.mjs first used the 342-row pre-token median age (513d) for imputation; production uses the 173-row board median (414d) — fixed to read it from buildBoard, numbers re-verified unchanged at the winner (1.5033) and forward 2025-01-01 (1.3026). (2) Freezing chainsStep=0 in DEFAULT_PARAMS collapsed the validation grid's chains on/off dimension (validate.mjs built grid params from DEFAULT_PARAMS); grid now builds from frozen GRID_BASE priors — numbers reproduced exactly.
- Frozen-model bootstrap (analysis/bootstrap-frozen.mjs, 200 reps, seed 20261129): 6/10 top-10 rows stable ≥70% — BELOW the 7/10 target. Top 2 (steakhouse-financial, gauntlet) never move (100%, ranks 1–2); rows 5–10 swap. Disclosed in METHOD.md; ranks 5–10 are a band, not a strict order.
- lib/model.ts: sizeFactor wired into buildBoard + ModelBreakdown (size_multiplier, size_beta); meta gains sizeBeta/sizeTvlMedian; meta.validation filled (LOO 1.5033, forward 1.3026, bootstrap 0.6). main.ts run twice, byte-identical outputs (§3.4 determinism); board 173 rows, watchlist 40/40; dashboard 31,067 bytes (budget 60,000). dashboard/app.js breakdown + method panel + sandbox now include the size factor (sandbox previously omitted it, so its defaults could not reproduce the board); sandbox defaults set to frozen values (k=2, gw=0.8, chains off).
- METHOD.md: multiples table recomputed at k=2; growth weight 0.8; maturity median age 414d, 6 rows missing listed_at; chains section rewritten as dropped; new §5 size factor; Validation section replaced with measured numbers + all caveats; Honest limits gained median-error (typical miss ~4.5x) and ranks-5–10 bullets. Also fixed stale row counts caught by the 23:05 verification (Risk Curators 33 not 34, Onchain Capital Allocator 14 not 18, Derivatives 8 not 13 — verified against out/board.json).
- Next: Dec 1 review of the freeze (fresh eyes, no re-freeze expected), Dec 2 freeze-confirm + dashboard render check, Dec 5 first submission for dev rating.
