# Dashboard — reading guide

## Start here

- **index.html** renders the board from `../data.js` (written by `main.ts`
  from the same board as `board.json`, so the page, the board file and
  the screenshots can never disagree).
- **METHOD.md** is the whole method: the formula, the fitted multiples,
  the validation, and the honest limits. Read it before trusting a rank.
- **app.js** renders, sorts, filters, opens each protocol's detail page
  (model breakdown + 7-step farm plan), shows the 24 live tokens apart,
  and runs the model sandbox (change k, the growth weight or the cap and
  watch the top 10 move).

## What the page shows

1. The board: 173 pre-token protocols by implied value, watchlist rows
   marked with a star. Click a row for its detail page.
2. Live tokens: the 24 biggest already-trading protocols by market cap,
   with their mcap/TVL — the source of every multiple on the board.
3. Method & validation: the formula, the multiples table, the sandbox.

## No network

The page loads no external file: no fonts, no scripts, no images, no
links with an address. It renders from `data.js` alone.
