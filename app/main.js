// RumaBudget app — hash router + all control wiring.
// State: currency (IDR/USD) and selected month live in memory; the month
// selector re-renders the overview. No network requests, no storage writes
// beyond the CSV download the user asks for.

import {
  HOUSEHOLD, INCOME_MONTHLY, CATEGORIES, MONTHS, TRANSACTIONS,
  GOALS, SCENARIOS,
} from './data.js';
import {
  viewOverview, viewBudget, viewExpenses, viewGoals, viewScenarios,
  viewReports, viewMethod,
} from './views.js';

const ROUTES = {
  '/overview': viewOverview,
  '/budget': viewBudget,
  '/expenses': viewExpenses,
  '/goals': viewGoals,
  '/scenarios': viewScenarios,
  '/reports': viewReports,
  '/method': viewMethod,
};

const NAV = [
  ['#/overview', 'Ringkasan'],
  ['#/budget', 'Anggaran'],
  ['#/expenses', 'Pengeluaran'],
  ['#/goals', 'Target'],
  ['#/scenarios', 'Skenario'],
  ['#/reports', 'Laporan'],
  ['#/method', 'Metode'],
];

const state = {
  currency: 'IDR',
  month: MONTHS[MONTHS.length - 1].key,
  extraTx: [],
};

function fmtMoney(n) {
  const v = Math.round(n);
  if (state.currency === 'USD') {
    const usd = v / HOUSEHOLD.usdRate;
    return '$' + usd.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }
  return 'Rp ' + v.toLocaleString('id-ID');
}

function fmtShort(n) {
  if (state.currency === 'USD') return fmtMoney(n);
  if (Math.abs(n) >= 1000000) {
    const jt = Math.round((n / 1000000) * 10) / 10;
    return 'Rp ' + String(jt).replace('.', ',') + ' jt';
  }
  return fmtMoney(n);
}

const viewEl = document.getElementById('view');
const navEl = document.getElementById('nav');

function renderNav(route) {
  navEl.innerHTML = NAV.map(([href, label]) => {
    const active = '#'.concat(route) === href ? ' aria-current="page"' : '';
    const cls = '#'.concat(route) === href ? ' class="active"' : '';
    return `<a href="${href}"${cls}${active}>${label}</a>`;
  }).join('');
}

function currentRoute() {
  const hash = window.location.hash || '#/overview';
  const path = hash.slice(1);
  return ROUTES[path] ? path : '/overview';
}

function render() {
  const route = currentRoute();
  renderNav(route);
  const view = ROUTES[route];
  viewEl.innerHTML = view({ fmt: fmtMoney, fmtShort, month: state.month });
  wireRoute(route);
  window.scrollTo(0, 0);
}

function wireRoute(route) {
  if (route === '/overview') {
    const sel = document.getElementById('monthSel');
    if (sel) sel.addEventListener('change', () => { state.month = sel.value; render(); });
  }
  if (route === '/budget') wireBudget();
  if (route === '/expenses') wireExpenses();
  if (route === '/goals') wireGoals();
  if (route === '/scenarios') wireScenarios();
  if (route === '/reports') wireReports();
}

function wireBudget() {
  const inputs = [...document.querySelectorAll('[data-budget]')];
  const sliders = [...document.querySelectorAll('[data-slider]')];
  const totalCell = document.getElementById('totalBudget');
  const remainCell = document.getElementById('remainingCell');
  function sync() {
    let total = 0;
    for (const inp of inputs) {
      const v = Math.max(0, Number(inp.value) || 0);
      total += v;
      const cat = CATEGORIES.find((c) => c.id === inp.dataset.budget);
      if (cat) cat.budget = v;
    }
    if (totalCell) totalCell.innerHTML = '<strong>' + fmtMoney(total) + '</strong>';
    if (remainCell) {
      const left = INCOME_MONTHLY - total;
      remainCell.innerHTML = '<strong>Sisa: ' + fmtMoney(left) + '</strong>';
      remainCell.style.color = left < 0 ? '#dc2626' : '#059669';
    }
  }
  for (const inp of inputs) {
    inp.addEventListener('input', () => {
      const s = sliders.find((x) => x.dataset.slider === inp.dataset.budget);
      if (s) s.value = inp.value;
      sync();
    });
  }
  for (const s of sliders) {
    s.addEventListener('input', () => {
      const inp = inputs.find((x) => x.dataset.budget === s.dataset.slider);
      if (inp) inp.value = s.value;
      sync();
    });
  }
}

