const T = {
en: {
  other: "Bahasa Indonesia", navShelf: "Empty shelves", navOrder: "Reorder list", navSlow: "Slow stock", navMonths: "Revenue", navOnline: "Online store",
  h1: "What runs out at this pharmacy, and what to reorder",
  lead: "Three years of sales and stock records from one pharmacy in Central Java. Of 1,020 regular products, 179 had nothing in stock on more than 5% of days.",
  inStock: "In stock", empty: "Empty at closing time", revenue: "at risk", daysEmpty: "days empty", lastSold: "last sold",
  shelfNote: "The 12 products with the most revenue at risk: empty days times average revenue on the other days. This is a rough upper guide, because some buyers switch to another brand or come back later.",
  doH: "What to do with this",
  do1: "Count 18 products by hand first. They were bought again in late 2025 although the system showed more than a year of stock, so those records may be wrong.",
  do2: "Reorder when stock reaches the reorder point, not when the shelf looks empty. With a 3-day delivery, 232 of 982 products were at or below that point on 31 December 2025.",
  do3: "For the online store, confirm cash-on-delivery orders outside Java before sending them. 4.9% of them fail, against 1.1% in Java.",
  orderH: "Products to reorder now", orderP: "Stock on 31 December 2025 against the reorder point: the amount that covered demand during the delivery time in 95% of past periods. Delivery times are not in the data, so choose the one that fits the supplier.",
  lead_: "Delivery takes", d1: "1 day", d3: "3 days", d7: "7 days", find: "Find a product",
  count: (n, all) => `${n} of ${all} products are at or below their reorder point.`, found: (n) => `${n} products match, including those with enough stock.`, none: "No product has that name. Check the spelling or type fewer letters.",
  more: (n) => `Show all ${n} products`, less: "Show the first 12",
  cols: ["Product", "Stock", "Reorder point", "Sold per day"],
  testH: "Does the reorder point work?", testP: "Set with data up to June 2025, then checked on July to December 2025 for 962 products. Ordering on average sales alone falls short; the 95% rule meets its target.",
  rules: { average: "Average sales only", normal: "Average plus safety stock", empirical: "95% of past periods (used here)" }, covered: "of periods covered", stock: "days of stock",
  slowH: "A fifth of the stock barely moves", slowP: "241 products had no sale in 180 days or enough stock for more than 180 days. They hold about Rp79 million at selling price, 20% of the total. The 12 largest are below.",
  slowCols: ["Product", "Stock", "Sold in 180 days", "Value", "Last bought", "Count by hand"], yes: "Yes", no: "No",
  monthsH: "Fewer receipts, larger amounts", monthsP: "Revenue per open day fell 10.3% in 2024 because there were 16.0% fewer receipts. It rose 4.9% in 2025 as the average receipt grew 6.4%. Each year peaks in April.",
  perDay: "Revenue per open day, million rupiah", receipts: "receipts a day", openDays: "open days",
  onlineH: "A different shop: why online orders are cancelled", onlineP: "This Shopee store sells household goods and has no link to the pharmacy. From December 2023 to November 2025, 2,830 of its 20,848 orders were cancelled (13.6%).",
  reasonH: "Reasons for cancelling", reasons: { "changing the order": "Changing items, address or voucher", "changed mind or other": "Changed mind or other", "not paid": "Not paid", "delivery failed or lost": "Delivery failed or lost", "seller late, silent or out": "Seller late, silent or out of stock" },
  codH: "Failed cash-on-delivery orders", codP: "Share of orders per province, with 95% interval. Orange is outside Java. Provinces with at least 150 orders.",
  orders: "orders", failed: "failed", limits: "One pharmacy and one online store, so the results do not describe others. Purchase prices are not in the data, so profit is unknown. Days that closed empty are left out of demand, because unmet demand was not recorded.",
  src: "Data:", code: "Code and method on GitHub", err: "The data files did not load. Open this page through a web server (python -m http.server 8000), not by double-clicking the file.", loading: "Loading data"
},
id: {
  other: "English", navShelf: "Stok kosong", navOrder: "Daftar pesan ulang", navSlow: "Stok lambat", navMonths: "Omzet", navOnline: "Toko online",
  h1: "Apa yang sering habis di apotek ini, dan apa yang perlu dipesan",
  lead: "Tiga tahun catatan penjualan dan stok satu apotek di Jawa Tengah. Dari 1.020 produk yang rutin terjual, 179 kosong pada lebih dari 5% hari.",
  inStock: "Ada stok", empty: "Kosong saat tutup", revenue: "berisiko", daysEmpty: "hari kosong", lastSold: "terakhir terjual",
  shelfNote: "Dua belas produk dengan omzet berisiko terbesar: hari kosong dikali rata-rata omzet pada hari lainnya. Ini batas atas kasar, karena sebagian pembeli beralih ke merek lain atau datang lagi nanti.",
  doH: "Yang perlu dilakukan",
  do1: "Hitung dulu 18 produk secara fisik. Produk ini dibeli lagi pada akhir 2025 padahal sistem menunjukkan stok untuk lebih dari setahun, jadi catatannya mungkin keliru.",
  do2: "Pesan saat stok menyentuh titik pesan ulang, bukan saat rak terlihat kosong. Dengan pengiriman 3 hari, 232 dari 982 produk sudah di titik itu atau di bawahnya pada 31 Desember 2025.",
  do3: "Untuk toko online, konfirmasi dulu pesanan COD ke luar Jawa sebelum dikirim. Sebanyak 4,9% gagal terkirim, dibanding 1,1% di Jawa.",
  orderH: "Produk yang perlu dipesan sekarang", orderP: "Stok pada 31 Desember 2025 dibanding titik pesan ulang, yaitu jumlah yang mencukupi permintaan selama masa pengiriman pada 95% periode sebelumnya. Lama pengiriman tidak ada di data, jadi pilih yang sesuai dengan pemasoknya.",
  lead_: "Lama pengiriman", d1: "1 hari", d3: "3 hari", d7: "7 hari", find: "Cari produk",
  count: (n, all) => `${n} dari ${all} produk ada di titik pesan ulang atau di bawahnya.`, found: (n) => `${n} produk cocok, termasuk yang stoknya masih cukup.`, none: "Tidak ada produk dengan nama itu. Periksa ejaannya atau ketik lebih sedikit huruf.",
  more: (n) => `Tampilkan semua ${n} produk`, less: "Tampilkan 12 pertama",
  cols: ["Produk", "Stok", "Titik pesan ulang", "Terjual per hari"],
  testH: "Apakah titik pesan ulang ini terbukti?", testP: "Dihitung dari data sampai Juni 2025, lalu diuji pada Juli sampai Desember 2025 untuk 962 produk. Memesan berdasarkan rata-rata penjualan saja tidak cukup; aturan 95% mencapai targetnya.",
  rules: { average: "Rata-rata penjualan saja", normal: "Rata-rata plus stok pengaman", empirical: "95% periode sebelumnya (dipakai di sini)" }, covered: "periode tercukupi", stock: "hari stok",
  slowH: "Seperlima stok hampir tidak bergerak", slowP: "Sebanyak 241 produk tidak terjual selama 180 hari atau stoknya cukup untuk lebih dari 180 hari. Nilainya sekitar Rp79 juta menurut harga jual, 20% dari total. Berikut 12 yang terbesar.",
  slowCols: ["Produk", "Stok", "Terjual 180 hari", "Nilai", "Terakhir dibeli", "Hitung fisik"], yes: "Ya", no: "Tidak",
  monthsH: "Struk berkurang, nilainya naik", monthsP: "Omzet per hari buka turun 10,3% pada 2024 karena jumlah struk berkurang 16,0%. Pada 2025 omzet naik 4,9% seiring nilai rata-rata struk yang naik 6,4%. Puncaknya selalu di bulan April.",
  perDay: "Omzet per hari buka, juta rupiah", receipts: "struk per hari", openDays: "hari buka",
  onlineH: "Toko lain: kenapa pesanan online dibatalkan", onlineP: "Toko Shopee ini menjual perabot rumah tangga dan tidak terkait dengan apotek. Dari Desember 2023 sampai November 2025, 2.830 dari 20.848 pesanannya dibatalkan (13,6%).",
  reasonH: "Alasan pembatalan", reasons: { "changing the order": "Mengubah barang, alamat, atau voucher", "changed mind or other": "Berubah pikiran atau lainnya", "not paid": "Tidak dibayar", "delivery failed or lost": "Gagal terkirim atau hilang", "seller late, silent or out": "Penjual telat, tidak merespons, atau stok habis" },
  codH: "Pesanan COD yang gagal terkirim", codP: "Porsi pesanan per provinsi, dengan selang 95%. Oranye berarti luar Jawa. Provinsi dengan sedikitnya 150 pesanan.",
  orders: "pesanan", failed: "gagal", limits: "Hanya satu apotek dan satu toko online, jadi hasilnya tidak mewakili yang lain. Harga beli tidak ada di data, jadi laba tidak diketahui. Hari yang tutup dengan stok kosong tidak dihitung dalam permintaan, karena permintaan yang tidak terpenuhi tidak tercatat.",
  src: "Data:", code: "Kode dan metode di GitHub", err: "File data tidak termuat. Buka halaman ini lewat server web (python -m http.server 8000), bukan dengan klik dua kali.", loading: "Memuat data"
}};
const $ = (s) => document.querySelector(s), FIRST = 12, DAY = 864e5;
let lang = "en", D = null, showAll = false;
try { lang = localStorage.getItem("lang") === "id" ? "id" : "en"; } catch {}
const t = () => T[lang], loc = () => (lang === "id" ? "id-ID" : "en-GB");
const num = (x, d = 0) => Number(x).toLocaleString(loc(), { maximumFractionDigits: d, minimumFractionDigits: d });
const rp = (x) => "Rp" + num(x / 1e6, 1) + (lang === "id" ? " juta" : " million");
const date = (s) => s ? new Date(s).toLocaleDateString(loc(), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "–";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";");

