// 股票風格折線圖，機票比價和電腦比價共用。
// StockChart.mount(el, series, opts)
//   series: [{ name, points: [{ date: "YYYY-MM-DD", value: Number, note?: String }] }]，第一條是預設
//   一次顯示一條線；多條時上面有按鈕切換（例如 平均 / 各品牌）。
//   漲用紅、跌用綠（台股習慣），線下漸層，起點價虛線，右邊標最新價，滑過或手指拖動出現十字線。
(function () {
  const RANGES = [["1週", 7], ["1個月", 30], ["3個月", 90], ["全部", Infinity]];
  const n0 = n => Math.round(n).toLocaleString("en-US");
  const md = d => { const p = String(d).split("-"); return `${+p[1]}/${+p[2]}`; };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  let uid = 0;

  function niceTicks(min, max, count) {
    const span = max - min || 1, raw = span / count, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) || raw;
    const out = [];
    for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(v);
    return out;
  }

  function changeText(now, base) {
    if (base == null || now == null) return { cls: "flat", txt: "" };
    const d = now - base, pct = base ? Math.abs(d / base * 100).toFixed(1) : "0.0";
    if (d === 0) return { cls: "flat", txt: "持平 0.0%" };
    return d > 0 ? { cls: "up", txt: `▲ ${n0(d)}（${pct}%）` } : { cls: "down", txt: `▼ ${n0(-d)}（${pct}%）` };
  }

  function mount(el, series, opts = {}) {
    series = series.filter(s => s.points && s.points.length);
    if (!series.length) { el.innerHTML = ""; return; }
    const id = ++uid;
    const state = { s: 0, range: Infinity, hover: null };
    const maxLen = Math.max(...series.map(s => s.points.length));
    const ranges = RANGES.filter(([, n]) => n === Infinity || n < maxLen);

    el.classList.add("stock");
    el.innerHTML = `
      <div class="stock-head">
        <div class="stock-now"><span class="stock-v"></span><span class="stock-c"></span></div>
        <div class="stock-d"></div>
      </div>
      ${series.length > 1 ? `<div class="stock-pick" role="toolbar" aria-label="選擇要看的線">${series.map((s, i) =>
        `<button type="button" data-s="${i}" aria-pressed="${i === 0}">${esc(s.name)}</button>`).join("")}</div>` : ""}
      <div class="stock-plot"></div>
      ${ranges.length > 1 ? `<div class="stock-range" role="toolbar" aria-label="時間範圍">${ranges.map(([t, n]) =>
        `<button type="button" data-r="${n}" aria-pressed="${n === Infinity}">${t}</button>`).join("")}</div>` : ""}`;
    const plot = el.querySelector(".stock-plot");

    const visible = () => {
      const pts = series[state.s].points;
      return state.range === Infinity ? pts : pts.slice(-state.range);
    };

    function header(pts, i) {
      const p = pts[i ?? pts.length - 1], base = pts[0].value;
      const c = changeText(p.value, pts.length > 1 ? base : null);
      el.querySelector(".stock-v").textContent = (opts.prefix ?? "NT$") + n0(p.value);
      const ce = el.querySelector(".stock-c");
      ce.className = "stock-c " + c.cls; ce.textContent = c.txt;
      el.querySelector(".stock-d").textContent =
        `${series[state.s].name}　${md(p.date)}${p.note ? "　" + p.note : ""}${pts.length > 1 ? `　比 ${md(pts[0].date)}` : ""}`;
    }

    function draw() {
      const pts = visible(), n = pts.length;
      const W = Math.max(260, Math.round(plot.clientWidth || 320));
      const H = Math.round(Math.min(240, Math.max(170, W * 0.42)));
      const L = 6, R = 58, T = 14, B = 24;
      const vals = pts.map(p => p.value);
      let min = Math.min(...vals), max = Math.max(...vals);
      if (min === max) { const pad = Math.max(1, min * 0.03); min -= pad; max += pad; }
      else { const pad = (max - min) * 0.12; min -= pad; max += pad; }
      const x = i => n === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1);
      const y = v => T + (max - v) * (H - T - B) / (max - min);
      const last = pts[n - 1], first = pts[0];
      const dir = n > 1 && last.value > first.value ? "up" : n > 1 && last.value < first.value ? "down" : "flat";
      const col = dir === "up" ? css("--up") : dir === "down" ? css("--down") : css("--accent");

      const ticks = niceTicks(min, max, 3).filter(v => y(v) > T - 2 && y(v) < H - B + 2);
      const grid = ticks.map(v => `<line class="g" x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>` +
        `<text class="yt" x="${W - R + 8}" y="${(y(v) + 4).toFixed(1)}">${n0(v)}</text>`).join("");
      const xi = n === 1 ? [0] : n <= 4 ? pts.map((_, i) => i) : [0, Math.round((n - 1) / 2), n - 1];
      const xl = xi.map(i => `<text class="xt" x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="${n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle"}">${md(pts[i].date)}</text>`).join("");

      const line = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join("");
      const area = n > 1 ? `${line}L${x(n - 1).toFixed(1)},${H - B}L${x(0).toFixed(1)},${H - B}Z` : "";
      const base = n > 1 ? `<line class="base" x1="${L}" x2="${W - R}" y1="${y(first.value).toFixed(1)}" y2="${y(first.value).toFixed(1)}"/>` : "";
      const dots = n <= 12 ? pts.map((p, i) => `<rect x="${(x(i) - 2.5).toFixed(1)}" y="${(y(p.value) - 2.5).toFixed(1)}" width="5" height="5" fill="${col}"/>`).join("") : "";
      const ly = y(last.value);
      const tag = `<g class="tag"><rect x="${W - R + 2}" y="${(ly - 10).toFixed(1)}" width="${R - 4}" height="20" fill="${col}"/>` +
        `<text x="${W - R + 8}" y="${(ly + 4).toFixed(1)}">${n0(last.value)}</text></g>`;

      plot.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(series[state.s].name)}價格走勢">
        <defs><linearGradient id="sg${id}" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="${col}" stop-opacity=".38"/><stop offset="1" stop-color="${col}" stop-opacity="0"/>
        </linearGradient></defs>
        ${grid}${base}
        ${area ? `<path d="${area}" fill="url(#sg${id})"/>` : ""}
        <path class="ln" d="${line}" stroke="${col}"/>
        ${dots}${tag}${xl}
        <g class="cross" visibility="hidden">
          <line class="cx" y1="${T}" y2="${H - B}"/><line class="cy" x1="${L}" x2="${W - R}"/>
          <rect class="cd" width="9" height="9" fill="${col}"/>
          <g class="cl"><rect x="${W - R + 2}" width="${R - 4}" height="20"/><text x="${W - R + 8}"></text></g>
        </g>
        <rect class="hit" x="0" y="0" width="${W}" height="${H}" fill="transparent"/>
      </svg>`;

      const svg = plot.querySelector("svg"), cross = svg.querySelector(".cross");
      const pick = evt => {
        const r = svg.getBoundingClientRect();
        const cx = (evt.touches ? evt.touches[0].clientX : evt.clientX) - r.left;
        const i = n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round((cx - L) / ((W - L - R) / (n - 1)))));
        const px = x(i), py = y(pts[i].value);
        cross.setAttribute("visibility", "visible");
        for (const a of ["x1", "x2"]) cross.querySelector(".cx").setAttribute(a, px);
        for (const a of ["y1", "y2"]) cross.querySelector(".cy").setAttribute(a, py);
        const d = cross.querySelector(".cd"); d.setAttribute("x", px - 4.5); d.setAttribute("y", py - 4.5);
        cross.querySelector(".cl rect").setAttribute("y", py - 10);
        const t = cross.querySelector(".cl text"); t.setAttribute("y", py + 4); t.textContent = n0(pts[i].value);
        header(pts, i);
      };
      const leave = () => { cross.setAttribute("visibility", "hidden"); header(pts); };
      svg.addEventListener("pointermove", pick);
      svg.addEventListener("pointerdown", pick);
      svg.addEventListener("pointerleave", leave);
      svg.addEventListener("touchstart", pick, { passive: true });
      svg.addEventListener("touchmove", pick, { passive: true });
      svg.addEventListener("touchend", leave);
      header(pts);
    }

    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.s != null) {
        state.s = +b.dataset.s;
        el.querySelectorAll(".stock-pick button").forEach(x => x.setAttribute("aria-pressed", x === b));
      } else if (b.dataset.r != null) {
        state.range = b.dataset.r === "Infinity" ? Infinity : +b.dataset.r;
        el.querySelectorAll(".stock-range button").forEach(x => x.setAttribute("aria-pressed", x === b));
      } else return;
      draw();
    });
    let w = 0;
    new ResizeObserver(() => { const nw = plot.clientWidth; if (nw && nw !== w) { w = nw; draw(); } }).observe(plot);
    draw();
  }

  // 表格每一列後面的小走勢圖。points 同上；回傳 SVG 字串。
  // name 給了的話，點小圖會把同一區的大圖切到那條線。
  function spark(points, name) {
    if (!points || !points.length) return '<span class="flat">—</span>';
    const W = 150, H = 40, P = 4, n = points.length, vals = points.map(p => p.value);
    let min = Math.min(...vals), max = Math.max(...vals);
    if (min === max) { min -= 1; max += 1; }
    const x = i => n === 1 ? W / 2 : P + i * (W - 2 * P) / (n - 1);
    const y = v => P + (max - v) * (H - 2 * P) / (max - min);
    const first = vals[0], last = vals[n - 1];
    const dir = n > 1 && last > first ? "up" : n > 1 && last < first ? "down" : "flat";
    const gid = "sp" + (++uid);
    const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join("");
    const area = n > 1 ? `<path d="${line}L${x(n - 1).toFixed(1)},${H}L${x(0).toFixed(1)},${H}Z" fill="url(#${gid})"/>` : "";
    const step = n === 1 ? W : (W - 2 * P) / (n - 1);
    const hits = points.map((p, i) => `<rect x="${(x(i) - step / 2).toFixed(1)}" y="0" width="${step.toFixed(1)}" height="${H}" fill="transparent"><title>${md(p.date)}　NT$${n0(p.value)}${p.note ? "　" + esc(p.note) : ""}</title></rect>`).join("");
    const c = changeText(last, n > 1 ? first : null);
    return `<div class="spark ${dir}"${name != null ? ` data-series="${esc(name)}" title="點一下在上面的大圖看${esc(name)}"` : ""}>
      <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
        ${n > 1 ? `<line x1="0" x2="${W}" y1="${y(first).toFixed(1)}" y2="${y(first).toFixed(1)}" class="sb"/>` : ""}
        ${area}<path d="${line}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        <rect x="${(x(n - 1) - 3).toFixed(1)}" y="${(y(last) - 3).toFixed(1)}" width="6" height="6" fill="currentColor"/>${hits}
      </svg>
      <div class="sc">${n > 1 ? `${c.txt.replace(/（.*/, "")} <small>${md(points[0].date)} 起</small>` : `只有 ${md(points[0].date)}`}</div>
    </div>`;
  }

  // 點表格裡的小圖 → 同一區的大圖切到那條線
  document.addEventListener("click", e => {
    const sp = e.target.closest(".spark[data-series]"); if (!sp) return;
    const sec = sp.closest("section"), big = sec && sec.querySelector(".stock");
    const btn = big && [...big.querySelectorAll(".stock-pick button")].find(b => b.textContent === sp.dataset.series);
    if (btn) { btn.click(); big.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
  });

  window.StockChart = { mount, spark };
})();
