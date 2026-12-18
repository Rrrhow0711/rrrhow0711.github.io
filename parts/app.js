// 電腦零件比價：版面跟機票比價一樣，每個零件一張表，一個品牌（或通路）一列，下面是每天的價格。
const nt = n => "NT$" + Math.round(n).toLocaleString("en-US");
const n0 = n => Math.round(n).toLocaleString("en-US");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = d => { const [, m, day] = d.split("-"); return `${+m}/${+day}`; };
const TREND_DAYS = 14;   // 每天價格表顯示最近幾天
const MISS_DAYS = 7;     // 最近幾天出現過、今天沒查到的品牌，也列出來

function change(now, before) {
  if (before == null || now == null) return '<span class="flat">—</span>';
  const d = now - before;
  if (d === 0) return '<span class="flat">持平</span>';
  return d > 0 ? `<span class="up">+${n0(d)}</span>` : `<span class="down">−${n0(-d)}</span>`;
}

// 把一天的資料攤成一列一列：有 brands 用 brands，舊資料沒有就用那天最低價那筆。
function entriesOf(e) {
  if (!e) return [];
  return e.brands?.length ? e.brands : [{ brand: "", product: e.product, price: e.price, shop: e.shop }];
}

function partHTML(part, days) {
  const hist = days.filter(d => d.prices[part.id]).map(d => ({ date: d.date, e: d.prices[part.id] }));
  if (!hist.length) {
    return `<section class="ftrip"><h2>${esc(part.name)}</h2><p class="fsum">還沒有價格。</p></section>`;
  }
  // 全部品牌都一樣（例如處理器）就改用通路當一列。
  const allEntries = hist.flatMap(h => entriesOf(h.e));
  const byShop = new Set(allEntries.map(b => b.brand)).size <= 1;
  const keyOf = b => (byShop ? b.shop : b.brand) || b.shop || "—";
  const mapOf = e => { const m = new Map(); for (const b of entriesOf(e)) { const k = keyOf(b); if (!m.has(k) || b.price < m.get(k).price) m.set(k, b); } return m; };

  const cur = hist[hist.length - 1], prevDay = hist[hist.length - 2];
  const latestDate = days[days.length - 1].date;
  const today = [...mapOf(cur.e).values()].sort((a, b) => a.price - b.price);
  const prevOf = k => {
    for (let i = hist.length - 2; i >= 0; i--) { const b = mapOf(hist[i].e).get(k); if (b) return b.price; }
    return null;
  };
  const avg = cur.e.avg ?? cur.e.price;
  const prevAvg = prevDay ? (prevDay.e.avg ?? prevDay.e.price) : null;
  const cheapest = today[0], dearest = today[today.length - 1];
  const unit = byShop ? "家通路" : "個品牌";

  const head = `<h2>${esc(part.name)}<span class="m">　平均 ${nt(avg)}</span></h2>`;
  const stale = cur.date !== latestDate ? `（${md(latestDate)} 沒查到，以下是 ${md(cur.date)} 的價格）` : "";
  const sum = today.length > 1
    ? `<p class="fsum">${md(cur.date)} 查到 ${today.length} ${unit}${stale}。最便宜是${esc(keyOf(cheapest))} ${nt(cheapest.price)}；最貴的${esc(keyOf(dearest))}多 ${n0(dearest.price - cheapest.price)}。平均比前一天 ${change(avg, prevAvg)}。</p>`
    : `<p class="fsum">${md(cur.date)} 只查到${esc(keyOf(cheapest))}${stale}：${nt(cheapest.price)}。比前一天 ${change(avg, prevAvg)}。</p>`;

  const rows = today.map(b => `<tr${b === cheapest && today.length > 1 ? ' class="best"' : ""}>
      <td><div class="a">${esc(keyOf(b))}</div><div class="m">${esc(b.product || "—")}</div></td>
      <td class="g">${esc(byShop ? (b.brand || "—") : (b.shop || "—"))}</td>
      <td class="n tot">${n0(b.price)}</td>
      <td class="n">${change(b.price, prevOf(keyOf(b)))}</td>
    </tr>`);
  // 最近幾天有、今天沒有的
  const seen = new Set(today.map(keyOf));
  for (let i = hist.length - 2; i >= Math.max(0, hist.length - 1 - MISS_DAYS); i--) {
    for (const [k, b] of mapOf(hist[i].e)) {
      if (seen.has(k)) continue;
      seen.add(k);
      rows.push(`<tr class="miss"><td><div class="a">${esc(k)}</div><div class="m">${esc(b.product || "—")}</div></td>
        <td colspan="3" class="m">這次沒查到。上次 ${md(hist[i].date)} 是 ${nt(b.price)}（${esc(byShop ? b.brand : b.shop)}）</td></tr>`);
    }
  }
  const table = `<div class="fscroll"><table class="ftable">
    <thead><tr><th>${byShop ? "通路 / 商品" : "品牌 / 型號"}</th><th>${byShop ? "品牌" : "通路"}</th><th class="n">最低價</th><th class="n">比上次</th></tr></thead>
    <tbody>${rows.join("")}</tbody></table></div>`;

  // 每天的價格：一天一列，一欄平均，再一個品牌（通路）一欄。
  const tdays = hist.slice(-TREND_DAYS).reverse();
  const keys = [...new Set(tdays.flatMap(h => [...mapOf(h.e).keys()]))]
    .sort((a, b) => (mapOf(cur.e).get(a)?.price ?? 1e12) - (mapOf(cur.e).get(b)?.price ?? 1e12));
  const trend = tdays.length > 1 ? `<details class="ftrend" open><summary>每天的價格（最近 ${tdays.length} 天）</summary>
    <div class="fscroll"><table class="ftable small"><thead><tr><th>日期</th><th class="n">平均</th>${keys.map(k => `<th class="n">${esc(k)}</th>`).join("")}</tr></thead><tbody>
    ${tdays.map(h => {
      const m = mapOf(h.e), vals = keys.map(k => m.get(k)?.price ?? null), have = vals.filter(v => v != null);
      const lo = have.length > 1 ? Math.min(...have) : null;
      return `<tr><td>${md(h.date)}</td><td class="n tot">${n0(h.e.avg ?? h.e.price)}</td>${vals.map(v => `<td class="n${v != null && v === lo ? " lo" : ""}">${v == null ? '<span class="flat">—</span>' : n0(v)}</td>`).join("")}</tr>`;
    }).join("")}
    </tbody></table></div></details>` : "";

  return `<section class="ftrip">${head}${sum}${table}${trend}</section>`;
}

function render(db, filter) {
  const days = [...db.days].sort((a, b) => a.date.localeCompare(b.date));
  const cats = [...new Set(db.parts.map(p => p.category))];
  const out = [];
  for (const cat of cats) {
    if (filter !== "全部" && filter !== cat) continue;
    out.push(`<div class="group">${esc(cat)}</div>` + db.parts.filter(p => p.category === cat).map(p => partHTML(p, days)).join(""));
  }
  document.getElementById("groups").innerHTML = out.join("");
}

async function load() {
  const res = await fetch("/pc-parts-prices/data/prices.json?t=" + Date.now());
  if (!res.ok) throw new Error("HTTP " + res.status);
  const db = await res.json();
  const dates = db.days.map(d => d.date).sort();
  document.getElementById("sub").textContent = `最新查詢 ${dates.length ? dates[dates.length - 1] : "—"} · 已記錄 ${dates.length} 天 · 金額為新台幣`;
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
