// 機票比價（桃園—沖繩那霸）
// Reads Muse's daily rows from the Google Sheet「沖繩機票」(tab "data", one row per option),
// plus the older flights/data/YYYY-MM-DD*.json files kept in the repo. Rows from the same query day are merged.
// Each trip (組別 + 去回程日期) gets one table, one row per airline (its cheapest option that day),
// plus a stock-style line chart (stockchart.js) and a table of each airline's total over the last days.
(function () {
  const OWNER = "Rrrhow0711", REPO = "pc-parts-prices", DIR = "/pc-parts-prices/flights/data", MAX_FILES = 400, TREND_DAYS = 10;
  const DAY_RE = /^(\d{4}-\d{2}-\d{2})(-[A-Za-z0-9_-]+)?\.json$/;
  const SHEET_ID = "1G2cj1hAyvK3eGN89RbgTIR42Ljzke9hebjEkgxr-omE", SHEET_TAB = "data";
  const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit`;
  const $ = id => document.getElementById(id);
  const CHARTS = {}; // trip key -> 折線圖資料，畫完表格後交給 StockChart
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const WD = "日一二三四五六";
  const md = d => { const p = String(d).split("-"); return p.length === 3 ? `${+p[1]}/${+p[2]}` : String(d); };
  const mdw = d => { const t = new Date(d + "T00:00:00"); return isNaN(t) ? md(d) : `${md(d)}（${WD[t.getDay()]}）`; };
  const num = v => (v === null || v === undefined || v === "" || !isFinite(Number(String(v).replace(/,/g, "")))) ? null : Number(String(v).replace(/,/g, ""));
  const n0 = n => Math.round(n).toLocaleString("en-US");
  const nt = n => n == null ? "—" : "NT$" + n0(n);

  // Airline from the flight numbers when the file has no "airline" field (Muse's files).
  const CODES = {
    MM: "樂桃", IT: "台灣虎航", FD: "泰亞航", CI: "華航", BR: "長榮", JX: "星宇",
    NU: "日本越洋", VZ: "泰越捷", SL: "泰獅航", JL: "日航", NH: "全日空", GK: "捷星日本",
    AE: "華信", B7: "立榮", "7C": "濟州航空", LJ: "真航空", CX: "國泰", Z2: "菲亞航"
  };
  // Airlines with nonstop Taoyuan–Naha flights; ones missing from the latest query show as 尚未取得.
  const ROUTE = ["樂桃", "台灣虎航", "泰亞航", "泰越捷", "泰獅航", "華航", "長榮", "星宇", "日本越洋"];
  const carrier = f => { const m = String(f || "").trim().match(/^([A-Z0-9]{2})\s?\d/i); return m ? (CODES[m[1].toUpperCase()] || m[1].toUpperCase()) : null; };
  const airlineOf = o => {
    if (o.airline) return String(o.airline);
    const a = carrier(o.out_flight), b = carrier(o.ret_flight);
    if (a && b && a !== b) return `${a}去＋${b}回`;
    return a || b || "未標示";
  };

  function change(now, before) {
    if (before == null || now == null) return '<span class="flat">—</span>';
    const d = now - before;
    if (d === 0) return '<span class="flat">持平</span>';
    return d > 0 ? `<span class="up">+${n0(d)}</span>` : `<span class="down">−${n0(-d)}</span>`;
  }

  function bagCell(o) {
    const part = (kg, mode, a, b) => {
      const k = num(kg), lo = num(a), hi = num(b);
      if (mode === "內含") return k != null ? `含 ${k}kg` : "含托運";
      if (lo == null && hi == null) return k != null ? `${k}kg` : "";
      const fee = lo === hi || hi == null ? n0(lo ?? hi) : lo == null ? n0(hi) : `${n0(lo)}–${n0(hi)}`;
      return `${k != null ? k + "kg " : ""}每人 ${fee}`;
    };
    const out = part(o.out_bag_kg, o.out_bag_mode, o.out_bag_fee_min, o.out_bag_fee_max);
    const ret = part(o.ret_bag_kg, o.ret_bag_mode, o.ret_bag_fee_min, o.ret_bag_fee_max);
    if (!out && !ret) return "—";
    if (out === ret) return out.startsWith("含") ? out : `${out}<br><span class="m">去回各一次</span>`;
    return `去 ${out || "—"}<br>回 ${ret || "—"}`;
  }

  // trips: key -> { group, depart, ret, days: Map(date -> Map(airline -> cheapest option)) }
  function buildTrips(days) {
    const map = new Map();
    for (const day of days) {
      for (const o of day.options || []) {
        const fare = num(o.fare_2pax), total = num(o.total_min) ?? fare;
        if (!o.depart_date || total == null) continue;
        const group = o.group || "主查";
        const key = [group, o.depart_date, o.return_date || ""].join("|");
        if (!map.has(key)) map.set(key, { key, group, depart: o.depart_date, ret: o.return_date || "", days: new Map() });
        const t = map.get(key);
        if (!t.days.has(day.date)) t.days.set(day.date, new Map());
        const air = airlineOf(o), byAir = t.days.get(day.date), cur = byAir.get(air);
        const opt = { ...o, airline: air, total, fare, date: day.date, source: o.source || "" };
        if (!cur || total < cur.total) byAir.set(air, opt);
      }
    }
    const order = g => g === "主查" ? 0 : g === "備選" ? 1 : 2;
    return [...map.values()].sort((x, y) => order(x.group) - order(y.group) || x.group.localeCompare(y.group) || x.depart.localeCompare(y.depart));
  }

  // 每一列後面的小走勢圖：那家航空每天的含托運總價
  function sparkOf(t, dates, air) {
    const multi = new Set(dates.flatMap(d => [...t.days.get(d).keys()])).size > 1;
    return window.StockChart.spark(dates.filter(d => t.days.get(d).has(air)).map(d => ({ date: d, value: t.days.get(d).get(air).total })), multi ? air : "最便宜");
  }

  // Airlines not in the latest query: show the last time they were seen, or 尚未取得.
  function missingRows(t, dates, today) {
    const have = today.map(o => o.airline);
    const covered = a => have.some(h => h.includes(a));
    const earlier = new Map();
    for (const d of dates) for (const [a, o] of t.days.get(d)) if (!have.includes(a)) earlier.set(a, o);
    const rows = [...earlier.values()].sort((x, y) => x.total - y.total).map(o =>
      `<tr class="miss"><td><div class="a">${esc(o.airline)}</div><div class="m">${esc(o.out_flight || "—")} / ${esc(o.ret_flight || "—")}</div></td>
        <td colspan="5" class="m">這次尚未取得。上次 ${md(o.date)} 查到雙人含托運 ${nt(o.total)}</td>
        <td class="sp">${sparkOf(t, dates, o.airline)}</td></tr>`);
    const shown = [...earlier.keys()];
    for (const a of ROUTE) if (!covered(a) && !shown.some(s => s.includes(a)))
      rows.push(`<tr class="miss"><td><div class="a">${esc(a)}</div></td><td colspan="5" class="m">尚未取得</td><td class="sp"><span class="flat">—</span></td></tr>`);
    return rows.join("");
  }

  function tripHTML(t) {
    const dates = [...t.days.keys()].sort();
    const last = dates[dates.length - 1];
    const today = [...t.days.get(last).values()].sort((a, b) => a.total - b.total);
    const prevOf = air => {
      for (let i = dates.length - 2; i >= 0; i--) { const o = t.days.get(dates[i]).get(air); if (o) return o.total; }
      return null;
    };
    const cheapest = today[0], dearest = today[today.length - 1];
    const nights = t.ret ? Math.round((new Date(t.ret) - new Date(t.depart)) / 864e5) : null;
    const head = `<h2>${esc(t.group)}　${mdw(t.depart)} 去${t.ret ? ` — ${mdw(t.ret)} 回` : ""}${nights ? `<span class="m">　${nights + 1} 天 ${nights} 夜</span>` : ""}</h2>`;
    const sum = today.length > 1
      ? `<p class="fsum">${md(last)} 查到 ${today.length} 家航空。最便宜是${esc(cheapest.airline)}，雙人含托運 ${nt(cheapest.total)}；最貴的${esc(dearest.airline)}多 ${n0(dearest.total - cheapest.total)}。</p>`
      : `<p class="fsum">${md(last)} 只有${esc(cheapest.airline)}的資料：雙人含托運 ${nt(cheapest.total)}。</p>`;

    const rows = today.map(o => {
      const tmax = num(o.total_max);
      return `<tr${o === cheapest && today.length > 1 ? ' class="best"' : ""}>
        <td><div class="a">${esc(o.airline)}</div><div class="m">${esc(o.out_flight || "—")} / ${esc(o.ret_flight || "—")}</div></td>
        <td class="t">去 ${esc(o.out_time || "—")}<br>回 ${esc(o.ret_time || "—")}</td>
        <td class="n">${o.fare != null ? n0(o.fare) : "—"}</td>
        <td class="g">${bagCell(o)}</td>
        <td class="n tot">${n0(o.total)}${tmax != null && tmax !== o.total ? `<div class="m">最高 ${n0(tmax)}</div>` : ""}</td>
        <td class="n">${change(o.total, prevOf(o.airline))}</td>
        <td class="sp">${sparkOf(t, dates, o.airline)}</td>
      </tr>`;
    }).join("") + missingRows(t, dates, today);
    const table = `<div class="fscroll"><table class="ftable">
      <thead><tr><th>航空 / 航班</th><th>時間</th><th class="n">票價<br>2人含稅</th><th>托運行李</th><th class="n">含托運<br>2人總價</th><th class="n">比上次</th><th>走勢</th></tr></thead>
      <tbody>${rows}</tbody></table></div>`;

    const notes = today.filter(o => o.note || o.source).map(o => {
      const src = o.source && !String(o.note || "").includes(o.source) ? `來源：${o.source}` : "";
      return `<li><b>${esc(o.airline)}</b>　${esc([o.note, src].filter(Boolean).join("　"))}</li>`;
    }).join("");
    const notesHTML = notes ? `<details class="fnotes"><summary>備註與資料來源</summary><ul>${notes}</ul></details>` : "";

    // Trend: last TREND_DAYS query days, one column per airline seen in that window.
    const tdates = dates.slice(-TREND_DAYS).reverse();
    const airs = [...new Set(tdates.flatMap(d => [...t.days.get(d).keys()]))]
      .sort((a, b) => (t.days.get(last).get(a)?.total ?? 1e12) - (t.days.get(last).get(b)?.total ?? 1e12));
    const trend = tdates.length > 1 ? `<details class="ftrend" open><summary>每天的含托運總價（最近 ${tdates.length} 次查詢）</summary>
      <div class="fscroll"><table class="ftable small"><thead><tr><th>查詢日</th>${airs.map(a => `<th class="n">${esc(a)}</th>`).join("")}</tr></thead><tbody>
      ${tdates.map(d => {
        const row = t.days.get(d), vals = airs.map(a => row.get(a)?.total ?? null), have = vals.filter(v => v != null);
        const lo = have.length > 1 ? Math.min(...have) : null;
        return `<tr><td>${md(d)}</td>${vals.map(v => `<td class="n${v != null && v === lo ? " lo" : ""}">${v == null ? '<span class="flat">—</span>' : n0(v)}</td>`).join("")}</tr>`;
      }).join("")}
      </tbody></table></div></details>` : "";

    // 股票風格折線圖：每天最便宜的含托運總價，再來每家航空一條
    const cheapAt = d => [...t.days.get(d).values()].sort((a, b) => a.total - b.total)[0];
    const chartAirs = [...new Set(dates.flatMap(d => [...t.days.get(d).keys()]))]
      .sort((a, b) => (t.days.get(last).get(a)?.total ?? 1e12) - (t.days.get(last).get(b)?.total ?? 1e12));
    CHARTS[t.key] = [
      { name: "最便宜", points: dates.map(d => { const o = cheapAt(d); return { date: d, value: o.total, note: o.airline }; }) },
      ...(chartAirs.length > 1 ? chartAirs.map(a => ({ name: a, points: dates.filter(d => t.days.get(d).has(a)).map(d => ({ date: d, value: t.days.get(d).get(a).total })) })) : [])
    ];
    const chart = `<div class="stock" data-chart="${esc(t.key)}"></div>`;

    return `<section class="ftrip">${head}${sum}${chart}${table}${notesHTML}${trend}</section>`;
  }

  // The old JSON files are listed in flights/data/index.json and read from this site itself,
  // so the page doesn't depend on GitHub's API (which limits anonymous requests).
  async function listFiles() {
    const res = await fetch(`${DIR}/index.json?t=${Date.now()}`);
    if (!res.ok) throw new Error("讀不到舊資料清單（HTTP " + res.status + "）");
    return (await res.json()).filter(n => DAY_RE.test(n)).map(n => ({ name: n, url: `${DIR}/${n}` }));
  }

  async function readFiles(files) {
    const picked = files.sort((a, b) => a.name.localeCompare(b.name)).slice(-MAX_FILES);
    const got = await Promise.all(picked.map(async f => {
      try {
        const r = await fetch(f.url + (f.url.includes("?") ? "&" : "?") + "t=" + Date.now());
        if (!r.ok) return null;
        const d = await r.json();
        d.date = d.date || f.name.slice(0, 10);
        return d;
      } catch { return null; }
    }));
    const byDate = new Map();
    for (const d of got.filter(Boolean)) {
      if (!byDate.has(d.date)) byDate.set(d.date, { date: d.date, options: [] });
      byDate.get(d.date).options.push(...(d.options || []).map(o => ({ ...o, source: o.source || d.source || "" })));
    }
    return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  // Minimal CSV parser (quoted fields, "" escapes, newlines inside quotes).
  function parseCSV(text) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(f); rows.push(row); row = []; f = "";
      } else f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows;
  }

  // Dates may come back as 2026-12-17, 2026/12/17 or 12/17/2026 depending on the sheet's format.
  function isoDate(v) {
    const t = String(v || "").trim();
    let m = t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
    m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
    return t;
  }

  const NUM_FIELDS = ["fare_2pax", "out_bag_kg", "out_bag_fee_min", "out_bag_fee_max", "ret_bag_kg",
    "ret_bag_fee_min", "ret_bag_fee_max", "total_min", "total_max", "diff_vs_base"];

  // Returns { days, problem }. problem is a short message when the sheet can't be read.
  async function readSheet() {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(SHEET_TAB)}&t=${Date.now()}`;
    let text;
    try {
      const r = await fetch(url);
      if (!r.ok) return { days: [], problem: `讀不到試算表（HTTP ${r.status}）` };
      text = await r.text();
    } catch {
      return { days: [], problem: "讀不到試算表，可能還沒開放檢視" };
    }
    if (/^\s*</.test(text)) return { days: [], problem: "讀不到試算表，可能還沒開放檢視" };
    const rows = parseCSV(text).filter(r => r.some(c => String(c).trim() !== ""));
    if (!rows.length) return { days: [], problem: "試算表是空的" };
    const head = rows[0].map(h => String(h).trim());
    if (!head.includes("date") || !head.includes("group")) return { days: [], problem: "試算表第一列的標題不對（要有 date、group 等欄位）" };
    const byDate = new Map();
    for (const r of rows.slice(1)) {
      const o = {};
      head.forEach((h, i) => { if (h) o[h] = r[i] === undefined ? "" : String(r[i]).trim(); });
      o.date = isoDate(o.date);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) continue;
      o.depart_date = isoDate(o.depart_date); o.return_date = isoDate(o.return_date);
      for (const k of NUM_FIELDS) { const v = num(o[k]); o[k] = v; }
      if (!byDate.has(o.date)) byDate.set(o.date, { date: o.date, options: [] });
      byDate.get(o.date).options.push(o);
    }
    return { days: [...byDate.values()], problem: byDate.size ? "" : "試算表還沒有資料" };
  }

  function mergeDays(...lists) {
    const byDate = new Map();
    for (const d of lists.flat()) {
      if (!byDate.has(d.date)) byDate.set(d.date, { date: d.date, options: [] });
      byDate.get(d.date).options.push(...d.options);
    }
    return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  async function load() {
    let repoProblem = "";
    const [repoDays, sheet] = await Promise.all([
      listFiles().then(readFiles).catch(e => { repoProblem = e.message; return []; }),
      readSheet()
    ]);
    const days = mergeDays(repoDays, sheet.days);
    const notes = [];
    if (sheet.problem) notes.push(esc(sheet.problem) + (repoDays.length ? "。下面先顯示之前存在 GitHub 的資料。" : "。") +
      ` <a href="${SHEET_URL}" target="_blank" rel="noopener">打開試算表</a>`);
    if (repoProblem) notes.push(esc(repoProblem) + "，所以沒有顯示 12/17 以前的資料。");
    const notice = $("f-sheet");
    notice.hidden = !notes.length;
    notice.innerHTML = notes.join("<br>");
    const lastDate = days.length ? days[days.length - 1].date : "—";
    $("f-sub").textContent = `最新查詢 ${lastDate} · 已記錄 ${days.length} 天 · 金額為新台幣`;
    const trips = buildTrips(days);
    $("f-groups").innerHTML = trips.length ? trips.map(tripHTML).join("") : '<p class="sub">還沒有可以顯示的機票資料。</p>';
    $("f-groups").querySelectorAll("[data-chart]").forEach(el => window.StockChart.mount(el, CHARTS[el.dataset.chart], { prefix: "NT$" }));
  }

  let started = false;
  window.FlightsView = {
    show() {
      if (started) return;
      started = true;
      load().catch(e => { $("f-sub").innerHTML = '<span class="err">資料讀取失敗：' + esc(e.message) + "</span>"; });
    }
  };
})();

window.FlightsView.show();
