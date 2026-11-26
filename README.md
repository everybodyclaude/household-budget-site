# Kitty — a household budget planner in pounds

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/everybodyclaude/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/everybodyclaude/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Kitty is a household budget site in GBP that runs entirely from its own static files. It works offline,
on desktop and on a phone, and keeps every figure in the browser's local storage, so nothing is sent anywhere.
It opens on a worked example household with realistic UK figures. You can edit it, or start with a blank budget.

## What it does

| Page | What you can do |
| --- | --- |
| **Overview** | Money left over each month and each week, income against outgoings, where the money goes (by category and 50/30/20 group), spending so far this month with a safe-to-spend-per-day figure, bills due in the next 14 days, goal progress and plain-English checks on the budget. |
| **Budget** | Edit every income and outgoing line at any frequency (weekly, fortnightly, every 4 weeks, monthly, quarterly, yearly), with due days and categories. One-tap adds for the costs people often forget. |
| **Weekly & monthly** | The whole budget per week, per month or per year: income against outgoings, each category's share of income, the 50/30/20 check, and a table of every line in all three periods. |
| **Spending** | Log real spending, see plan against actual by category, week by week, move between months, filter by category and download a CSV. |
| **Savings goals** | Goals with target dates and what each needs per month and per week; add or take out money; a check that the budget can afford every goal. |
| **Calculators** | UK take-home pay (2026/27 Income Tax and National Insurance), weekly ⇄ monthly converter, how long it takes to save, debt payoff, emergency fund and a fair split of shared bills. |
| **Money guide** | Ten practical UK-specific articles: building a first budget, four-weekly pay, 50/30/20, sinking funds, emergency funds, cutting bills, couples' money, priority debts, support to claim and a monthly routine. |
| **Your data** | Rename the household, back up to a file and restore from it, print, start blank or reload the example. |

## How it is built

- `app/index.html` loads only `style.css` and `js/main.js`, which hold the shell, the router and the store (5 files, about 11 KB gzipped).
  Each page is a module under `app/js/pages/`, loaded with `import()` when you open it.
- Shared modules have one job each: `money.js` (GBP formatting and frequency conversion), `categories.js`,
  `budget-math.js` (totals, breakdowns, goals, month tracking), `calculator-math.js`, `insights.js`, `charts.js` (SVG/HTML charts),
  `dom.js`, `store.js` (localStorage) and `sample-data.js`. The guide text is in `guide-content.js`.
- There are no frameworks, no build step and no network requests.
- Opened straight from disk (`file://`), browsers refuse ES modules, so `index.html` falls back to
  `js/kitty-offline.min.js`: the same modules joined into one classic script by `tools/bundle-offline.mjs`.
  It is fetched only when `main.js` fails to load; served over http the modules are used as they are.

## Running it

```sh
node serve.ts            # serves app/ on http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the hand-in to out/
node tools/bundle-offline.mjs   # after editing app/js/: refresh the file:// fallback
node tools/browse.mjs "http://localhost:8080/#/" --out shot.jpg --size 390x844   # headless Chrome check + screenshot
```

`main.ts` copies `app/` and `screenshots/` to the output folder (`/output` by default) and writes `dossier.json`
with the vendored `vendor/makefun-frontend.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=@body-every&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