function parse(text) {
  const [head, ...rows] = text.trim().split(/\r?\n/).map((l) => [...l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1] ?? m[2]).replace(/""/g, '"')));
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

function strips() {
  const start = Date.UTC(2023, 0, 1), end = Date.UTC(2026, 0, 1), x = (s) => (Date.parse(s) - start) / (end - start) * 1000;
  const years = [2023, 2024, 2025].map((y) => `<span>${y}</span>`).join("");
  $("#strips").innerHTML = D.stockouts.slice(0, FIRST).map((p) => {
    const gaps = D.empty_periods.filter((e) => e.product_name === p.product_name);
    const a = x(p.first_sale), b = x(p.last_sale) + 1000 * DAY / (end - start);
    const ended = p.last_sale < "2025-12-01" ? `<small>${t().lastSold} ${date(p.last_sale)}</small>` : "";
    return `<div class="strip"><span><b>${esc(p.product_name)}</b>${ended}</span>
      <svg class="plot" viewBox="0 0 1000 30" preserveAspectRatio="none" role="img" aria-label="${esc(p.product_name)}: ${p.zero_days} ${t().daysEmpty}, ${num(p.pct_empty, 1)}%">
      <rect x="${a}" y="3" width="${b - a}" height="24" fill="var(--in)"/>${gaps.map((g) => `<rect x="${x(g.empty_from)}" y="3" width="${Math.max(1, x(g.empty_until) - x(g.empty_from))}" height="24" fill="var(--out)" data-tip="${date(g.empty_from)} – ${date(new Date(Date.parse(g.empty_until) - DAY).toISOString())}\n${Math.round((Date.parse(g.empty_until) - Date.parse(g.empty_from)) / DAY)} ${t().daysEmpty}"/>`).join("")}</svg>
      <span class="r">${num(p.zero_days)} ${t().daysEmpty}<small>${rp(p.revenue_at_risk)} ${t().revenue}</small></span></div>`;
  }).join("") + `<div class="strip axis" aria-hidden="true"><span></span><div class="plot">${years}</div><span></span></div>`;
}

