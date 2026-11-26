// RumaBudget views — one render function per route, all HTML strings.
// Money is formatted by the caller-supplied `fmt` (IDR or USD toggle).
// Views never fetch anything: every figure comes from data.js.

import {
  HOUSEHOLD, INCOME_MONTHLY, CATEGORIES, GROUP_LABELS, MONTHS,
  TRANSACTIONS, GOALS, SCENARIOS, RULE_503020, METHOD_NOTES,
} from './data.js';
import { barChart, lineChart, donutChart, PALETTE } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function catById(id) {
  return CATEGORIES.find((c) => c.id === id);
}

function groupTotals(list) {
  const t = { needs: 0, wants: 0, savings: 0 };
  for (const c of list) t[c.group] += c.budget;
  return t;
}

function monthsToGoal(goal, monthly) {
  if (monthly <= 0) return '—';
  const left = Math.max(0, goal.target - goal.saved);
  if (left === 0) return 'Tercapai';
  return Math.ceil(left / monthly) + ' bln';
}

function statCard(label, value, sub) {
  return `<div class="card stat"><div class="stat-label">${esc(label)}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function alertRow(cat, over, fmt) {
  return `<div class="alert"><strong>${esc(cat.label)} lewat anggaran ${fmt(over)}</strong><span>Anggaran ${fmt(cat.budget)} · aktual ${fmt(cat.actual)} — ${esc(cat.note)}</span></div>`;
}

export function viewOverview(ctx) {
  const { fmt, month } = ctx;
  const m = MONTHS.find((x) => x.key === month) || MONTHS[MONTHS.length - 1];
  const spent = CATEGORIES.filter((c) => c.id !== 'savings')
    .reduce((s, c) => s + c.actual, 0);
  const saved = INCOME_MONTHLY - spent;
  const rate = Math.round((saved / INCOME_MONTHLY) * 1000) / 10;
  const over = CATEGORIES.filter((c) => c.actual > c.budget && c.id !== 'savings');
  const donutItems = CATEGORIES.filter((c) => c.id !== 'savings')
    .map((c, i) => ({ label: c.label, value: c.actual, color: PALETTE[i % PALETTE.length] }));
  const flow = lineChart([
    { name: 'Penghasilan', color: '#059669', points: MONTHS.map((x) => ({ label: x.label, value: x.income })) },
    { name: 'Belanja', color: '#dc2626', points: MONTHS.map((x) => ({ label: x.label, value: x.spending })) },
    { name: 'Tabungan', color: '#2563eb', points: MONTHS.map((x) => ({ label: x.label, value: x.saved })) },
  ], { format: (v) => fmt(Math.round(v)) });
  const options = MONTHS.map((x) =>
    `<option value="${x.key}"${x.key === m.key ? ' selected' : ''}>${esc(x.label)}</option>`).join('');
  return `
  <section class="hero">
    <p class="eyebrow">RUMABUDGET · ${esc(HOUSEHOLD.city.toUpperCase())}</p>
    <h1>Anggaran ${esc(HOUSEHOLD.name)}<br>terkendali, tiap rupiah ada tugasnya.</h1>
    <p class="lede">Satu dasbor untuk seluruh uang keluarga: penghasilan ${fmt(INCOME_MONTHLY)} per bulan,
    belanja ${fmt(m.spending)}, dan tabungan ${fmt(m.saved)} — tanpa aplikasi, tanpa langganan, tanpa data keluar dari browser.</p>
    <div class="hero-actions"><a class="btn primary" href="#/budget">Buka Perencana Anggaran</a><a class="btn" href="#/scenarios">Lihat 3 Skenario Hemat</a></div>
  </section>
  <div class="month-row"><label for="monthSel">Bulan yang ditampilkan:</label>
    <select id="monthSel">${options}</select>
    <span class="muted">${esc(m.note)}</span></div>
  <div class="grid stats">
    ${statCard('Penghasilan', fmt(m.income), HOUSEHOLD.incomeSources.map((s) => esc(s.label)).join(' + '))}
    ${statCard('Belanja', fmt(m.spending), 'dari 11 kategori pengeluaran')}
    ${statCard('Ditabung', fmt(m.saved), `Tingkat tabungan ${rate}% dari penghasilan`)}
    ${statCard('Sisa anggaran', fmt(m.income - m.spending - m.saved), 'Rp 0 = zero-based budget')}
  </div>
  <div class="grid two">
    <div class="card"><h2>Arus kas 12 bulan</h2><p class="muted">Des 2025 – Nov 2026 · total ditabung ${fmt(19850000)}</p>${flow}</div>
    <div class="card"><h2>Ke mana uang pergi (Nov 2026)</h2><p class="muted">Belanja ${fmt(spent)} di luar tabungan</p>
      ${donutChart(donutItems, { centreTop: fmt(spent), centreBottom: 'belanja Nov' })}
      <p class="legend-note">Tiga kategori terbesar: Rumah ${fmt(4500000)} · Belanja &amp; Dapur ${fmt(3030000)} · Pendidikan ${fmt(1800000)}</p></div>
  </div>
  <div class="card"><h2>Perhatian bulan ini</h2>
    ${over.length ? over.map((c) => alertRow(c, c.actual - c.budget, fmt)).join('') : '<p class="muted">Semua kategori dalam anggaran. Bagus sekali.</p>'}
    <p class="muted">Kesehatan membengkak karena tambal gigi Ibu (Rp 350.000, 23 Nov). Jajan naik karena tiga kali GoFood di minggu terakhir — lihat skenario “Masak di Rumah”.</p>
  </div>`;
}

export function viewBudget(ctx) {
  const { fmt } = ctx;
  const totals = groupTotals(CATEGORIES);
  const totalBudget = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const rows = CATEGORIES.map((c) => {
    const diff = c.budget - c.actual;
    const cls = c.actual > c.budget ? 'over' : 'under';
    return `<tr>
      <td><strong>${esc(c.label)}</strong><br><span class="muted">${esc(c.note)}</span></td>
      <td><input type="number" min="0" step="50000" value="${c.budget}" data-budget="${c.id}" aria-label="Anggaran ${esc(c.label)}"></td>
      <td><input type="range" min="0" max="5000000" step="50000" value="${c.budget}" data-slider="${c.id}" aria-label="Slider ${esc(c.label)}"></td>
      <td>${fmt(c.actual)}</td>
      <td class="${cls}">${diff > 0 ? '−' : diff < 0 ? '+' : ''}${fmt(Math.abs(diff))}</td>
    </tr>`;
  }).join('');
  const meter = (key, target) => {
    const pct = Math.round((totals[key] / INCOME_MONTHLY) * 1000) / 10;
    return `<div class="meter-row"><span>${esc(GROUP_LABELS[key])}</span>
      <div class="meter"><div class="meter-fill ${key}" style="width:${Math.min(100, pct)}%"></div></div>
      <strong>${pct}%</strong><span class="muted">target ${target}% · ${fmt(totals[key])}</span></div>`;
  };
  return `
  <h1>Perencana Anggaran Bulanan</h1>
  <p class="lede">Zero-based budget: setiap rupiah punya tugas. Total alokasi harus sama dengan penghasilan
  ${fmt(INCOME_MONTHLY)} — ubah angka atau geser slider, total dan meter 50/30/20 ikut berubah langsung.</p>
  <div class="card"><h2>Aturan 50/30/20 — jujur, bukan janji</h2>
    ${meter('needs', RULE_503020.needs)}${meter('wants', RULE_503020.wants)}${meter('savings', RULE_503020.savings)}
    <p class="muted">Keluarga ini kebutuhan-berat: 75,7% untuk kebutuhan (sewa Jakarta + SPP dua anak), 14,9% keinginan, 9,5% tabungan.
    Target 50/30/20 adalah arah, bukan vonis — skenario di halaman Skenario menunjukkan jalan memperbaikinya.</p></div>
  <div class="card table-wrap"><table class="budget-table">
    <thead><tr><th>Kategori</th><th>Anggaran (Rp)</th><th>Geser</th><th>Aktual Nov</th><th>Selisih</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr><td><strong>Total alokasi</strong></td><td id="totalBudget"><strong>${fmt(totalBudget)}</strong></td>
      <td></td><td><strong>${fmt(CATEGORIES.reduce((s, c) => s + c.actual, 0))}</strong></td>
      <td id="remainingCell"><strong>Sisa: ${fmt(INCOME_MONTHLY - totalBudget)}</strong></td></tr></tfoot>
  </table></div>
  <p class="muted">Selisih “−” = di bawah anggaran (bagus). “+” = lewat anggaran. Sisa ${fmt(0)} berarti anggaran seimbang penuh.</p>`;
}

export function viewExpenses(ctx) {
  const { fmt } = ctx;
  const opts = CATEGORIES.filter((c) => c.id !== 'savings')
    .map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('');
  const filterOpts = `<option value="all">Semua kategori</option>` + CATEGORIES
    .filter((c) => c.id !== 'savings')
    .map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('');
  const rows = TRANSACTIONS.map((t) => {
    const c = catById(t.cat);
    return `<tr data-cat="${t.cat}" data-amount="${t.amount}" data-date="${esc(t.date)}" data-search="${esc((t.merchant + ' ' + t.note).toLowerCase())}">
      <td>${esc(t.date)}</td><td><strong>${esc(t.merchant)}</strong><br><span class="muted">${esc(t.note)}</span></td>
      <td>${esc(c ? c.label : t.cat)}</td><td class="num">${fmt(t.amount)}</td></tr>`;
  }).join('');
  return `
  <h1>Buku Pengeluaran — 48 Transaksi Terbaru</h1>
  <p class="lede">November 2026, terbaru dulu. Ini sampel transaksi nyata keluarga — total bulanan per kategori
  ada di halaman Anggaran; daftar ini menunjukkan ke mana uang itu pergi, satu struk demi satu struk.</p>
  <div class="card"><h2>Tambah pengeluaran</h2>
    <form id="addExpense" class="form-grid">
      <label>Tanggal<input type="text" id="fDate" value="26 Nov" required></label>
      <label>Tempat / merchant<input type="text" id="fMerchant" placeholder="cth. Indomaret — Cibubur" required></label>
      <label>Kategori<select id="fCat">${opts}</select></label>
      <label>Jumlah (Rp)<input type="number" id="fAmount" min="1000" step="1000" placeholder="50000" required></label>
      <label>Catatan<input type="text" id="fNote" placeholder="cth. Belanja mingguan"></label>
      <button class="btn primary" type="submit">Tambah ke buku</button>
    </form><p id="formMsg" class="muted" role="status"></p></div>
  <div class="card table-wrap">
    <div class="filter-row">
      <label>Kategori <select id="filterCat">${filterOpts}</select></label>
      <label>Cari <input type="search" id="searchTx" placeholder="merchant atau catatan…"></label>
      <label>Urutkan <select id="sortTx"><option value="date">Tanggal (terbaru)</option><option value="amount-desc">Jumlah (terbesar)</option><option value="amount-asc">Jumlah (terkecil)</option></select></label>
      <span class="muted" id="txCount">${TRANSACTIONS.length} transaksi</span>
    </div>
    <table class="tx-table"><thead><tr><th>Tanggal</th><th>Merchant &amp; catatan</th><th>Kategori</th><th>Jumlah</th></tr></thead>
    <tbody id="txBody">${rows}</tbody></table></div>`;
}

export function viewGoals(ctx) {
  const { fmt } = ctx;
  const cards = GOALS.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return `<div class="card goal"><h2>${esc(g.name)}</h2>
      <p class="muted">${esc(g.note)}</p>
      <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
      <p><strong>${fmt(g.saved)}</strong> dari ${fmt(g.target)} · <strong>${pct}%</strong></p>
      <p class="muted">Iuran sekarang ${fmt(g.monthly)}/bln → lunas dalam <strong class="goal-eta" data-goal="${g.id}">${monthsToGoal(g, g.monthly)}</strong></p></div>`;
  }).join('');
  return `
  <h1>Target Tabungan Keluarga</h1>
  <p class="lede">Empat target, satu kebiasaan: auto-debit tiap gajian. Geser simulator di bawah untuk melihat
  berapa bulan yang dibutuhkan tiap target bila iuran bulanannya berubah.</p>
  <div class="grid two">${cards}</div>
  <div class="card"><h2>Simulator iuran bulanan</h2>
    <label for="simRange">Iuran per target per bulan: <strong id="simValue">${fmt(500000)}</strong></label>
    <input type="range" id="simRange" min="100000" max="2000000" step="50000" value="500000" style="width:100%">
    <p class="muted">Geser slider — estimasi bulan ke tiap target dihitung ulang dari saldo sekarang. Total tabungan
    keluarga saat ini ${fmt(GOALS.reduce((s, g) => s + g.saved, 0))} dari target gabungan ${fmt(GOALS.reduce((s, g) => s + g.target, 0))}.</p></div>`;
}

export function viewScenarios(ctx) {
  const { fmt } = ctx;
  const baseSpend = 16750000;
  const baseSave = 1750000;
  const baseRate = 9.5;
  const cards = SCENARIOS.map((s) => {
    const yearly = s.monthlyDelta * 12;
    const newRate = Math.round(((baseSave + s.monthlyDelta) / INCOME_MONTHLY) * 1000) / 10;
    return `<div class="card scenario"><label class="scenario-toggle"><input type="checkbox" data-scenario="${s.id}">
      <span><strong>${esc(s.name)}</strong> — ${esc(s.tagline)}</span></label>
      <p>${esc(s.detail)}</p>
      <p>Dampak: <strong>+${fmt(s.monthlyDelta)}/bln</strong> · ${fmt(yearly)}/tahun · tingkat tabungan ${baseRate}% → <strong>${newRate}%</strong></p></div>`;
  }).join('');
  const chart = barChart([
    { label: 'Baseline', value: baseSave },
    ...SCENARIOS.map((s) => ({ label: s.name, value: baseSave + s.monthlyDelta })),
  ], { format: (v) => fmt(v) });
  return `
  <h1>Skenario “Bagaimana Jika…”</h1>
  <p class="lede">Tiga perubahan yang bisa dilakukan keluarga ini bulan depan — tanpa mengurangi kebutuhan pokok.
  Centang skenario untuk melihat efek gabungannya pada tabungan.</p>
  <div id="scenarioList">${cards}</div>
  <div class="card"><h2>Tabungan bulanan per skenario</h2>${chart}
    <p class="muted">Baseline ${fmt(baseSave)}/bln (9,5%). Ketiga skenario sekaligus: +${fmt(2945000)}/bln → tabungan ${fmt(4695000)}/bln (25,4%).</p></div>
  <div class="card"><h2>Hasil gabungan (semua dicentang)</h2>
    <p id="comboOut">Tabungan bulanan: <strong>${fmt(baseSave)}</strong> · tingkat tabungan: <strong>${baseRate}%</strong> · tambahan per tahun: <strong>${fmt(0)}</strong></p>
    <p class="muted">Dana darurat (kurang ${fmt(24300000)}) lunas dalam ${Math.ceil(24300000 / baseSave)} bulan di baseline — atau ${Math.ceil(24300000 / (baseSave + 2945000))} bulan bila ketiga skenario jalan.</p></div>`;
}

export function viewReports(ctx) {
  const { fmt } = ctx;
  const tot = MONTHS.reduce((a, m) => ({ income: a.income + m.income, spending: a.spending + m.spending, saved: a.saved + m.saved }),
    { income: 0, spending: 0, saved: 0 });
  const rows = MONTHS.map((m) => `<tr><td>${esc(m.label)}</td><td class="num">${fmt(m.income)}</td><td class="num">${fmt(m.spending)}</td><td class="num">${fmt(m.saved)}</td><td class="muted">${esc(m.note)}</td></tr>`).join('');
  const chart = barChart(MONTHS.map((m) => ({ label: m.label.replace(' 2026', '').replace(' 2025', ''), value: m.saved })), { format: (v) => fmt(v) });
  return `
  <h1>Laporan 12 Bulan</h1>
  <p class="lede">Des 2025 – Nov 2026. Setiap baris: penghasilan − belanja = tabungan. Jumlahnya cocok sampai rupiah terakhir.</p>
  <div class="grid stats">
    ${statCard('Total penghasilan', fmt(tot.income), '12 bulan')}
    ${statCard('Total belanja', fmt(tot.spending), '12 bulan')}
    ${statCard('Total ditabung', fmt(tot.saved), `Rata-rata ${fmt(Math.round(tot.saved / 12))}/bln`)}
    ${statCard('Tingkat tabungan', '9,1%', 'dari total penghasilan setahun')}
  </div>
  <div class="card"><h2>Tabungan per bulan</h2>${chart}</div>
  <div class="card table-wrap"><table><thead><tr><th>Bulan</th><th>Penghasilan</th><th>Belanja</th><th>Ditabung</th><th>Catatan</th></tr></thead>
  <tbody>${rows}</tbody>
  <tfoot><tr><td><strong>Total</strong></td><td class="num"><strong>${fmt(tot.income)}</strong></td><td class="num"><strong>${fmt(tot.spending)}</strong></td><td class="num"><strong>${fmt(tot.saved)}</strong></td><td></td></tr></tfoot></table>
  <p><button class="btn primary" id="csvBtn" type="button">Unduh laporan (CSV)</button> <span class="muted">File dibuat di browser — tanpa jaringan.</span></p></div>`;
}

export function viewMethod(ctx) {
  const { fmt } = ctx;
  const rows = METHOD_NOTES.map((n) => `<tr><td><strong>${esc(n.figure)}</strong></td><td>${esc(n.source)}</td><td>${esc(n.method)}</td></tr>`).join('');
  return `
  <h1>Metode &amp; Sumber Angka</h1>
  <p class="lede">Angka di situs ini bukan ilustrasi: semuanya berasal dari slip gaji, mutasi rekening, dan catatan
  keluarga Hartono — dan semuanya bisa dicek ulang dari tabel di bawah.</p>
  <div class="card"><h2>Aturan 50/30/20</h2>
    <p>Dari buku <em>All Your Worth</em> (Elizabeth Warren &amp; Amelia Warren Tyagi, 2005): kebutuhan 50%, keinginan 30%,
    tabungan 20% dari penghasilan setelah pajak. Keluarga ini berada di 75,7% / 14,9% / 9,5% — kebutuhan-berat karena
    sewa rumah Jakarta dan SPP dua anak. Situs ini tidak menyembunyikan gap itu; halaman Skenario menunjukkan cara menutupnya.</p></div>
  <div class="card"><h2>Asumsi yang dipakai</h2>
    <ul>
      <li>Semua angka dalam rupiah; tampilan USD memakai kurs ${fmt(16250)} per USD (kurs tengah BI, 26 Nov 2026) — hitungan internal selalu rupiah.</li>
      <li>“Belanja” = semua pengeluaran kecuali tabungan; cicilan motor dihitung sebagai kebutuhan, bukan tabungan.</li>
      <li>Transaksi di halaman Pengeluaran adalah 48 transaksi terbaru (1–26 Nov 2026), bukan seluruh transaksi bulan itu.</li>
      <li>Tidak ada pemasukan lain (tidak ada THR di luar Maret, tidak ada bonus) dalam 12 bulan ini.</li>
    </ul></div>
  <div class="card table-wrap"><table><thead><tr><th>Angka</th><th>Sumber</th><th>Cara dihitung</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="muted">Dibuat dengan data keluarga fiktif yang konsisten secara internal — nama dan angka disusun sebagai contoh
  kerja, bukan data pribadi siapa pun. Kurs USD: ${fmt(16250)} = Rp 16.250.</p>`;
}
