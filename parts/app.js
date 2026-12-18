const nt = n => "NT$" + Math.round(n).toLocaleString("en-US");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = d => { const [, m, day] = d.split("-"); return `${+m}/${+day}`; };
const W = 340, H = 130, L = 48, R = 10, T = 10, B = 22;
const xAt = (i, n) => n === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1);

function change(now, before) {
  if (before == null || now == null) return '<span class="flat">—</span>';
  const d = now - before;
  if (d === 0) return '<span class="flat">持平</span>';
  const pct = Math.abs(d / before * 100).toFixed(1);
  const amt = Math.abs(d).toLocaleString("en-US");
  return d > 0 ? `<span class="up">↑${amt} <small>${pct}%</small></span>`
               : `<span class="down">↓${amt} <small>${pct}%</small></span>`;
}

function chartSVG(points, id) {
  const n = points.length;
  const ys = points.map(p => p.price);
  let min = Math.min(...ys), max = Math.max(...ys);
  if (min === max) { const pad = Math.max(1, min * 0.05); min -= pad; max += pad; }
  else { const pad = (max - min) * 0.15; min -= pad; max += pad; }
  const y = v => T + (max - v) * (H - T - B) / (max - min);
  const grid = [max, (max + min) / 2, min].map(v =>
    `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--line)"/>` +
    `<text x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${Math.round(v).toLocaleString("en-US")}</text>`).join("");
  const path = points.map((p, i) => `${i ? "L" : "M"}${xAt(i, n).toFixed(1)},${y(p.price).toFixed(1)}`).join(" ");
  const dots = n <= 31 ? points.map((p, i) => `<circle class="dot" cx="${xAt(i, n).toFixed(1)}" cy="${y(p.price).toFixed(1)}" r="3" fill="var(--accent)"/>`).join("") : "";
  const xl = (n === 1 ? [0] : [0, n - 1]).map(i =>
    `<text x="${xAt(i, n).toFixed(1)}" y="${H - 5}" text-anchor="${n === 1 ? "middle" : i ? "end" : "start"}">${md(points[i].date)}</text>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" data-id="${id}" role="img" aria-label="價格走勢">` +
    `${grid}<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` +
    `${dots}<line class="cursor" y1="${T}" y2="${H - B}" stroke="var(--muted)" stroke-dasharray="3 3" visibility="hidden"/>` +
    `<circle class="hl" r="5" fill="var(--accent)" stroke="var(--card)" stroke-width="2" visibility="hidden"/>` +
    `<g class="ys" data-min="${min}" data-max="${max}"></g>${xl}</svg>`;
}

const SERIES = {};

function attachPicker(svg) {
  const pts = SERIES[svg.dataset.id], n = pts.length;
  const ys = svg.querySelector(".ys"), min = +ys.dataset.min, max = +ys.dataset.max;
  const cap = svg.parentElement.querySelector(".pick");
  const show = evt => {
    const r = svg.getBoundingClientRect();
    const cx = (evt.touches ? evt.touches[0].clientX : evt.clientX) - r.left;
    const vx = cx * W / r.width;
    const i = n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round((vx - L) / ((W - L - R) / (n - 1)))));
    const p = pts[i], px = xAt(i, n), py = T + (max - p.price) * (H - T - B) / (max - min);
    const cur = svg.querySelector(".cursor"), hl = svg.querySelector(".hl");
    cur.setAttribute("x1", px); cur.setAttribute("x2", px); cur.setAttribute("visibility", "visible");
    hl.setAttribute("cx", px); hl.setAttribute("cy", py); hl.setAttribute("visibility", "visible");
    cap.textContent = `${md(p.date)}　平均 ${nt(p.price)}　最低 ${nt(p.low)}（${p.shop || ""}）`;
  };
  svg.addEventListener("click", show);
  svg.addEventListener("touchstart", show, { passive: true });
  svg.addEventListener("touchmove", show, { passive: true });
}

