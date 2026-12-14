# DESIGN.md: Visual upgrade for the Endek Ayuwindy Bali ERP

## 0. Instructions for the coding agent

The app already exists (plain HTML, CSS, JS, Bootstrap 5.3, Bootstrap Icons, Chart.js). **This is a visual upgrade, not a rebuild.** Read `PRD.md`, `README.md` and the current code before editing.

Do not change:
- Business rules, `js/services/*`, `db.js`, seed data, table and field names, stored status values, routes, role access. The only allowed service edit is wrapping user-facing messages in `t()` (section 9).
- Element IDs, event handlers and form field names that JS depends on. If markup must change, update the matching JS in the same step.
- The demo shortcut buttons and English button labels, because the README demo script uses them.

Constraints: no build step, no npm, no ES modules, no `fetch()` of local files. The app must still open by double-clicking `index.html`.

## 1. Direction

**Clean white, Balinese thread.** A calm, white working screen where the data is easy to scan, with color taken from dyed endek thread: indigo, deep red and gold.

Reference image: the "Sypher" logistics dashboard. Take from it:
- Flat white sections split by 1px lines, not floating cards with heavy shadows
- Big plain numbers with small grey labels
- Segmented bars showing proportions
- Airy tables, about 48px per row, thin row lines only
- Underline or soft-pill tabs for filters

Do not take from it: the top navigation (PRD section 7 requires a left sidebar), the green color scheme, fake sparklines, or data this app does not have.

The one distinctive element is the **ikat edge** (section 5). Everything else stays quiet.

## 2. Color

This replaces the suggested PRD palette: indigo stays, cream becomes near-white, terracotta becomes a deeper dye red, and the sidebar turns white.

| Token | Hex | Use |
|---|---|---|
| `--white` | `#FFFFFF` | Main surface, sidebar, top bar |
| `--kapas` (raw cotton) | `#FAF8F5` | Page background, table header, hover |
| `--garis` (line) | `#E8E4DE` | Borders and dividers |
| `--arang` (charcoal) | `#1C1B22` | Main text |
| `--abu` (grey) | `#6B6773` | Labels, secondary text |
| `--nila` (indigo) | `#1F2A5A` | Primary buttons, active menu, links, headings |
| `--kesumba` (dye red) | `#A4303F` | Accent, ikat edge, destructive actions |
| `--emas` (gold) | `#C99A3B` | Songket highlight. **Decoration and chart fills only, never text on white** (contrast 2.6:1) |

Rough balance: 90% white and cotton, 7% indigo, 3% red and gold.

```css
:root {
  --white:#FFFFFF; --kapas:#FAF8F5; --garis:#E8E4DE;
  --arang:#1C1B22; --abu:#6B6773;
  --nila:#1F2A5A; --nila-hover:#161F46; --nila-soft:#EEF0F8;
  --kesumba:#A4303F; --kesumba-hover:#852532;
  --emas:#C99A3B;
  --radius-control:8px; --radius-panel:12px;
  --shadow-float:0 8px 24px rgba(31,42,90,.12); /* dropdowns, modals, toasts only */

  --bs-body-bg:var(--kapas); --bs-body-color:var(--arang);
  --bs-border-color:var(--garis);
  --bs-primary:#1F2A5A; --bs-primary-rgb:31,42,90;
  --bs-link-color-rgb:31,42,90; --bs-link-hover-color-rgb:22,31,70;
}
.btn-primary {
  --bs-btn-bg:var(--nila); --bs-btn-border-color:var(--nila);
  --bs-btn-hover-bg:var(--nila-hover); --bs-btn-hover-border-color:var(--nila-hover);
  --bs-btn-active-bg:var(--nila-hover); --bs-btn-active-border-color:var(--nila-hover);
  --bs-btn-disabled-bg:var(--nila); --bs-btn-disabled-border-color:var(--nila);
}
```

One primary (indigo) button per screen. Other actions are white with a `--garis` border. Red is only for destructive actions.

### Status badges

Soft background, dark text, 6px dot. Always show the word, never color alone.

