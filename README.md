# Finance Planner

A local-first personal finance app. Track expenses, paycheck deductions, investment contributions, and project portfolio growth — all stored in a plain JSON file on your machine that never leaves it.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (or use [nvm](https://github.com/nvm-sh/nvm))
- npm (bundled with Node)

## Getting started

```bash
# 1. Clone the repo
git clone <repo-url>
cd finance-planner

# 2. Install dependencies (root + frontend)
npm install
npm install --prefix app

# 3. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

`npm run dev` starts two processes concurrently:
- **Express backend** on port 3001 — reads and writes `finance-data.json`
- **Vite frontend** on port 5173 — the React UI, proxies `/api` to the backend

## Your data

All data is stored in `finance-data.json` at the project root (or at a custom path you configure in Settings). This file is **gitignored** — it will never be committed.

On first run the file is created automatically with an empty state. A `.bak` backup copy is written alongside it on every save.

To back up your data: copy `finance-data.json` somewhere safe. To restore: copy it back or use the **Import JSON** button in the top-right corner of the app.

---

## Tabs

### Expenses

The core of the app. Each expense is a recurring cost at a fixed frequency.

**Fields per expense:**

| Field | Description |
|-------|-------------|
| Name | Label shown everywhere |
| Amount | Per-occurrence dollar amount |
| Frequency | Weekly · Bi-Weekly · Monthly · Quarterly · Bi-Annually · Annually · Every X Years |
| Monthly | Calculated monthly equivalent (read-only) |
| Payment Dates | One or more dates when this expense hits — used to plot the calendar |
| Payment Method | Which card or account (cosmetic, for your reference) |
| Category | Maps to Chase transaction categories for budgeting comparison |
| Necessary | Marks the expense as a necessity vs. discretionary spend |
| W/H | Tax withholding flag — separates this expense in the income waterfall |

**Adding and editing expenses:**

Click **+ Add Expense** to open an inline form row at the top of the table. Click the pencil **Edit** button on any row to edit it in place. Click **Save** or press Enter to commit, **Cancel** or Escape to discard.

**Payment dates:**

Click the date picker inside the form row to open a calendar. Select a date — it stays in the input until you click **+** (to add it and pick another) or click **Save** (which flushes the pending date automatically). A single expense can have multiple payment dates; each one is plotted independently on the calendar.

Dates are stored as ISO 8601 strings (`YYYY-MM-DD`). The badge in the table is formatted based on frequency:
- Monthly / Weekly / Bi-Weekly → day only, e.g. `6th`
- Quarterly / Bi-Annually / Annually → month + day, e.g. `Nov 6`
- Every X Years → full date, e.g. `Nov 6, 2026`

**Drag-and-drop reordering:**

Grab the `⠿` handle on the left side of any row and drag it up or down to reorder. The order is saved immediately. Reordering works while a filter is active — items move in the full list by their underlying positions.

**Filters:**

The filter bar above the table narrows the view to All · Withholding · Regular · Necessary · Discretionary. The footer total reflects the filtered set.

**Payment Methods:**

Click **Payment Methods** to open the method editor. Add or remove named methods (e.g. "Chase Sapphire", "Checking"). These populate the Method dropdown on each expense row.

---

### Calendar

Plots when each expense actually hits, based on its payment dates and frequency. Navigate months with the **‹ / ›** arrows; jump back to the present with **Today**.

**Recurrence rules:**

| Frequency | Rule |
|-----------|------|
| Monthly | Same day-of-month every month (e.g. every 6th) |
| Weekly | Every 7 days from the anchor date, extending in both directions |
| Bi-Weekly | Every 14 days from the anchor date, extending in both directions |
| Quarterly | Same day, every 3 months from the anchor month |
| Bi-Annually | Same day, every 6 months from the anchor month |
| Annually | Same month and day every year |
| Every X Years | Same date, every X years from the anchor year |

Only expenses with ISO-formatted payment dates (`YYYY-MM-DD`) appear on the calendar. Legacy free-form dates (e.g. `14th`) are skipped.

**Event chips** are color-coded:
- **Blue** — necessary expenses
- **Yellow** — discretionary expenses
- **Purple** — tax withholding

Hover over a chip for a tooltip showing the full expense name, amount, and frequency.

---

### Contributions

Monthly investment contributions — 401k, Roth IRA, HSA, brokerage, etc.

**Fields per contribution:**

| Field | Description |
|-------|-------------|
| Name | Label (e.g. "401k", "Roth IRA") |
| Monthly Amount | How much you contribute each month |
| Pre-Tax | If checked, deducted before the income waterfall's tax step |
| Employer Match | If checked, the amount is tracked but **not** deducted from your paycheck |

The monthly total and per-paycheck equivalent are shown at the top of the section.

---

### Income & Summary

A full income waterfall from gross salary to surplus, shown in two columns: monthly and per-paycheck.

**Waterfall steps:**

1. **Gross income** — annual salary ÷ 12 (or ÷ pay periods for per-paycheck)
2. **− Pre-tax contributions** — 401k, HSA, and any other pre-tax investments
3. **= After pre-tax**
4. **− Tax withholding** — federal, state, city, Social Security, Medicare (expenses flagged W/H)
5. **= Take-home**
6. **− Regular expenses** — all non-withholding expenses
7. **= Surplus**

The surplus is also shown as a persistent badge in the top header bar.

Below the waterfall, summary cards show monthly and per-paycheck figures for gross pay, take-home, necessary spend, discretionary spend, investments, and surplus.

See [FORMULAS.md](FORMULAS.md) for the full calculation reference, including how bi-weekly amounts are annualised and why the monthly and per-paycheck surplus figures are not direct conversions of each other.

---

### Budgeting

Compare your planned expenses against actual Chase transaction history.

**Importing transactions:**

1. Log into Chase, go to your account, and download the activity CSV
2. Click **Import CSV** in the Budgeting tab and select one or more files (you can select multiple at once to cover overlapping date ranges — duplicates are automatically deduplicated by transaction ID)

**How the comparison works:**

- Transactions are grouped by Chase category
- Each category is compared against the matching expense category from your Expenses tab
- Actual spending is prorated against your monthly budget based on the date range of the imported transactions (not a full calendar month)
- Payments, loan payments, and investment transfers are automatically excluded from spending totals

**Amazon order matching:**

If you import an Amazon order history CSV alongside your Chase transactions, individual line items (product name, department, ASIN, quantity, amount) are matched to Chase Amazon charges by date and amount. The matched items appear inline under each Amazon transaction.

**Clearing transactions:**

Use the **Clear Transactions** button to wipe all imported data and start fresh. This does not affect your expense definitions.

---

### Investments

Portfolio holdings and long-term projection.

**Holdings:**

Add each account or position with its current value and category:
Retirement · Roth · HSA · Brokerage · Cash · Crypto · Other

**Projection settings:**

| Setting | Description |
|---------|-------------|
| Annual Return Rate | Expected average annual return (default 7%) |
| Current Age | Used to calculate years to retirement |
| Retirement Age | Target age for the projection endpoint |
| Withdrawal Rate | Safe withdrawal rate for retirement income (default 4%) |
| Surplus Invested | What fraction of monthly surplus goes into the portfolio (0–100%) |

**Projection formula:**

```
FV = currentValue × (1 + r)^n
   + monthlyContribution × ((1 + r)^n − 1) / r

where:
  r = annualReturnRate / 12
  n = (retirementAge − currentAge) × 12
  monthlyContribution = investmentContributions + (surplus × surplusInvestedPct)
```

The projected balance and estimated monthly retirement income (`FV × withdrawalRate / 12`) are shown at the top of the section.

---

## AI Assistant

A floating **✦** button in the bottom-right corner opens a chat panel powered by Claude. It has full read access to your financial snapshot — salary, expenses, contributions, holdings, and retirement projection — and can answer questions, flag concerns, or suggest trade-offs based on your actual numbers.

You can also search your transaction history from the chat (e.g. "how much did I spend on groceries in November?").

**Enabling the assistant:**

1. Get a Claude API key from [console.anthropic.com](https://console.anthropic.com) → API Keys
2. Open **⚙ Settings** in the app and paste the key into the **Claude API key** field
3. Click **Save** — the ✦ button activates

The key is stored in `config.json` on your machine only. Responses stream token by token.

---

## Settings

Click **⚙** in the top-right corner to open the settings bar.

| Setting | Description |
|---------|-------------|
| Data file path | Path to `finance-data.json`. Defaults to the project root. Change this to store data on a NAS or external drive. After saving a new path the app reloads from that location. |
| Claude API key | Anthropic API key for the AI assistant. Stored in `config.json`. |

---

## Other header controls

| Control | Description |
|---------|-------------|
| **Surplus badge** | Live monthly surplus shown in the header whenever a salary is set |
| **☀ / ☽** | Toggle light/dark theme. Preference is saved to `localStorage`. |
| **Import JSON** | Load a `finance-data.json` file exported from another machine |
| **Clear All Data** | Wipe all data and reset to empty state |

---

## Project structure

```
finance-planner/
├── server.cjs              # Express API — reads/writes finance-data.json atomically
├── server.test.cjs         # API tests
├── finance-data.json       # Your data (gitignored, created on first run)
├── config.json             # Data path + API key (gitignored)
├── FORMULAS.md             # Full calculation reference
└── app/                    # Vite + React + TypeScript frontend
    └── src/
        ├── types.ts            # AppState, Expense, Investment, Holding, Transaction
        ├── calculations.ts     # toMonthly, waterfall, projections, formatting utils
        ├── constants.ts        # Expense category list
        ├── amazon.ts           # Amazon CSV parsing and transaction matching
        └── components/
            ├── ExpensesSection.tsx
            ├── CalendarSection.tsx
            ├── InvestmentsSection.tsx
            ├── IncomeSection.tsx
            ├── BudgetingSection.tsx
            ├── PortfolioSection.tsx
            └── ChatPanel.tsx
```

---

## Building for production

```bash
npm run build
```

The compiled frontend lands in `app/dist/`. Serve it alongside `server.cjs` with any static file server or process manager (e.g. `pm2`).

---

## Calculation reference

See [FORMULAS.md](FORMULAS.md) for a detailed explanation of frequency conversions, the income waterfall, and portfolio projections.
