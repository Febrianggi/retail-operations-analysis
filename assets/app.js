const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const DAY = 864e5, ORIGIN = Date.UTC(2023, 0, 2), SPAN = 1095, STEP = 12;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const S = { lang: store.get("lang") === "id" ? "id" : "en", tab: "", lead: 3, ro: STEP, sort: ["units_per_day", -1], em: STEP, sl: STEP, slF: "all", sales: "rev", on: "pct_cod_failed", sel: "", sim: "" };
const D = {}, charts = {}, drawn = new Set();
let MAP, units;
const t = () => TEXT[S.lang], loc = () => (S.lang === "id" ? "id-ID" : "en-GB"), css = (v) => getComputedStyle($(".screen")).getPropertyValue(v).trim();
const num = (x, d = 0) => Number(x).toLocaleString(loc(), { maximumFractionDigits: d, minimumFractionDigits: d });
const pct = (x, d = 1) => num(x, d) + "%";
const rp = (x) => x >= 1e6 ? "Rp" + num(x / 1e6, 1) + (S.lang === "id" ? " juta" : " million") : "Rp" + num(x);
const fmt = (ms, o) => new Date(ms).toLocaleDateString(loc(), { timeZone: "UTC", ...o });
const date = (ms) => fmt(ms, { day: "numeric", month: "short", year: "numeric" });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";");
const NAMES = { "NANGGROE ACEH DARUSSALAM (NAD)": "Aceh", "NUSA TENGGARA BARAT (NTB)": "Nusa Tenggara Barat", "NUSA TENGGARA TIMUR (NTT)": "Nusa Tenggara Timur", "DKI JAKARTA": "DKI Jakarta", "DI YOGYAKARTA": "DI Yogyakarta" };
const place = (s) => NAMES[s] || s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

function parse(text) {
  const [head, ...rows] = text.trim().split(/\r?\n/).map((l) => [...l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1] ?? m[2]).replace(/""/g, '"')));
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
async function load(name) {
  const r = await fetch(`results/${name}.csv`);
  if (!r.ok) throw Error(`${name}: ${r.status}`);
  return parse(await r.text());
}

/* Charts */
function chart(id, type, data, options = {}, label = "") {
  charts[id]?.destroy();
  const c = $("#" + id); c.setAttribute("role", "img"); c.setAttribute("aria-label", label);
  Object.assign(Chart.defaults, { color: css("--soft"), borderColor: css("--line"), locale: loc() });
  charts[id] = new Chart(c, { type, data, options: { responsive: true, maintainAspectRatio: false, ...options } });
}
const axis = (title, o = {}) => ({ title: { display: !!title, text: title }, border: { display: false }, ...o });
const noGrid = { grid: { display: false } };
function setup() {
  Chart.defaults.font.family = "Barlow, Arial, sans-serif"; Chart.defaults.font.size = 15;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) Chart.defaults.animation = false; else Chart.defaults.animation.duration = 350;
  Object.assign(Chart.defaults.plugins.tooltip, { backgroundColor: "#111513", padding: 11, cornerRadius: 3, boxPadding: 5, titleFont: { size: 15 }, bodyFont: { size: 15 } });
  Chart.defaults.plugins.legend.labels.boxWidth = 14; Chart.defaults.plugins.legend.labels.boxHeight = 10; Chart.defaults.plugins.legend.align = "start";
  Chart.register({ id: "mark", afterDatasetsDraw(c, _, o) {
    if (o.at == null) return;
    const s = c.scales[o.axis], p = s.getPixelForValue(o.at), a = c.chartArea, x = c.ctx;
    x.save(); x.strokeStyle = css("--ink"); x.setLineDash([5, 4]); x.lineWidth = 1.5; x.beginPath();
    if (o.axis === "x") { x.moveTo(p, a.top); x.lineTo(p, a.bottom); } else { x.moveTo(a.left, p); x.lineTo(a.right, p); }
    x.stroke(); x.restore();
  } });
}

