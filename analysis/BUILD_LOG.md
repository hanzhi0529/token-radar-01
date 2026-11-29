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
   Rankable rows missing `listed_at`: **6, not 7**
   (abstract, kava-mint, lightning-network, noble, plasma-one,
   set-protocol).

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

Top 10 is Risk-Curator-heavy (7 of top 12): the category multiple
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