| Status | Background | Text |
|---|---|---|
| Confirmed, Waiting | `#EEF0F8` | `#1F2A5A` |
| In Production, In Progress | `#FCF3E0` | `#85580A` |
| Ready for Delivery | `#E4F3F4` | `#0F6670` |
| Delivered | `#F1ECF9` | `#5B3A8C` |
| Completed, Paid, Done, OK | `#E6F4EC` | `#1B6B4A` |
| Unpaid, Low, Overdue | `#FCEBEC` | `#A4232B` |
| Partially Paid | `#FCF3E0` | `#85580A` |
| Pending | `#F1EFEB` | `#55515C` |

Keep one badge helper in `utils.js` and use it everywhere.

## 3. Typography

One family: **Plus Jakarta Sans** (Google Fonts, weights 400, 500, 600, 700), fallback `system-ui, -apple-system, "Segoe UI", sans-serif`.

| Role | Size / weight |
|---|---|
| Page title | 24px / 700 |
| Section title | 18px / 600 |
| Big number | 28px / 700 |
| Body, table | 14px / 400 |
| Label, table header | 12px / 500, `--abu` |

- Sentence case everywhere. No all-caps labels.
- `font-variant-numeric: tabular-nums` on money, quantities and dates.
- Money and quantity columns are right-aligned.
- Inputs are 16px on phones to stop zoom on focus.

## 4. Layout

```
+-----------+------------------------------------------+
| ikat edge (4px, full width)                          |
+-----------+------------------------------------------+
| Logo      | Page title          [EN|ID]  User  Logout|
|           +------------------------------------------+
| Dashboard |                                          |
| Sales     |   content, max-width 1360px, 24px gap    |
| Inventory |                                          |
| Production|                                          |
| Finance   |                                          |
| Settings  |                                          |
+-----------+------------------------------------------+
  240px
```

- Sidebar: white, right border. Group names in 12px grey, sentence case. Active item: `--nila-soft` background, indigo text, 3px `--kesumba` bar on the left.
- Top bar: 64px, white, bottom border. Name and role as two small lines.
- Panels: white, 1px `--garis` border, 12px radius, 20px padding, no shadow.
- List pages: title and main button on one row, then filter tabs and search, then the table. All in one panel.
- Detail pages: breadcrumb, title with status badge, then two columns (details 2/3, actions 1/3).
- Under 992px: sidebar becomes a drawer with a dark overlay. Under 768px: one column, tables scroll inside their panel, buttons at least 44px tall.

## 5. The ikat edge

Endek is weft ikat: the thread is tied and dyed before weaving, so pattern edges come out stepped and slightly uneven. Show this as a thin stepped band.

```css
.ikat-edge {
  height:8px;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='8'%3E%3Cpath fill='%23A4303F' d='M0 0h32v2h-4v2h-4v2h-4v2h-8V6H8V4H4V2H0z'/%3E%3Cpath fill='%23C99A3B' d='M14 2h4v2h-4z'/%3E%3C/svg%3E") repeat-x;
}
.ikat-edge--thin { height:4px; background-size:16px 4px; }
```

Use it in only three places: top of the app (thin), login brand panel, and printed or empty states. Never behind text or tables.

## 6. Screens

### Login
Problems now: the logo circle is stretched into an oval, a dark gradient fills the screen, and the Admin badge leaves out Finance.

- Desktop: two halves. Left is solid `--nila` with the business name, "Singaraja, Bali" and the ikat edge along its inner side. Right is white with the form, 360px wide.
- Phone: brand becomes a short header above the form.
- Logo: fixed 64x64, `flex-shrink:0`, so it stays round.
- Demo accounts: three full-width rows with one neutral style. Labels: "All modules", "Sales, inventory, finance", "Production". Keep click to autofill.
- Sign-in button: indigo. Error: red soft alert above the button.

### Dashboard
Keep exactly the six PRD widgets, all from live data, all clickable.

```
+----------------------------+-------------------------+
| 1 Sales this month         | 5 Unpaid invoices       |
|   big number + monthly bars|   total + segmented bar |
+----------------------------+-------------------------+
| 6 Profit                                             |
|   Revenue | Production cost | Profit  + bar chart    |
+----------------------------+-------------------------+
| 2 Stock level              | 3 Orders by status      |
|   bar per material,        |   doughnut + 4 stage    |
|   marker at minimum        |   counts in a row       |
+----------------------------+-------------------------+
| 4 Production progress and late orders (table)        |
+------------------------------------------------------+
```