/* Strips */
const periods = (p) => p.empty_periods ? p.empty_periods.split(";").map((s) => s.split("+").map(Number)) : [];
function shelf(p) {
  const day = (s) => (Date.parse(s) - ORIGIN) / DAY, a = day(p.first_sale), b = day(p.last_sale) + 1;
  const ended = p.last_sale < "2025-12-01" ? `<small>${t().lastSold} ${date(Date.parse(p.last_sale))}</small>` : "";
  const gaps = periods(p).map(([s, n]) => `<rect x="${s}" width="${n}" height="47" fill="url(#hole)" data-tip="${date(ORIGIN + s * DAY)}${n > 1 ? " – " + date(ORIGIN + (s + n - 1) * DAY) : ""}\n${num(n)} ${t().daysEmpty}"/>`).join("");
  return `<div class="shelf"><div class="bay"><svg viewBox="0 0 ${SPAN} 47" preserveAspectRatio="none" role="img" aria-label="${esc(p.product_name)}: ${num(p.zero_days)} ${t().daysEmpty}, ${pct(p.pct_empty)}"><rect x="${a}" width="${b - a}" height="47" fill="url(#boxes)"/>${gaps}</svg></div>
    <div class="ledge"><span class="tag"><b>${esc(p.product_name)}</b>${ended}</span><span class="tag"><b>${num(p.zero_days)} ${t().daysEmpty}</b> (${pct(p.pct_empty)})<small>${rp(+p.revenue_at_risk)} ${t().atRisk}</small></span></div></div>`;
}
/* One box per month: lit top edge, shaded side, paper label */
const PAINT = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="face" x2="0" y2="1"><stop stop-color="#a5e8c8"/><stop offset=".09" stop-color="#3fb585"/><stop offset=".6" stop-color="#2b8f66"/><stop offset="1" stop-color="#165a3e"/></linearGradient>
  <linearGradient id="hole" x2="0" y2="1"><stop stop-color="#2a1002"/><stop offset=".55" stop-color="#9c4209"/><stop offset="1" stop-color="#f08233"/></linearGradient>
  <pattern id="boxes" width="30.42" height="47" patternUnits="userSpaceOnUse"><rect width="30.42" height="47" fill="url(#face)"/><rect x="5" y="17" width="19" height="15" fill="#f4f8ef" opacity=".82"/><rect x="8" y="23" width="13" height="3" fill="#2b8f66" opacity=".8"/><rect x="27.4" width="3" height="47" fill="#06261a" opacity=".62"/><rect width="1.6" height="47" fill="#fff" opacity=".3"/></pattern></defs></svg>`;
const yearAxis = '<div class="years" aria-hidden="true"><span>2023</span><span>2024</span><span>2025</span></div>';

const pressed = (box, v) => $$("button", $(box)).forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === String(v)));
function more(btn, total, shown) { const b = $(btn); b.hidden = total <= STEP; b.textContent = shown >= total ? t().less : t().more(num(Math.min(total - shown, 24))); }
const next = (shown, total) => (shown >= total ? STEP : shown + 24);
function table(el, cols, rows, sortKeys) {
  const th = (c, i) => sortKeys ? `<th scope="col"${S.sort[0] === sortKeys[i] ? ` aria-sort="${S.sort[1] > 0 ? "ascending" : "descending"}"` : ""}><button type="button" data-sort="${sortKeys[i]}">${c}${S.sort[0] === sortKeys[i] ? (S.sort[1] > 0 ? " ▲" : " ▼") : ""}</button></th>` : `<th scope="col">${c}</th>`;
  $(el).hidden = !rows.length;
  $(el).innerHTML = `<thead><tr>${cols.map(th).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`;
}
const monthTicks = (m) => ({ maxRotation: 0, autoSkip: false, callback: (_, i) => m[i]?.endsWith("-01") ? m[i].slice(0, 4) : "" });
const monthName = (m) => fmt(Date.parse(m + "-01"), { month: "long", year: "numeric" });

const views = {
  overview() {
    const M = t().meters, tick = (v) => { const a = (v / 30 * 180 - 180) * Math.PI / 180, p = (r) => `${86 + r * Math.cos(a)},${92 + r * Math.sin(a)}`; return `<path d="M${p(68)}L${p(v % 10 ? 62 : 57)}" stroke="#26241d" stroke-width="${v % 10 ? 1.2 : 2.2}"/>` + (v % 10 ? "" : `<text x="${86 + 44 * Math.cos(a)}" y="${96 + 44 * Math.sin(a)}" text-anchor="middle" font-size="13" font-weight="600" fill="#26241d">${v}%</text>`); };
    const gauge = `<svg class="gauge" viewBox="0 0 172 118" role="img" aria-label="${pct(17.5)}"><defs><linearGradient id="chrome" x2="0" y2="1"><stop stop-color="#fdfefe"/><stop offset=".5" stop-color="#8e9692"/><stop offset=".52" stop-color="#6b736f"/><stop offset="1" stop-color="#dfe4e1"/></linearGradient></defs>
      <path d="M4 92a82 82 0 0 1 164 0v14a9 9 0 0 1-9 9H13a9 9 0 0 1-9-9z" fill="url(#chrome)" stroke="#0006"/><path d="M12 92a74 74 0 0 1 148 0v12a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#fbf7ea"/>
      <path d="M${86 + 64 * Math.cos(-Math.PI / 2)},28A64 64 0 0 1 150,92" fill="none" stroke="#e8762a" stroke-width="7" opacity=".75"/>${[...Array(16).keys()].map((i) => tick(i * 2)).join("")}${[10, 30].map(() => "").join("")}
      <g class="needle" style="--to:${17.5 / 30 * 180 - 90}deg"><path d="M84 92L86 30L88 92z" fill="#b3200f"/></g><circle cx="86" cy="92" r="8" fill="url(#chrome)" stroke="#0008"/><path d="M14 88a72 72 0 0 1 120-50q-60 5-120 50" fill="#fff" opacity=".28"/></svg>`;
    const tube = (n, v, ok) => `<div class="tube${ok ? " ok" : ""}"><span><em style="font-style:normal">${n}</em>${pct(v)}</span><u style="--w:${v / 6 * 96}%"></u></div>`;
    $("#meters").innerHTML = [`<span class="reel" role="img" aria-label="${num(1020)}">${[..."1020"].map((d) => `<i aria-hidden="true">${d}</i>`).join("")}</span>`, gauge, '<span class="lcd" data-ghost="888">232</span>', tube(t().outJava, 4.9) + tube(t().inJava, 1.1, true)]
      .map((x, i) => `<div class="meter"><div${i === 3 ? ' class="tubes"' : ""}>${x}</div><p>${M[i]}</p></div>`).join("");
    $("#actions").innerHTML = t().actions.map(([n, p, b], i) => `<article class="slip"><span class="n">${n}</span><p>${p}</p><button type="button" class="key-btn" data-go="${["slow", "reorder", "online"][i]}"${i === 0 ? ' data-count="1"' : ""}>${b}</button></article>`).join("");
    const m = D.empty_share.map((r) => r.month);
    chart("cShare", "line", { labels: m, datasets: [{ data: D.empty_share.map((r) => +r.pct_empty), borderColor: css("--out"), backgroundColor: css("--out") + "22", fill: true, borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 5, pointHoverBackgroundColor: css("--out"), tension: .25 }] },
      { interaction: { mode: "index", intersect: false }, scales: { x: axis("", { ...noGrid, ticks: monthTicks(m) }), y: axis("", { beginAtZero: true, ticks: { callback: (v) => v + "%" } }) },
        plugins: { legend: { display: false }, tooltip: { displayColors: false, callbacks: { title: (i) => monthName(m[i[0].dataIndex]), label: (i) => `${pct(i.raw)} (${num(D.empty_share[i.dataIndex].empty_days)} / ${num(D.empty_share[i.dataIndex].product_days)})` } } } }, t().shareH);
    const leads = [1, 3, 7];
    chart("cTest", "bar", { labels: leads.map(t().daysLead), datasets: ["average", "normal", "empirical"].map((r, i) => ({ label: t().rules[r], data: leads.map((k) => +D.reorder_rule_test.find((x) => x.rule === r && +x.lead_days === k).pct_covered), backgroundColor: css(["--out", "--third", "--in"][i]), borderRadius: 4, borderSkipped: "start", maxBarThickness: 46 })) },
      { scales: { x: axis("", noGrid), y: axis("", { min: 0, max: 100, ticks: { stepSize: 25, callback: (v) => v + "%" } }) }, plugins: { mark: { at: 95, axis: "y" }, legend: { position: "bottom" }, tooltip: { callbacks: { label: (i) => ` ${i.dataset.label}: ${pct(i.raw)}` } } } }, t().testH);
  },

  empty() {
    const cats = [...new Set(D.stockouts.map((p) => p.category))].sort(), cur = $("#emCat").value;
    $("#emCat").innerHTML = `<option value="">${t().all}</option>` + cats.map((c) => `<option value="${esc(c)}">${c === "-" ? t().noCat : esc(c)}</option>`).join("");
    $("#emCat").value = cur;
    strips();
    const pts = D.stockouts.filter((p) => +p.zero_days > 0), hot = new Set(D.stockouts.slice(0, STEP));
    const set = (a, color, r) => ({ data: a.map((p) => ({ x: +p.revenue_per_stocked_day, y: +p.pct_empty, p })), backgroundColor: css(color) + (r > 4 ? "" : "88"), borderColor: css("--card"), borderWidth: r > 4 ? 1.5 : 0, pointRadius: r, pointHoverRadius: r + 3, pointHitRadius: 6 });
    chart("cScatter", "scatter", { datasets: [set([...hot], "--out", 6), set(pts.filter((p) => !hot.has(p)), "--in", 3.5)] },
      { onClick: (_, el) => { if (el[0]) { const d = charts.cScatter.data.datasets[el[0].datasetIndex].data[el[0].index]; $("#emQ").value = d.p.product_name; $("#emCat").value = ""; strips(); $("#emQ").focus(); } },
        scales: { x: axis(t().scX, { type: "logarithmic", grid: { display: false }, ticks: { maxRotation: 0, autoSkip: false, callback: (v) => [1e3, 1e4, 1e5].includes(v) ? num(v) : "" } }), y: axis(t().scY, { beginAtZero: true, ticks: { callback: (v) => v + "%" } }) },
        plugins: { legend: { display: false }, tooltip: { displayColors: false, callbacks: { title: (i) => i[0].raw.p.product_name, label: (i) => [`${num(i.raw.p.zero_days)} ${t().daysEmpty} (${pct(i.raw.y)})`, `${rp(+i.raw.p.revenue_at_risk)} ${t().atRisk}`] } } } }, t().scH);
  },

  async reorder() {
    table_reorder();
    if (!units) units = new Map((await load("daily_demand")).map((r) => [r.product_name, r.units.split(";").map((v) => v === "" ? NaN : +v)]));
    if (!$("#products").children.length) $("#products").innerHTML = D.reorder_points.map((p) => `<option value="${esc(p.product_name)}">`).join("");
    if (!S.sim) { S.sim = D.reorder_points[0].product_name; $("#simQ").value = S.sim; }
    simulate();
  },

  slow() {
    pressed("#slF", S.slF);
    const list = D.slow_stock.filter((p) => S.slF === "all" || (S.slF === "count" ? p.recount === "1" : p.status === "no sale in 180 days"));
    $("#slCount").textContent = t().slCount(num(list.length), rp(list.reduce((s, p) => s + +p.value_at_price, 0)));
    table("#slT", t().slCols, list.slice(0, S.sl).map((p) => [esc(p.product_name), `${num(p.qty)} ${esc(p.unit)}`, num(p.sold_180), rp(+p.value_at_price), p.last_purchase ? date(Date.parse(p.last_purchase)) : t().never]));
    more("#slMore", list.length, S.sl);
    const pts = (f) => list.filter((p) => +p.days_of_cover > 0 && f(p)).map((p) => ({ x: +p.days_of_cover, y: +p.value_at_price, p }));
    const set = (label, data, c, r) => ({ label, data, backgroundColor: css(c) + (r > 5 ? "" : "aa"), pointRadius: r, pointHoverRadius: r + 3, borderColor: css("--card"), borderWidth: 1 });
    chart("cSlow", "scatter", { datasets: [set(t().slCount_, pts((p) => p.recount === "1"), "--out", 6.5), set(t().slOther, pts((p) => p.recount !== "1"), "--in", 4.5)] },
      { scales: { x: axis(t().slX, { type: "logarithmic", min: 150, max: 8000, grid: { display: false }, ticks: { maxRotation: 0, autoSkip: false, callback: (v) => [200, 500, 1000, 2000, 5000].includes(v) ? num(v) : "" } }), y: axis(t().slY, { type: "logarithmic", grid: { color: (c) => Math.log10(c.tick.value) % 1 ? "transparent" : css("--line") }, ticks: { autoSkip: false, callback: (v) => [1e3, 1e4, 1e5, 1e6, 1e7].includes(v) ? num(v) : "" } }) },
        plugins: { legend: { position: "bottom" }, tooltip: { displayColors: false, callbacks: { title: (i) => i[0].raw.p.product_name, label: (i) => [`${num(i.raw.p.qty)} ${i.raw.p.unit}, ${rp(i.raw.y)}`, `${t().slX}: ${num(i.raw.x)}`] } } } }, t().slChH);
  },

  sales() {
    pressed("#saM", S.sales);
    const f = { rev: (r) => r.revenue / r.open_days / 1e6, rec: (r) => r.invoices / r.open_days, avg: (r) => r.revenue / r.invoices }[S.sales];
    const show = { rev: (v) => `Rp${num(v, 1)} ${S.lang === "id" ? "juta" : "million"}`, rec: (v) => num(v), avg: (v) => "Rp" + num(v) }[S.sales];
    const months = [...Array(12).keys()].map((i) => fmt(Date.UTC(2025, i, 1), { month: "short" }));
    chart("cSales", "line", { labels: months, datasets: ["2025", "2024", "2023"].map((y, i) => { const c = css(["--in", "--third", "--edge"][i]); return { label: y, data: D.pharmacy_months.filter((r) => r.month.startsWith(y)).map(f), borderColor: c, backgroundColor: c, borderWidth: i ? 2 : 3.5, borderDash: [[], [7, 4], [2, 3]][i], pointRadius: i ? 0 : 3, pointHoverRadius: 5, tension: .2 }; }) },
      { interaction: { mode: "index", intersect: false }, scales: { x: axis("", noGrid), y: axis("", { beginAtZero: true, ticks: { maxTicksLimit: 7, callback: { rev: (v) => `Rp${num(v)} ${S.lang === "id" ? "juta" : "million"}`, rec: show, avg: show }[S.sales] } }) }, plugins: { legend: { position: "bottom", labels: { usePointStyle: true, pointStyle: "line", boxWidth: 34 } }, tooltip: { callbacks: { label: (i) => ` ${i.dataset.label}: ${show(i.raw)}` } } } }, t().saChH);

    const Y = ["2023", "2024", "2025"].map((y) => { const s = (k) => D.pharmacy_months.filter((r) => r.month.startsWith(y)).reduce((a, r) => a + +r[k], 0), d = s("open_days"), i = s("invoices"), v = s("revenue"); return { y, v: [v / d, i / d, v / i] }; });
    const sign = (x) => (x > 0 ? "+" : "") + pct(x), say = [(v) => "Rp" + num(v), (v) => num(v, 1), (v) => "Rp" + num(v)];
    $("#receipt").innerHTML = `<h2>${t().rcH}</h2>` + Y.map(({ y, v }, i) => `<h3>${y}</h3><dl>${[t().rcDay, t().rcRec, t().rcAvg].map((n, k) => `<dt>${n}</dt><dd>${say[k](v[k])}${i ? `<small>${sign(100 * (v[k] / Y[i - 1].v[k] - 1))}</small>` : ""}</dd>`).join("")}</dl>`).join("");

    const open = Object.fromEntries(D.pharmacy_weekdays.map((r) => [r.weekday, +r.open_days])), hours = [...Array(15).keys()].map((i) => i + 7), v = {};
    D.pharmacy_hours.forEach((r) => { v[r.weekday + "-" + r.hour] = r.receipts / open[r.weekday]; });
    const max = Math.max(...Object.values(v));
    $("#heat").innerHTML = `<thead><tr><td></td>${hours.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${t().days.map((d, i) => `<tr><th scope="row">${d}</th>${hours.map((h) => { const x = v[`${i + 1}-${h}`] || 0; return `<td style="background:color-mix(in oklab,var(--in) ${Math.round(x / max * 62)}%,var(--tint))">${num(x)}</td>`; }).join("")}</tr>`).join("")}</tbody>`;

    const cats = D.pharmacy_categories.filter((r) => r.year === "2025").slice(0, 4).map((r) => r.category);
    chart("cCat", "bar", { labels: cats.map((c) => c === "-" ? t().noCat : c), datasets: ["2023", "2024", "2025"].map((y, i) => ({ label: y, data: cats.map((c) => D.pharmacy_categories.find((r) => r.year === y && r.category === c).revenue / 1e6), backgroundColor: css(["--edge", "--third", "--in"][i]), borderRadius: 4, borderSkipped: "start" })) },
      { scales: { x: axis("", noGrid), y: axis(t().million, { beginAtZero: true }) }, plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: (i) => ` ${i.dataset.label}: Rp${num(i.raw)} ${S.lang === "id" ? "juta" : "million"}` } } } }, t().caH);
  },

  online() {
    pressed("#onM", S.on); map();
    const R = D.shopee_reasons;
    chart("cReason", "bar", { labels: R.map((r) => t().reasons[r.reason_group]), datasets: [["cod", "--in"], ["prepaid", "--third"]].map(([k, c]) => ({ label: t()[k], data: R.map((r) => +r[k]), backgroundColor: css(c), borderColor: css("--card"), borderWidth: { right: 2 }, borderRadius: 3, maxBarThickness: 30 })) },
      { indexAxis: "y", interaction: { mode: "index", intersect: false, axis: "y" }, scales: { x: axis("", { stacked: true }), y: axis("", { stacked: true, ...noGrid }) }, plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { footer: (i) => { const r = R[i[0].dataIndex]; return `Total: ${num(r.cancelled)} (${pct(r.cancelled / 28.3, 0)})`; } } } } }, t().reH);
    const m = D.shopee_months.map((r) => r.month);
    chart("cMonths", "line", { labels: m, datasets: [{ data: D.shopee_months.map((r) => 100 * r.cancelled / r.orders), borderColor: css("--out"), backgroundColor: css("--out"), borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 5, tension: .2 }] },
      { interaction: { mode: "index", intersect: false }, scales: { x: axis("", { ...noGrid, ticks: monthTicks(m) }), y: axis("", { beginAtZero: true, ticks: { callback: (v) => v + "%" } }) }, plugins: { legend: { display: false }, tooltip: { displayColors: false, callbacks: { title: (i) => monthName(m[i[0].dataIndex]), label: (i) => `${pct(i.raw)}: ${num(D.shopee_months[i.dataIndex].cancelled)} / ${num(D.shopee_months[i.dataIndex].orders)}` } } } }, t().moH);
  },

  method() {
    $("#defs").innerHTML = t().defs.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
    for (const k of ["quality", "limits"]) $("#" + k).innerHTML = t()[k].map((x) => `<li>${x}</li>`).join("");
    $("#files").innerHTML = [...FILES, "daily_demand"].map((f) => `<li><a href="results/${f}.csv" download><span>${f}.csv</span></a></li>`).join("");
  },
};

function strips() {
  const q = $("#emQ").value.trim().toLowerCase(), c = $("#emCat").value, k = $("#emSort").value;
  const list = D.stockouts.filter((p) => (!q || p.product_name.toLowerCase().includes(q)) && (!c || p.category === c)).sort((a, b) => b[k] - a[k]);
  $("#emCount").textContent = list.length ? t().emCount(num(list.length)) : t().none;
  $("#strips").innerHTML = list.length ? list.slice(0, S.em).map(shelf).join("") + yearAxis + yearAxis : "";
  more("#emMore", list.length, S.em);
}

function reorderList() {
  const key = `reorder_point_${S.lead}d`, q = $("#roQ").value.trim().toLowerCase(), due = (p) => +p.stock_2025_12_31 <= +p[key], [s, dir] = S.sort, k = s === "point" ? key : s;
  const list = D.reorder_points.filter((p) => q ? p.product_name.toLowerCase().includes(q) : due(p)).sort((a, b) => dir * (k === "product_name" ? a[k].localeCompare(b[k]) : a[k] - b[k]));
  return { key, q, due, list };
}
function table_reorder() {
  pressed("#lead", S.lead);
  const { key, q, due, list } = reorderList();
  $("#roCount").textContent = q ? (list.length ? t().roFound(num(list.length)) : t().none) : t().roCount(num(list.length), num(D.reorder_points.length));
  table("#roT", t().roCols, list.slice(0, S.ro).map((p) => [`<button type="button" class="link" data-sim="${esc(p.product_name)}" title="${t().tryIt}">${esc(p.product_name)}</button>`, `<span${due(p) ? ' class="low"' : ""}>${num(p.stock_2025_12_31)}</span>`, num(p[key]), num(p.units_per_day, 1)]), ["product_name", "stock_2025_12_31", "point", "units_per_day"]);
  more("#roMore", list.length, S.ro);
}

/* Same rule as analysis/reorder_points.R: the smallest past total that covers the chosen share of periods. */
function reorderPoint(d, lead, target) {
  const sums = [];
  for (let i = lead - 1; i < d.length; i++) { let s = 0; for (let j = i - lead + 1; j <= i; j++) s += d[j]; if (!Number.isNaN(s)) sums.push(s); }
  sums.sort((a, b) => a - b);
  return { sums, point: sums[Math.max(0, Math.ceil(sums.length * target / 100 - 1e-9) - 1)] };
}
function simulate() {
  const lead = +$("#simLead").value, target = +$("#simTarget").value, name = $("#simQ").value, p = D.reorder_points.find((x) => x.product_name === name);
  $("#simLeadO").textContent = t().simDays(lead); $("#simTargetO").textContent = target + "%"; $("#simLead").setAttribute("aria-valuetext", t().simDays(lead)); $("#simTarget").setAttribute("aria-valuetext", t().simPct(target)); $$(".knob").forEach(turn);
  $("#simErr").textContent = p ? "" : t().simErr;
  if (!p || !units) return;
  S.sim = name;
  const { sums, point } = reorderPoint(units.get(name), lead, target), stock = +p.stock_2025_12_31, low = stock <= point, L = t().simOut;
  const last = Math.min(9999, Math.max(0, Math.round(stock / p.units_per_day)));
  $("#simOut").innerHTML = [[L[0], point], [L[1], stock], [L[2], (+p.units_per_day).toFixed(1)], [L[3], last]].map(([a, b], i) => `<div><span class="lcd" data-ghost="${i === 2 ? "888.8" : "8888"}">${b}</span>${a}${i === 3 ? ` (${S.lang === "id" ? "hari" : "days"})` : ""}</div>`).join("");
  $("#lamp").className = low ? "lamp low" : "lamp"; $("#lamp").innerHTML = `<i></i>${low ? t().verdictLow : t().verdictOk}`;
  $("#simChartH").textContent = t().simChartH(lead);
  const w = Math.max(1, Math.ceil((sums.at(-1) + 1) / 24)), n = Math.floor(sums.at(-1) / w) + 1, inn = Array(n).fill(0), out = Array(n).fill(0);
  sums.forEach((s) => { (s <= point ? inn : out)[Math.floor(s / w)] += 100 / sums.length; });
  const lab = inn.map((_, i) => w === 1 ? num(i) : `${num(i * w)}–${num(i * w + w - 1)}`);
  chart("cSim", "bar", { labels: lab, datasets: [[inn, "--in"], [out, "--out"]].map(([data, c]) => ({ data, backgroundColor: css(c), stack: "a", barPercentage: 1, categoryPercentage: .94 })) },
    { interaction: { mode: "index", intersect: false }, scales: { x: axis(t().simX, { stacked: true, ...noGrid, ticks: { maxRotation: 0, autoSkipPadding: 18, callback: (_, i) => num(i * w) } }), y: axis(t().simY, { stacked: true, ticks: { callback: (v) => v + "%" } }) },
      plugins: { legend: { display: false }, tooltip: { filter: (i) => i.raw > 0, displayColors: false, callbacks: { label: (i) => pct(i.raw) } } } }, `${name}: ${L[0]} ${num(point)}`);
}

const CUTS = { pct_cod_failed: [1.5, 3, 6, 10], pct_cancelled: [12, 16, 20, 25], orders: [100, 300, 1000, 3000] };
function map() {
  const k = S.on, base = k === "pct_cod_failed" ? "cod_orders" : "orders", cuts = CUTS[k], by = Object.fromEntries(D.shopee_provinces.map((r) => [r.province, r]));
  const enough = (r) => k === "orders" || +r[base] >= 50, colour = (r) => enough(r) ? `var(--m${1 + cuts.filter((c) => +r[k] >= c).length})` : "var(--m0)";
  const tipText = (r) => `${place(r.province)}\n${num(r.orders)} ${t().orders}, ${num(r.cancelled)} ${t().cancelled} (${pct(r.pct_cancelled)})\n${num(r.cod_orders)} ${t().codOrders}, ${num(r.cod_failed)} ${t().failed}`;
  $("#map").innerHTML = `<svg viewBox="0 0 1000 ${MAP.height}" role="img" aria-label="${t()[{ pct_cod_failed: "oFail", pct_cancelled: "oCancel", orders: "oOrders" }[k]]}">${Object.entries(MAP.paths).map(([n, d]) => `<path d="${d}" fill="${colour(by[n])}" data-p="${esc(n)}"${n === S.sel ? ' class="sel"' : ""} data-tip="${esc(tipText(by[n]))}"/>`).join("")}</svg>`;
  const u = k === "orders" ? "" : "%", names = [`< ${num(cuts[0], cuts[0] % 1 ? 1 : 0)}${u}`, ...cuts.slice(1).map((c, i) => `${num(cuts[i], cuts[i] % 1 ? 1 : 0)}–${num(c)}${u}`), `≥ ${num(cuts[3])}${u}`];
  $("#legend").innerHTML = names.map((n, i) => `<span><i style="background:var(--m${i + 1})"></i>${n}</span>`).join("") + (k === "orders" ? "" : `<span><i style="background:var(--m0)"></i>${t().few}</span>`);
  const list = D.shopee_provinces.filter((r) => enough(r)).sort((a, b) => b[k] - a[k]), top = Math.max(...list.map((r) => k === "pct_cod_failed" ? +r.high : +r[k]));
  $("#pvH").textContent = t().pvH[k];
  $("#pv").innerHTML = `<div class="rows">` + list.map((r) => `<div class="row${r.province === S.sel ? " sel" : ""}" data-p="${esc(r.province)}" data-tip="${esc(tipText(r))}"><span>${place(r.province)}</span><div class="ci ${r.on_java === "1" ? "b" : "a"}">${k === "pct_cod_failed" ? `<i style="left:${r.low / top * 100}%;width:${(r.high - r.low) / top * 100}%"></i><b style="left:${r[k] / top * 100}%"></b>` : `<u style="width:${r[k] / top * 100}%"></u>`}</div><span class="v">${k === "orders" ? num(r[k]) : pct(r[k])}</span></div>`).join("") + `</div><p class="key" style="margin-top:.8rem"><span><i class="out"></i>${t().outJava}</span><span><i class="java"></i>${t().inJava}</span></p>`;
}

/* Page */
function show(tab, focus) {
  if (!views[tab]) tab = "overview";
  S.tab = tab; $("#tip").hidden = true;
  $$("[role=tab]").forEach((b) => { const on = b.id === "t-" + tab; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on) b.scrollIntoView({ block: "nearest", inline: "nearest" }); });
  $$("[role=tabpanel]").forEach((p) => { p.hidden = p.id !== tab; });
  if (location.hash.slice(1) !== tab) history.replaceState(null, "", "#" + tab);
  if (!drawn.has(tab)) { drawn.add(tab); Promise.resolve(views[tab]()).catch(fail); }
  if (focus) scrollTo(0, 0);
}
function redraw() {
  document.documentElement.lang = S.lang;
  $$("[data-t]").forEach((e) => { e.textContent = t()[e.dataset.t]; });
  $$("[data-al]").forEach((e) => e.setAttribute("aria-label", t()[e.dataset.al]));
  $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === S.lang));
  $("#theme").setAttribute("aria-label", t().lights); $("#theme").setAttribute("aria-checked", document.documentElement.dataset.theme !== "dark");
  if (!D.stockouts) return;
  drawn.clear(); show(S.tab || location.hash.slice(1));
}
function fail(e) { console.error(e); $("#state").className = "card err"; $("#state").textContent = t().err; }

$$("[data-lang]").forEach((b) => { b.onclick = () => { S.lang = b.dataset.lang; store.set("lang", S.lang); redraw(); }; });
$("#theme").onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark"; store.set("theme", r.dataset.theme); redraw(); };
$$("[role=tab]").forEach((b) => { b.onclick = () => show(b.id.slice(2), true); });
$("[role=tablist]").onkeydown = (e) => {
  const tabs = $$("[role=tab]"), i = tabs.findIndex((b) => b.id === "t-" + S.tab), j = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
  if (j == null) return;
  e.preventDefault(); const b = tabs[(j + tabs.length) % tabs.length]; show(b.id.slice(2), true); b.focus();
};
addEventListener("hashchange", () => D.stockouts && show(location.hash.slice(1), true));
$("#actions").onclick = (e) => { const b = e.target.closest("[data-go]"); if (!b) return; if (b.dataset.count) { S.slF = "count"; drawn.delete("slow"); } show(b.dataset.go, true); $("#" + b.dataset.go).focus({ preventScroll: true }); };
const seg = (box, f) => { $(box).onclick = (e) => { const b = e.target.closest("button"); if (b) f(b.dataset.v); }; };
for (const id of ["#emSort", "#emCat", "#emQ"]) $(id).oninput = () => { S.em = STEP; strips(); };
$("#emMore").onclick = () => { S.em = next(S.em, D.stockouts.length); strips(); };
seg("#lead", (v) => { S.lead = +v; S.ro = STEP; table_reorder(); });
$("#roQ").oninput = () => { S.ro = STEP; table_reorder(); };
$("#roMore").onclick = () => { S.ro = next(S.ro, reorderList().list.length); table_reorder(); };
$("#roT").onclick = (e) => {
  const s = e.target.closest("[data-sort]"), p = e.target.closest("[data-sim]");
  if (s) { const k = s.dataset.sort; S.sort = [k, S.sort[0] === k ? -S.sort[1] : k === "product_name" ? 1 : -1]; table_reorder(); $(`[data-sort=${k}]`).focus(); }
  if (p) { $("#simQ").value = p.dataset.sim; $("#simLead").value = S.lead; simulate(); $(".console").scrollIntoView({ block: "center" }); $("#simQ").focus({ preventScroll: true }); }
};
$("#roCsv").onclick = () => {
  const { key, list } = reorderList(), q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + [["product", "stock_2025_12_31", key, "units_per_day"], ...list.map((p) => [q(p.product_name), p.stock_2025_12_31, p[key], p.units_per_day])].map((r) => r.join(",")).join("\r\n")], { type: "text/csv" }));
  a.download = `reorder-list-${S.lead}d.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
for (const id of ["#simLead", "#simTarget", "#simQ"]) $(id).oninput = simulate;
/* Knobs turn a hidden range input, so the keyboard and screen readers use the input itself. */
const turn = (k) => { const r = $("#" + k.dataset.for); k.style.setProperty("--r", (r.value - r.min) / (r.max - r.min) * 270 - 135 + "deg"); };
const setRange = (r, v) => { v = Math.max(r.min, Math.min(r.max, Math.round(v))); if (v !== +r.value) { r.value = v; simulate(); } };
$$(".knob").forEach((k) => {
  const r = $("#" + k.dataset.for);
  const move = (e) => { const b = k.getBoundingClientRect(), a = Math.atan2(e.clientX - b.x - b.width / 2, b.y + b.height / 2 - e.clientY) * 180 / Math.PI; setRange(r, +r.min + (Math.max(-135, Math.min(135, a)) + 135) / 270 * (r.max - r.min)); };
  k.onmousedown = (e) => e.preventDefault();   // keeps the focus on the input
  k.onpointerdown = (e) => { k.setPointerCapture(e.pointerId); r.focus({ preventScroll: true }); move(e); };
  k.onpointermove = (e) => { if (k.hasPointerCapture(e.pointerId)) move(e); };
  turn(k);
});
$$("[data-step]").forEach((b) => { b.onclick = () => { const r = $("#" + b.dataset.for); setRange(r, +r.value + +b.dataset.step); }; });
seg("#slF", (v) => { S.slF = v; S.sl = STEP; views.slow(); });
$("#slMore").onclick = () => { S.sl = next(S.sl, D.slow_stock.filter((p) => S.slF === "all" || (S.slF === "count" ? p.recount === "1" : p.status === "no sale in 180 days")).length); views.slow(); };
seg("#saM", (v) => { S.sales = v; views.sales(); });
seg("#onM", (v) => { S.on = v; pressed("#onM", v); map(); });
$("#online").addEventListener("click", (e) => { const p = e.target.closest("[data-p]"); if (p) { S.sel = S.sel === p.dataset.p ? "" : p.dataset.p; map(); } });
const tip = $("#tip");
for (const type of ["pointermove", "pointerdown"]) addEventListener(type, (e) => {
  const el = e.target.closest?.("[data-tip]"); tip.hidden = !el; if (!el) return;
  tip.textContent = el.dataset.tip;
  tip.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)) + "px";
  tip.style.top = (e.clientY - tip.offsetHeight - 12 < 8 ? e.clientY + 18 : e.clientY - tip.offsetHeight - 12) + "px";
});
addEventListener("scroll", () => { tip.hidden = true; }, { passive: true });

const FILES = ["stockouts", "empty_share", "reorder_points", "reorder_rule_test", "slow_stock", "pharmacy_months", "pharmacy_hours", "pharmacy_weekdays", "pharmacy_categories", "shopee_reasons", "shopee_provinces", "shopee_months"];
document.body.insertAdjacentHTML("afterbegin", PAINT); setup(); redraw(); $("#state").textContent = t().loading;
Promise.all([document.fonts.ready, fetch("assets/provinces.json").then((r) => { if (!r.ok) throw Error("map"); return r.json(); }), ...FILES.map(load)])
  .then(([, m, ...x]) => { MAP = m; FILES.forEach((f, i) => { D[f] = x[i]; }); $("#state").textContent = ""; redraw(); }).catch(fail);