function table(el, cols, rows) {
  el.innerHTML = `<thead><tr>${cols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`;
}

function order() {
  const key = `reorder_point_${$("input[name=lead]:checked").value}d`, q = $("#q").value.trim().toLowerCase();
  const due = (p) => +p.stock_2025_12_31 <= +p[key];
  const list = D.reorder_points.filter((p) => q ? p.product_name.toLowerCase().includes(q) : due(p)).sort((a, b) => b.units_per_day - a.units_per_day);
  $("#orderCount").textContent = q ? (list.length ? t().found(list.length) : t().none) : t().count(list.length, D.reorder_points.length);
  table($("#orderT"), t().cols, (showAll ? list : list.slice(0, FIRST)).map((p) => [esc(p.product_name), due(p) ? `<span class="zero">${num(p.stock_2025_12_31)}</span>` : num(p.stock_2025_12_31), num(p[key]), num(p.units_per_day, 1)]));
  $("#orderT").hidden = !list.length;
  $("#more").hidden = list.length <= FIRST;
  $("#more").textContent = showAll ? t().less : t().more(list.length);
  $("#test").innerHTML = D.reorder_rule_test.filter((r) => key.endsWith(r.lead_days + "d")).map((r) => bar(t().rules[r.rule], r.pct_covered, 100, `${num(r.pct_covered, 1)}%`, `${num(r.pct_covered, 1)}% ${t().covered}\n${num(r.median_days_of_stock, 1)} ${t().stock}`, r.rule === "average")).join("");
}
const bar = (name, v, max, label, tip, out) => `<div class="row"><span>${name}</span><div data-tip="${esc(tip)}"><div class="bar${out ? " out" : ""}" style="width:${v / max * 100}%"></div></div><span class="v">${label}</span></div>`;

function slow() {
  table($("#slowT"), t().slowCols, D.slow_stock.slice(0, FIRST).map((p) => [esc(p.product_name), `${num(p.qty)} ${esc(p.unit)}`, num(p.sold_180), rp(p.value_at_price), date(p.last_purchase), p.recount === "1" ? `<span class="zero">${t().yes}</span>` : t().no]));
}

