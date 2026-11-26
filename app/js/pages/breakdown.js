// Weekly & monthly breakdown: the whole budget shown per week, per month or per year,
// by category and against the 50/30/20 guide, with a full table of every line.
import { budgetTotals, categoryBreakdown, groupSplit } from '../budget-math.js';
import { barList } from '../charts.js';
import { FREQUENCIES, formatGBP, formatGBPWhole, formatPercent, toWeekly, toMonthly, toYearly } from '../money.js';
import { esc } from '../dom.js';

const PERIODS = {
  weekly: { label: 'Week', per: 'a week', fromMonthly: (m) => (m * 12) / 52 },
  monthly: { label: 'Month', per: 'a month', fromMonthly: (m) => m },
  yearly: { label: 'Year', per: 'a year', fromMonthly: (m) => m * 12 },
};

function periodSwitch(active) {
  return `<div class="seg" role="group" aria-label="Show figures per">${Object.entries(PERIODS)
    .map(([id, p]) => `<a class="seg-link" href="#/breakdown?per=${id}" aria-pressed="${id === active}">Per ${p.label.toLowerCase()}</a>`)
    .join('')}</div>`;
}

function incomeVsOutgoings(totals, period) {
  const f = PERIODS[period].fromMonthly;
  const short = totals.leftOver < 0;
  return `<section class="card">
    <div class="card-head"><h2>Income against outgoings</h2><span class="tag ${short ? 'over' : 'good'}">${short ? 'Shortfall' : 'Surplus'} ${formatGBPWhole(Math.abs(f(totals.leftOver)))} ${PERIODS[period].per}</span></div>
    ${barList(
      [
        { label: 'Income', value: f(totals.income), color: 'var(--good)' },
        { label: 'Bills & spending', value: f(totals.spending), color: 'var(--ink)' },
        { label: 'Savings transfers', value: f(totals.saving), color: '#008a17' },
        { label: short ? 'Shortfall' : 'Left over', value: Math.abs(f(totals.leftOver)), color: short ? 'var(--over)' : 'var(--accent)' },
      ],
      { format: formatGBP },
    )}
  </section>`;
}

function categoryBars(cats, totals, period) {
  const f = PERIODS[period].fromMonthly;
  return `<section class="card">
    <div class="card-head"><h2>Outgoings by category</h2><small>${PERIODS[period].per}, share of income</small></div>
    ${barList(
      cats.map((c) => ({ label: c.name, value: f(c.monthly), color: c.color, note: totals.income > 0 ? `${formatPercent(c.monthly / totals.income)} of income` : '' })),
      { format: formatGBP },
    )}
  </section>`;
}

function fiftyThirtyTwenty(split, period) {
  const f = PERIODS[period].fromMonthly;
  return `<section class="card">
    <div class="card-head"><h2>The 50/30/20 check</h2><a href="#/guide?section=rule">How the rule works →</a></div>
    <p class="note">A rule of thumb: about half of take-home pay on needs, under a third on wants, and at least a fifth to savings and paying off debt. Money left unallocated counts as savings here.</p>
    <div class="table-wrap"><table>
      <thead><tr><th>Group</th><th class="num">You ${esc(PERIODS[period].per)}</th><th class="num">Share</th><th class="num">Guide</th><th class="num">Guide amount</th></tr></thead>
      <tbody>${split
        .map((g) => {
          const ok = g.id === 'savings' ? g.share >= g.target : g.share <= g.target + 0.02;
          return `<tr><td><b>${esc(g.name)}</b><br><small>${esc(g.blurb)}</small></td>
          <td class="num">${formatGBP(f(g.monthly))}</td>
          <td class="num"><span class="tag ${ok ? 'good' : 'warn'}">${formatPercent(g.share)}</span></td>
          <td class="num">${formatPercent(g.target)}</td><td class="num">${formatGBP(f(g.targetMonthly))}</td></tr>`;
        })
        .join('')}</tbody>
    </table></div>
  </section>`;
}

