// Token Launch Radar — radar-2 dashboard logic. Renders window.RADAR (data.js).
// No network: every number comes from the snapshot through main.ts.
(function () {
  var R = window.RADAR;
  if (!R) { document.body.innerHTML = "<p>data.js did not load.</p>"; return; }
  var rows = R.rows, meta = R.meta, multiples = R.multiples, live = R.live;

  function fmtInt(n) { return n.toLocaleString("en-US"); }
  function fmtMoney(n) {
    if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(1) + "M";
    if (n >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
    return "$" + n;
  }
  function fmtPct(x) {
    if (x === null || x === undefined) return "—";
    return (x > 0 ? "+" : "") + x.toFixed(1) + "%";
  }
  function fmtAge(d) {
    if (d === null || d === undefined) return "—";
    if (d < 30) return d + "d";
    if (d < 365) return Math.round(d / 30) + "mo";
    return (d / 365).toFixed(1) + "y";
  }
  function $(id) { return document.getElementById(id); }

  // ---- summary ----
  $("head-meta").textContent =
    "Snapshot as of " + meta.asOf + " · " + meta.rowsTotal + " protocols ranked · model radar-2 · " +
    "watchlist " + meta.watchlistCovered + "/" + meta.watchlistTotal;
  $("stat-coverage").textContent = meta.watchlistCovered + "/" + meta.watchlistTotal;
  $("stat-rows").textContent = meta.rowsTotal;
  $("stat-live").textContent = live.length;
  $("stat-median").textContent = meta.globalMedian.toFixed(3);
  $("stat-loo").textContent = meta.validation && meta.validation.loo_median_abs_log_err ? meta.validation.loo_median_abs_log_err.toFixed(2) : "—";
  $("foot-asof").textContent = meta.asOf;

  // ---- category filter ----
  var cats = [];
  rows.forEach(function (r) { if (r.category && cats.indexOf(r.category) === -1) cats.push(r.category); });
  cats.sort();
  cats.forEach(function (c) {
    var o = document.createElement("option");
    o.value = c; o.textContent = c;
    $("cat").appendChild(o);
  });

  // ---- board ----
  var state = { q: "", cat: "", sort: "rank", wlOnly: false, earlyOnly: false };
  function filtered() {
    var out = rows.filter(function (r) {
      if (state.q && (r.name + " " + r.slug).toLowerCase().indexOf(state.q) === -1) return false;
      if (state.cat && r.category !== state.cat) return false;
      if (state.wlOnly && !r.watchlist) return false;
      if (state.earlyOnly && r.watchlist) return false;
      return true;
    });
    var key = state.sort;
    out.sort(function (a, b) {
      if (key === "implied") return b.implied_value_usd - a.implied_value_usd;
      if (key === "tvl") return b.tvl_usd - a.tvl_usd;
      if (key === "growth") return (b.change_7d || 0) - (a.change_7d || 0);
      if (key === "age") return (b.model.age_days || 0) - (a.model.age_days || 0);
      return a.rank - b.rank;
    });
    return out;
  }
  function renderBoard() {
    var list = filtered();
    $("row-count").textContent = "(" + list.length + " shown)";
    var tb = $("board-body");
    tb.innerHTML = "";
    list.forEach(function (r) {
      var tr = document.createElement("tr");
      if (r.rank <= 3) tr.className = "top3";
      tr.innerHTML =
        "<td>" + r.rank + "</td><td><b>" + esc(r.name) + "</b>" +
        (r.watchlist ? " ★" : "") + "<br><span class='note'>" + esc(r.slug) + "</span></td>" +
        "<td>" + esc(r.category || "—") + "</td><td>" + r.chains.length + "</td>" +
        "<td class='r'>" + fmtMoney(r.tvl_usd) + "</td>" +
        "<td class='r'>" + fmtPct(r.change_7d) + "</td>" +
        "<td class='r'>" + fmtAge(r.model.age_days) + "</td>" +
        "<td class='r'>" + r.model.base_multiple.toFixed(3) + "</td>" +
        "<td class='r'><b>" + fmtMoney(r.implied_value_usd) + "</b></td>";
      tr.addEventListener("click", function () { showDetail(r.slug); });
      tb.appendChild(tr);
    });
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // ---- detail ----
  function showDetail(slug) {
    var r = null;
    rows.forEach(function (x) { if (x.slug === slug) r = x; });
    if (!r) return;
    var m = r.model;
    var why = r.watchlist
      ? "On the house watchlist: above the $50M floor, records no token, and not a wrapped, staked or bridged product of one that trades."
      : "Below the $50M floor, but it records no token and passes the same exclusion checks — an early find, not a watchlist name.";
    var stability = meta.validation && meta.validation.bootstrap_top10_stable !== null && meta.validation.bootstrap_top10_stable !== undefined
      ? "Bootstrap (200 resamples): " + Math.round(meta.validation.bootstrap_top10_stable * 10) + " of the top 10 rows held their top-10 place in at least 70% of resamples (target 7)."
      : "Rank stability (bootstrap, 200 resamples): measured 2026-11-30, see METHOD.md.";
    $("detail").innerHTML =
      "<h2>" + esc(r.name) + " <span class='note'>#" + r.rank + " · " + esc(r.slug) + "</span></h2>" +
      "<p>" + why + "</p>" +
      "<div class='kv'>" +
      "<div><b>Category</b>" + esc(r.category || "—") + "</div>" +
      "<div><b>Chains</b>" + r.chains.map(esc).join(", ") + "</div>" +
      "<div><b>TVL</b>" + fmtMoney(r.tvl_usd) + "</div>" +
      "<div><b>7-day growth</b>" + fmtPct(r.change_7d) + "</div>" +
      "<div><b>Age</b>" + fmtAge(r.age_days) + (m.age_imputed ? " (median-filled)" : "") + "</div>" +
      "<div><b>Implied value</b>" + fmtMoney(r.implied_value_usd) + "</div>" +
      "</div>" +
      "<h3>Model breakdown</h3>" +
      "<div class='breakdown'>" + fmtMoney(r.tvl_usd) + " × " + m.base_multiple.toFixed(3) +
      " (multiple) × " + m.growth_multiplier.toFixed(3) + " (growth) × " +
      m.maturity_multiplier.toFixed(3) + " (maturity) × " + m.chains_multiplier.toFixed(3) +
      " (chains) × " + m.size_multiplier.toFixed(3) +
      " (size) = <b>" + fmtMoney(r.implied_value_usd) + "</b></div>" +
      "<p class='note'>Multiple: " + (m.category_median === null ? "no live comps in this category — global median " + meta.globalMedian.toFixed(3) + " used" : "category median " + m.category_median.toFixed(3) + " from " + m.comps_n + " live comps, shrunk toward the global median " + meta.globalMedian.toFixed(3) + " with k=" + meta.params.shrinkK) + ".</p>" +
      "<h3>Farm plan</h3><ol class='farm'>" +
      r.farm_steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") +
      "</ol>" +
      "<p class='note'>" + stability + "</p>" +
      "<p class='note'>Exclusion checks: " + r.exclusion_check.map(esc).join("; ") + ". " +
      "Token status: records no token (mcap, gecko_id and symbol are all null in the snapshot).</p>";
    $("detail-sec").classList.remove("hidden");
    $("board-sec").classList.add("hidden");
    $("detail-sec").scrollIntoView();
  }
  $("detail-close").addEventListener("click", function () {
    $("detail-sec").classList.add("hidden");
    $("board-sec").classList.remove("hidden");
  });

  // ---- live view ----
  function renderLive() {
    var tb = $("live-body");
    tb.innerHTML = "";
    live.forEach(function (p) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td><b>" + esc(p.name) + "</b><br><span class='note'>" + esc(p.slug) + "</span></td>" +
        "<td>" + esc(p.category || "—") + "</td>" +
        "<td class='r'>" + fmtMoney(p.mcap_usd) + "</td>" +
        "<td class='r'>" + fmtMoney(p.tvl_usd) + "</td>" +
        "<td class='r'>" + p.ratio.toFixed(3) + "</td>";
      tb.appendChild(tr);
    });
  }

  // ---- multiples table ----
  function renderMultiples() {
    var tb = $("multiples-body");
    tb.innerHTML = "";
    multiples.forEach(function (m) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td>" + esc(m.category) + "</td><td class='r'>" + m.n + "</td>" +
        "<td class='r'>" + (m.median === null ? "—" : m.median.toFixed(3)) + "</td>" +
        "<td class='r'><b>" + m.multiple.toFixed(3) + "</b></td>";
      tb.appendChild(tr);
    });
    var g = meta.globalMedian;
    $("method-summary").innerHTML =
      "<p>Implied value = TVL × category multiple × growth factor × maturity factor × chains factor × size factor. " +
      "Multiples are the median mcap/TVL of the live-token comps in each category, shrunk toward the global median " +
      g.toFixed(3) + " (k=" + meta.params.shrinkK + "). Growth is winsorised to ±" + meta.params.growthClamp +
      "% with weight " + meta.params.growthWeight + ". Maturity is a log age curve from " + meta.params.maturityBase +
      " to 1.00 over " + meta.params.maturityCapDays + " days. Chains are 1.00 on every row — the leave-one-out test dropped the chains factor. " +
      "Size multiplies by (TVL / " + fmtMoney(meta.sizeTvlMedian) + ")^" + meta.sizeBeta.toFixed(2) + ", clamped to [0.8, 1.25]. Full text: METHOD.md in this dashboard.</p>" +
      "<p>Validation (measured 2026-11-30): leave-one-out median |log error| " + meta.validation.loo_median_abs_log_err.toFixed(2) +
      " (a typical miss of about 4.5×); forward backtest (2025-01-01 cut) " + meta.validation.forward_median_abs_log_err.toFixed(2) +
      "; bootstrap: " + Math.round(meta.validation.bootstrap_top10_stable * 10) + " of the top 10 rows stable (target 7). " +
      "The multiples are an estimate from the current snapshot, not a prediction that a token will launch.</p>";
  }

  // ---- sandbox: recompute every row from its own factors ----
  function sandbox() {
    var k = parseFloat($("sb-k").value) || 0;
    var gw = parseFloat($("sb-gw").value) || 0;
    var gc = parseFloat($("sb-gc").value) || 50;
    var chOn = $("sb-ch").checked;
    var g = meta.globalMedian;
    var rescored = rows.map(function (r) {
      var m = r.model;
      var base = m.category_median === null ? g : (m.comps_n * m.category_median + k * g) / (m.comps_n + k);
      var gf = 1 + (gw * Math.max(-gc, Math.min(gc, m.growth_pct || 0))) / 100;
      var cf = chOn ? m.chains_multiplier : 1;
      var v = Math.round(r.tvl_usd * base * gf * m.maturity_multiplier * cf * m.size_multiplier);
      return { slug: r.slug, name: r.name, oldRank: r.rank, value: v };
    });
    rescored.sort(function (a, b) { return b.value - a.value || (a.slug < b.slug ? -1 : 1); });
    var html = "<h3>Top 10 under these constants</h3><ol>";
    rescored.slice(0, 10).forEach(function (x, i) {
      var d = x.oldRank - (i + 1);
      html += "<li><b>" + esc(x.name) + "</b> " + fmtMoney(x.value) +
        " <span class='note'>(was #" + x.oldRank + (d > 0 ? ", up " + d : d < 0 ? ", down " + (-d) : ", same") + ")</span></li>";
    });
    $("sandbox-out").innerHTML = html + "</ol>";
  }
  ["sb-k", "sb-gw", "sb-gc", "sb-ch"].forEach(function (id) {
    $(id).addEventListener("input", sandbox);
    $(id).addEventListener("change", sandbox);
  });

  // ---- controls ----
  $("q").addEventListener("input", function () { state.q = $("q").value.trim().toLowerCase(); renderBoard(); });
  $("cat").addEventListener("change", function () { state.cat = $("cat").value; renderBoard(); });
  $("sort").addEventListener("change", function () { state.sort = $("sort").value; renderBoard(); });
  $("wl-only").addEventListener("change", function () { state.wlOnly = $("wl-only").checked; renderBoard(); });
  $("early-only").addEventListener("change", function () { state.earlyOnly = $("early-only").checked; renderBoard(); });
  $("show-live").addEventListener("click", function () {
    $("live-sec").classList.toggle("hidden");
    if (!$("live-sec").classList.contains("hidden")) $("live-sec").scrollIntoView();
  });
  $("show-method").addEventListener("click", function () {
    $("method-sec").classList.toggle("hidden");
    if (!$("method-sec").classList.contains("hidden")) { renderMultiples(); sandbox(); $("method-sec").scrollIntoView(); }
  });

  renderBoard();
  renderLive();
})();
