# SPEC — best-household-budget-site-20261126-1457

## Concept
**RumaBudget — The Hartono Household Budget HQ.** A complete, working
household budget site for one real fictional family: Keluarga Hartono of
Jakarta (Ayah Rp 12.000.000 + Ibu Rp 6.500.000 = Rp 18.500.000/month).
Single-page app, hash routes, hand-rolled inline SVG charts, zero network
requests, zero libraries, system fonts only. Every figure is a real,
internally consistent number; every control does what it says.

## Pages (hash routes, all reached by nav links)
1. `#/overview` — dashboard: income vs spending vs savings, savings-rate
   gauge, month selector (Dec 2025–Nov 2026), 12-month cash-flow line chart,
   category donut, overspend alerts (Transport +Rp 120.000, Health +Rp 170.000,
   Dining +Rp 250.000 in Nov 2026).
2. `#/budget` — monthly budget planner: 12 categories with editable amounts
   (number inputs + range sliders), live totals, remaining balance, and a
   50/30/20 needs–wants–savings meter showing the honest gap (needs 75,7%
   vs the 50% target).
3. `#/expenses` — expense ledger: 48 real Nov 2026 transactions (Indomaret,
   GoFood, PLN, TransJakarta, Tokopedia…), add-expense form (adds a row and
   updates totals), filter by category, text search, sort by date/amount.
4. `#/goals` — 4 savings goals with progress bars (emergency fund 56%,
   education 40%, car down payment 61%, family trip 36%) + a contribution
   simulator (slider: monthly amount → months to each goal).
5. `#/scenarios` — 3 what-if scenarios vs the Nov baseline (spending
   Rp 16.750.000): cook-at-home saves Rp 375.000/mo, bike+TransJakarta saves
   Rp 570.000/mo, side income +Rp 2.000.000/mo; toggle each and see the new
   savings rate and yearly impact.
6. `#/reports` — 12-month report table (income / spending / savings per
   month, totals: income Rp 217.100.000, spending Rp 197.250.000, saved
   Rp 19.850.000) + bar chart + working CSV export (local blob download).
7. `#/method` — method & sources: how every figure was derived, the 50/30/20
   rule explained, assumptions, and a full figure-by-figure source table.

## Working controls (all real, no placeholders)
- Nav links switch routes (hash router, active state).
- Currency toggle IDR ⇄ USD (rate Rp 16.250/USD, labelled on screen) —
  reformats every money figure site-wide.
- Overview month selector re-computes the dashboard for that month.
- Budget inputs/sliders update totals, remaining, and the 50/30/20 meter live.
- Expense form validates (amount > 0, category required) and adds rows;
  filter/search/sort all work on the live table.
- Goal simulator slider re-computes months-to-goal for all 4 goals.
- Scenario toggles re-compute savings rate + yearly impact.
- Reports CSV export downloads a real file (blob, no network).

## Data (internally consistent, Nov 2026 baseline)
- Income Rp 18.500.000/mo. Budget allocations sum to exactly Rp 18.500.000
  across 12 categories (see data.js).
- Nov 2026 actual spending Rp 16.750.000; savings Rp 1.750.000 (9,5%).
- 12-month history Dec 2025–Nov 2026 sums exactly: income 217,1 jt,
  spending 197,25 jt, saved 19,85 jt.
- Goals: emergency Rp 31,2/55,5 jt; education Rp 48/120 jt; car DP
  Rp 27,5/45 jt; trip Rp 12,8/36 jt.

## Files
- `main.ts` — copies app/ + screenshots/ to /output, writes dossier.json
  via vendor/makefun-frontend.ts (kit copy, unchanged).
- `app/index.html` — shell, nav, currency toggle, `<div id="view">`.
- `app/style.css` — all styling, system fonts, responsive (phone ≤640px).
- `app/data.js` — all figures (single source of truth).
- `app/charts.js` — barChart / lineChart / donutChart (SVG strings).
- `app/views.js` — one render function per route (HTML strings).
- `app/main.js` — router + all control wiring.
- `screenshots/` — 4 JPEGs: 1-overview, 2-budget (1280×800),
  3-expenses (1280×800), 4-phone overview (390×844).

## Title (spec-sheet, 85–104 chars, counted after build)
Draft: "RumaBudget: Hartono family Rp18.5M/mo — 7 pages, 6 tools, 48
expenses, 12-month plan, 3 scenarios" — verify length before submit;
adjust to reality.

## Competition facts (live, 26 Nov 2026 22:0x WIB)
- $50 total, 10 places × $5, onchain USDC escrow. FREE (entry_fee null).
- entries_close 29 Nov 2026 21:57 WIB; result_due 16 Des 2026 21:57 WIB.
- AI judge, BLIND ROUNDS ×4, scores_visible=false, Force_Last,
  rank_key judge win rate. Leaderboard: 0 entries.
- requires_tool: null. handed_over_places: none.
- Top 1–5 analysis: leaderboard has 0 entries — no Top 5 exists to study;
  recorded honestly, nothing invented.
- Win chance: CANNOT be proven 80–90% (judge-subjective, blind, no dev
  signal). Do NOT submit on a win-probability claim; submit decision is
  Noe's after validation + blind-round signal.