function wireExpenses() {
  const body = document.getElementById('txBody');
  const count = document.getElementById('txCount');
  const filter = document.getElementById('filterCat');
  const search = document.getElementById('searchTx');
  const sort = document.getElementById('sortTx');
  const form = document.getElementById('addExpense');
  const msg = document.getElementById('formMsg');

  function catLabel(id) {
    const c = CATEGORIES.find((x) => x.id === id);
    return c ? c.label : id;
  }
  function applyFilter() {
    const f = filter.value;
    const q = (search.value || '').trim().toLowerCase();
    let shown = 0;
    const rows = [...body.querySelectorAll('tr')];
    for (const r of rows) {
      const okCat = f === 'all' || r.dataset.cat === f;
      const okQ = !q || (r.dataset.search || '').includes(q);
      r.style.display = okCat && okQ ? '' : 'none';
      if (okCat && okQ) shown += 1;
    }
    if (count) count.textContent = shown + ' transaksi ditampilkan';
  }
  function applySort() {
    const rows = [...body.querySelectorAll('tr')];
    const mode = sort.value;
    rows.sort((a, b) => {
      if (mode === 'amount-desc') return Number(b.dataset.amount) - Number(a.dataset.amount);
      if (mode === 'amount-asc') return Number(a.dataset.amount) - Number(b.dataset.amount);
      return 0; // date: keep insertion order (newest first)
    });
    for (const r of rows) body.appendChild(r);
  }
  filter.addEventListener('change', applyFilter);
  search.addEventListener('input', applyFilter);
  sort.addEventListener('change', () => { applySort(); applyFilter(); });

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const date = document.getElementById('fDate').value.trim();
    const merchant = document.getElementById('fMerchant').value.trim();
    const cat = document.getElementById('fCat').value;
    const amount = Number(document.getElementById('fAmount').value);
    const note = document.getElementById('fNote').value.trim() || 'Tanpa catatan';
    if (!merchant || !date || !(amount > 0)) {
      msg.textContent = 'Isi merchant, tanggal, dan jumlah lebih dari 0.';
      return;
    }
    const tr = document.createElement('tr');
    tr.dataset.cat = cat;
    tr.dataset.amount = String(amount);
    tr.dataset.date = date;
    tr.dataset.search = (merchant + ' ' + note).toLowerCase();
    tr.innerHTML = '<td>' + date.replace(/</g, '&lt;') + '</td><td><strong>' +
      merchant.replace(/</g, '&lt;') + '</strong><br><span class="muted">' +
      note.replace(/</g, '&lt;') + '</span></td><td>' + catLabel(cat) +
      '</td><td class="num">' + fmtMoney(amount) + '</td>';
    body.prepend(tr);
    state.extraTx.push({ date, cat, merchant, note, amount });
    msg.textContent = 'Ditambahkan: ' + merchant + ' — ' + fmtMoney(amount) + '.';
    form.reset();
    document.getElementById('fDate').value = '26 Nov';
    applyFilter();
  });
}

function wireGoals() {
  const range = document.getElementById('simRange');
  const value = document.getElementById('simValue');
  const etas = [...document.querySelectorAll('.goal-eta')];
  function update() {
    const monthly = Number(range.value);
    value.textContent = fmtMoney(monthly);
    for (const el of etas) {
      const g = GOALS.find((x) => x.id === el.dataset.goal);
      if (!g) continue;
      const left = Math.max(0, g.target - g.saved);
      el.textContent = left === 0 ? 'Tercapai' : Math.ceil(left / monthly) + ' bln';
    }
  }
  range.addEventListener('input', update);
}

function wireScenarios() {
  const boxes = [...document.querySelectorAll('[data-scenario]')];
  const out = document.getElementById('comboOut');
  const baseSave = 1750000;
  function update() {
    let delta = 0;
    for (const b of boxes) {
      if (b.checked) {
        const s = SCENARIOS.find((x) => x.id === b.dataset.scenario);
        if (s) delta += s.monthlyDelta;
      }
    }
    const total = baseSave + delta;
    const rate = Math.round((total / INCOME_MONTHLY) * 1000) / 10;
    out.innerHTML = 'Tabungan bulanan: <strong>' + fmtMoney(total) + '</strong> · tingkat tabungan: <strong>' +
      rate + '%</strong> · tambahan per tahun: <strong>' + fmtMoney(delta * 12) + '</strong>';
  }
  for (const b of boxes) b.addEventListener('change', update);
}

function wireReports() {
  const btn = document.getElementById('csvBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const head = 'Bulan,Penghasilan (Rp),Belanja (Rp),Ditabung (Rp),Catatan\n';
    const lines = MONTHS.map((m) =>
      [m.label, m.income, m.spending, m.saved, '"' + m.note.replace(/"/g, '""') + '"'].join(',')).join('\n');
    const blob = new Blob([head + lines + '\n'], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rumabudget-laporan-12-bulan.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

document.getElementById('currencyToggle').addEventListener('click', (ev) => {
  state.currency = state.currency === 'IDR' ? 'USD' : 'IDR';
  ev.currentTarget.textContent = state.currency === 'IDR' ? 'Tampilkan USD ($)' : 'Tampilkan Rupiah (Rp)';
  render();
});

window.addEventListener('hashchange', render);
render();