function fullTable(state, cats, totals) {
  return `<section class="card span-2">
    <div class="card-head"><h2>Every line, every period</h2><a href="#/budget">Edit lines →</a></div>
    <div class="table-wrap"><table class="breakdown-table">
      <thead><tr><th>Line</th><th>Paid</th><th class="num">Per week</th><th class="num">Per month</th><th class="num">Per year</th></tr></thead>
      <tbody>
        <tr class="group-row"><td colspan="2">Income</td><td class="num">${formatGBP(totals.weekly.income)}</td><td class="num">${formatGBP(totals.income)}</td><td class="num">${formatGBP(totals.yearly.income)}</td></tr>
        ${state.income.map((l) => lineRow(l)).join('')}
        ${cats
          .filter((c) => c.lines.length)
          .map(
            (c) => `<tr class="group-row"><td colspan="2"><i class="swatch" style="background:${c.color}"></i> ${esc(c.name)}</td>
            <td class="num">${formatGBP(c.weekly)}</td><td class="num">${formatGBP(c.monthly)}</td><td class="num">${formatGBP(c.yearly)}</td></tr>
            ${c.lines.map((l) => lineRow(l)).join('')}`,
          )
          .join('')}
      </tbody>
      <tfoot>
        <tr><td colspan="2">All outgoings</td><td class="num">${formatGBP(totals.weekly.outgoings)}</td><td class="num">${formatGBP(totals.outgoings)}</td><td class="num">${formatGBP(totals.yearly.outgoings)}</td></tr>
        <tr><td colspan="2">${totals.leftOver < 0 ? 'Shortfall' : 'Left over'}</td><td class="num">${formatGBP(totals.weekly.leftOver)}</td><td class="num">${formatGBP(totals.leftOver)}</td><td class="num">${formatGBP(totals.yearly.leftOver)}</td></tr>
      </tfoot>
    </table></div>
  </section>`;
}

function lineRow(l) {
  return `<tr><td>${esc(l.name)}</td><td><small>${formatGBP(l.amount)} ${esc(FREQUENCIES[l.freq]?.label.toLowerCase() ?? '')}</small></td>
    <td class="num">${formatGBP(toWeekly(l.amount, l.freq))}</td><td class="num">${formatGBP(toMonthly(l.amount, l.freq))}</td><td class="num">${formatGBP(toYearly(l.amount, l.freq))}</td></tr>`;
}

export function render(root, { state, params }) {
  const period = PERIODS[params.get('per')] ? params.get('per') : 'monthly';
  const totals = budgetTotals(state);
  const cats = categoryBreakdown(state);
  root.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Breakdown</div><h1>Weekly, monthly &amp; yearly</h1>
      <p>The same budget seen three ways. A month here is an average month (a year ÷ 12), so weekly costs count 52 weeks, not 4 × 12 = 48.</p></div>
      ${periodSwitch(period)}</div>
    <div class="grid grid-2">
      ${incomeVsOutgoings(totals, period)}
      <section class="card">
        <div class="card-head"><h2>Why weekly and monthly don’t match</h2></div>
        <ul class="facts">
          <li><b>£100 a week is £433.33 a month</b>, not £400 — most months have more than four weeks.</li>
          <li><b>Paid every four weeks?</b> You get 13 paydays a year, so one month has two. Budget on 12 and treat the 13th as a bonus for savings.</li>
          <li><b>Council tax</b> is usually taken in 10 monthly payments (April–January). Kitty spreads it over 12 so February and March aren’t a surprise windfall.</li>
          <li><b>Yearly bills</b> such as car insurance and the TV licence cost a twelfth of the bill each month — set that aside in a pot.</li>
        </ul>
      </section>
      ${categoryBars(cats, totals, period)}
      ${fiftyThirtyTwenty(groupSplit(state), period)}
      ${fullTable(state, cats, totals)}
    </div>`;
}