function line() {
  const w = Math.max(320, $("#line").clientWidth), h = 300, L = 30, B = 28, max = 18, m = D.pharmacy_months;
  const v = m.map((r) => r.revenue / r.open_days / 1e6), x = (i) => L + 8 + i * (w - L - 16) / (m.length - 1), y = (n) => h - B - n / max * (h - B - 24);
  $("#line").innerHTML = `<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="${t().perDay}"><text x="0" y="12">${t().perDay}</text>
    ${[0, 5, 10, 15].map((n) => `<line x1="${L}" x2="${w}" y1="${y(n)}" y2="${y(n)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(n) + 5}" text-anchor="end">${n}</text>`).join("")}
    ${[0, 12, 24].map((i) => `<text x="${x(i)}" y="${h - 6}">${m[i].month.slice(0, 4)}</text>`).join("")}
    <path d="M${v.map((n, i) => `${x(i)},${y(n)}`).join("L")}" fill="none" stroke="var(--in)" stroke-width="2" stroke-linejoin="round"/>
    ${[3, 15, 27].map((i) => `<circle cx="${x(i)}" cy="${y(v[i])}" r="4.5" fill="var(--in)" stroke="#fff" stroke-width="2"/><text x="${x(i)}" y="${y(v[i]) - 11}" text-anchor="middle" style="fill:var(--ink)">${num(v[i], 1)}</text>`).join("")}
    ${m.map((r, i) => `<rect x="${x(i) - (w - L) / 72}" y="20" width="${(w - L) / 36}" height="${h - B - 20}" fill="transparent" data-tip="${new Date(r.month + "-01").toLocaleDateString(loc(), { month: "long", year: "numeric", timeZone: "UTC" })}\n${rp(r.revenue / r.open_days)}\n${num(r.invoices / r.open_days)} ${t().receipts}, ${r.open_days} ${t().openDays}"/>`).join("")}</svg>`;
}

function online() {
  const all = D.shopee_reasons.reduce((s, r) => s + +r.cancelled, 0), top = +D.shopee_reasons[0].cancelled;
  $("#reasons").innerHTML = D.shopee_reasons.map((r) => bar(t().reasons[r.reason_group], r.cancelled, top, `${num(r.cancelled)} (${num(r.cancelled / all * 100)}%)`, `COD: ${num(r.cod)}\n${lang === "id" ? "Prabayar" : "Prepaid"}: ${num(r.prepaid)}`)).join("");
  const name = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace("Dki", "DKI");
  $("#cod").innerHTML = D.shopee_cod_provinces.map((p) => `<div class="row"><span>${name(p.province)}</span><div class="ci ${p.on_java === "1" ? "b" : "a"}" data-tip="${num(p.failed)} ${t().failed} / ${num(p.orders)} ${t().orders}\n95%: ${num(p.low, 1)}–${num(p.high, 1)}%"><i style="left:${p.low / 11 * 100}%;width:${(p.high - p.low) / 11 * 100}%"></i><b style="left:${p.pct_failed / 11 * 100}%"></b></div><span class="v">${num(p.pct_failed, 1)}%</span></div>`).join("");
}

function draw() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = t()[e.dataset.t]; });
  document.querySelectorAll("[data-al]").forEach((e) => e.setAttribute("aria-label", t()[e.dataset.al]));
  $("#lang").textContent = t().other; $("#lang").lang = lang === "en" ? "id" : "en";
  if (D) { strips(); order(); slow(); line(); online(); } else $("#strips").textContent = t().loading;
}

$("#lang").onclick = () => { lang = lang === "en" ? "id" : "en"; try { localStorage.setItem("lang", lang); } catch {} draw(); };
document.querySelectorAll("input[name=lead]").forEach((r) => { r.onchange = () => { showAll = false; order(); }; });
$("#q").oninput = () => { showAll = false; if (D) order(); };
$("#more").onclick = () => { showAll = !showAll; order(); };
addEventListener("resize", () => D && line());
const tip = $("#tip");
addEventListener("pointermove", (e) => {
  const el = e.target.closest?.("[data-tip]");
  tip.hidden = !el;
  if (el) { tip.textContent = el.dataset.tip; tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px"; tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 12) + "px"; }
});
addEventListener("scroll", () => { tip.hidden = true; }, { passive: true });

draw();
const files = ["stockouts", "empty_periods", "reorder_points", "reorder_rule_test", "slow_stock", "pharmacy_months", "shopee_reasons", "shopee_cod_provinces"];
Promise.all(files.map(async (f) => { const r = await fetch(`results/${f}.csv`); if (!r.ok) throw Error(f); return [f, parse(await r.text())]; }))
  .then((x) => { D = Object.fromEntries(x); draw(); })
  .catch((e) => { console.error(e); D = null; $("#strips").innerHTML = `<p class="error" data-t="err">${t().err}</p>`; });