- Widget 5 segmented bar: paid, outstanding on partially paid, outstanding on unpaid. Compute from `invoices` and `payments`.
- Widget 6 chart: revenue, cost and profit for orders that have an invoice, grouped by order month (PRD 6.11).
- Supervisor sees only the production view, full width.
- Do not invent percentages or trends the data cannot support.

### Lists (customers, orders, materials, invoices, payments, transactions, profit)
- Header row on `--kapas`, sticky when the list is long. No vertical lines, no zebra stripes. Row hover `--kapas`.
- Status filters as pill tabs with counts.
- Invoices page: add the segmented summary bar above the table.
- Materials: low rows get a 3px red left bar and the Low badge.
- Profit: small margin bar next to each percentage.
- Each product shows a 12px color swatch beside its motif: Red `#A4303F`, Indigo `#1F2A5A`, Yellow `#D9A91E`, Black `#1C1B22`.

### New order
Form on the left, sticky stock check panel on the right (below the form on phones). Each material shows needed vs available as a bar: green when enough, red with the shortfall in kg when short. Order total is large at the bottom of the panel.

### Production detail
The four stages are a horizontal line, like a thread across a loom: done is filled indigo with a check, current is gold with an indigo number, pending is a grey outline. Vertical on phones. Stage numbers are fine here because the order is fixed.

### Order detail and traceability
A vertical timeline: Sales, Production, Stock out, Cost, Invoice, Payment. Each step is a row with its code as a link, date and amount. Steps not yet reached stay visible in grey. This is the demo's key screen, so give it full width.

### Forms, modals, toasts, empty states
- Labels above inputs, 40px inputs, indigo focus ring `0 0 0 3px rgba(31,42,90,.18)`.
- Confirm dialogs name the action ("Start production"), not "OK".
- Toasts top right, 4 seconds, with icon.
- Empty state: thin ikat edge, one sentence, one action button.

## 7. Charts (Chart.js)

- Revenue `#1F2A5A`, cost `#A4303F`, profit `#C99A3B`.
- Order status charts use the badge text colors from section 2.
- Grid `#E8E4DE`, no vertical grid lines, tick text `#6B6773`, font Plus Jakarta Sans.
- Bar radius 4px. Legends below. Tooltips white with border and rupiah formatting.
- Destroy the old chart before drawing again on route or language change.

## 8. Motion

CSS first, no extra library. Short and tied to what happened.

| Where | Motion | Time |
|---|---|---|
| Login, first load | Ikat edge reveals left to right, once | 700ms |
| Page change | Content fades in | 150ms |
| Dashboard first load | Bars grow from zero (Chart.js default) | 500ms |
| Stage completed | Thread line fills to the next stage | 400ms |
| Stock deducted | Changed stock number flashes gold softly | 800ms |
| Drawer, modal, toast | Slide and fade | 200ms |

No card lift on hover, no looping animation, no staggered entrance on every panel. Under `prefers-reduced-motion: reduce`, turn all of it off.

## 9. Language switch (English and Indonesian)

- English stays the default because the report is in English.
- New file `js/i18n.js`, loaded before `utils.js`, holding a plain object `{ en:{...}, id:{...} }` and `t(key, params)`. Missing key falls back to English.
- Toggle "EN | ID" in the top bar and on login. On change, re-render the current route.
- Save the choice in localStorage key `ui_lang`. Do not use the `erp_endek_` prefix, so "Reset demo data" keeps it.
- Translate display text only. Stored values (`Confirmed`, `Unpaid`, material names) stay English; map them when shown.
- Keep `Rp380,000` in both. Month names follow the language (`26 Oct 2026` / `26 Okt 2026`).

## 10. Order of work

1. Tokens, font, Bootstrap overrides in `style.css`
2. App shell: sidebar, top bar, ikat edge
3. Shared parts: badges, tables, forms, buttons, toasts, empty states
4. Login and dashboard
5. New order, production detail, traceability
6. Language switch
7. Motion
8. Test

Check the app still works after each step.

## 11. Done when

- All 17 scenarios in PRD section 12 still pass, and the README demo script still works step by step.
- No console errors, in both languages.
- Checked at 375px, 768px and 1440px with no sideways page scroll.
- Text contrast at least 4.5:1, keyboard focus visible, reduced motion respected.
- README updated with the language switch.