function render(db, filter) {
  const days = [...db.days].sort((a, b) => a.date.localeCompare(b.date));
  const last = days[days.length - 1];
  const cats = [...new Set(db.parts.map(p => p.category))];
  const out = [];
  for (const cat of cats) {
    if (filter !== "全部" && filter !== cat) continue;
    const cards = [];
    for (const part of db.parts.filter(p => p.category === cat)) {
      const s = days.filter(d => d.prices[part.id]).map(d => { const e = d.prices[part.id]; return { date: d.date, ...e, low: e.price, price: e.avg ?? e.price }; });
      SERIES[part.id] = s;
      const now = s[s.length - 1], prev = s[s.length - 2], first = s[0];
      const low = s.length ? s.reduce((a, b) => b.low < a.low ? b : a) : null;
      const brands = now?.brands ?? (now ? [{ brand: "", product: now.product, price: now.low, shop: now.shop }] : []);
      const sameBrand = new Set(brands.map(b => b.brand)).size <= 1;
      cards.push(`<section class="card">
        <div class="top"><span class="name">${esc(part.name)}</span><span class="price">${now ? nt(now.price) : "—"}</span></div>
        <div class="where">${now ? `${brands.length === 1 ? `只查到 1 ${sameBrand ? "家通路" : "個品牌"}` : `${brands.length} ${sameBrand ? "家通路" : "個品牌"}的平均價`}${now.date !== last.date ? `（${md(now.date)} 的價格）` : ""}` : "還沒有價格"}</div>
        <div class="stats">
          <div class="stat"><div class="k">比前一天</div><div class="v">${change(now?.price, prev?.price)}</div></div>
          <div class="stat"><div class="k">比第一天</div><div class="v">${change(now?.price, s.length > 1 ? first.price : null)}</div></div>
          <div class="stat"><div class="k">最低${low ? ` ${md(low.date)}` : ""}</div><div class="v">${low ? low.low.toLocaleString("en-US") : "—"}</div></div>
        </div>
        ${brands.length ? `<div class="rowsk">${sameBrand ? "各通路價格" : "各品牌最低價"}</div><div class="rows">${brands.map((b, i) => `<div class="row">
          <div class="l"><div class="b">${esc(sameBrand ? b.shop : b.brand)}${i === 0 && brands.length > 1 ? '<span class="tag">最低</span>' : ""}</div><div class="p">${esc(b.product)}</div></div>
          <div class="r"><div>${nt(b.price)}</div>${sameBrand ? "" : `<div class="s">${esc(b.shop)}</div>`}</div>
        </div>`).join("")}</div>` : ""}
        ${s.length ? `<div class="chartk">平均價走勢</div><div class="chart">${chartSVG(s, part.id)}<div class="pick"></div></div>` : ""}
      </section>`);
    }
    out.push(`<div class="group">${esc(cat)}</div><div class="list">${cards.join("")}</div>`);
  }
  document.getElementById("groups").innerHTML = out.join("");
  document.getElementById("groups").querySelectorAll(".chart svg").forEach(attachPicker);
}

async function load() {
  const res = await fetch("/pc-parts-prices/data/prices.json?t=" + Date.now());
  if (!res.ok) throw new Error("HTTP " + res.status);
  const db = await res.json();
  const dates = db.days.map(d => d.date).sort();
  document.getElementById("sub").textContent = `最新：${dates.length ? dates[dates.length - 1] : "—"} · 已記錄 ${dates.length} 天`;
  const tabs = ["全部", ...new Set(db.parts.map(p => p.category))];
  const bar = document.getElementById("tabs");
  bar.innerHTML = tabs.map((t, i) => `<button class="tab" type="button" aria-pressed="${i === 0}">${esc(t)}</button>`).join("");
  bar.addEventListener("click", e => {
    const b = e.target.closest(".tab"); if (!b) return;
    bar.querySelectorAll(".tab").forEach(x => x.setAttribute("aria-pressed", x === b));
    render(db, b.textContent);
  });
  render(db, "全部");
}

load().catch(e => { document.getElementById("sub").innerHTML = '<span class="err">資料讀取失敗：' + esc(e.message) + "</span>"; });
