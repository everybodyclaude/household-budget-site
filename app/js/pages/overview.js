// Overview page: the month at a glance — income against outgoings, where the money goes,
// spending so far this month, bills coming up and savings goals.
import { budgetTotals, categoryBreakdown, groupSplit, monthTracking, monthKey, upcomingBills, goalPlan } from '../budget-math.js';
import { budgetInsights } from '../insights.js';
import { donut, columns, meter } from '../charts.js';
import { formatGBP, formatGBPWhole, formatPercent } from '../money.js';
import { esc, shortDate } from '../dom.js';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function heroCard(t) {
  if (t.income === 0 && t.outgoings === 0) {
    return `<section class="hero" aria-label="Get started">
      <div><div class="eyebrow">A fresh start</div><div class="hero-figure">Let’s build your budget</div>
      <p>Add the money coming in, then your bills and everyday spending. Kitty works out what is left each month and each week.</p></div>
      <div><a class="btn btn-accent" href="#/budget">Add income and bills →</a></div>
    </section>`;
  }
  const short = t.leftOver < 0;
  return `<section class="hero${short ? ' is-short' : ''}" aria-label="Income against outgoings">
    <div>
      <div class="eyebrow">${short ? 'Shortfall each month' : 'Left over each month'}</div>
      <div class="hero-figure">${formatGBP(Math.abs(t.leftOver))}</div>
      <p>${formatGBPWhole(t.income)} comes in and ${formatGBPWhole(t.outgoings)} goes out on bills, spending and saving.
      That is <b>${formatGBP(Math.abs(t.weekly.leftOver))} a week</b> ${short ? 'more going out than coming in' : 'to spare'}.</p>
    </div>
    <div class="hero-split">
      <div><span>Income</span><b>${formatGBPWhole(t.income)}</b><span>${formatGBPWhole(t.weekly.income)}/wk</span></div>
      <div><span>Outgoings</span><b>${formatGBPWhole(t.outgoings)}</b><span>${formatGBPWhole(t.weekly.outgoings)}/wk</span></div>
      <div><span>Saving rate</span><b>${formatPercent(t.savingsRate)}</b><span>${formatGBPWhole(t.yearly.leftOver + t.saving * 12)}/yr</span></div>
    </div>
  </section>`;
}

function splitRows(split) {
  return `<h3 style="margin-top:1.1rem">Needs, wants and savings</h3>
    <ul class="list-plain split-rows">${split
      .map((g) => {
        const off = g.id === 'savings' ? g.share < g.target : g.share > g.target + 0.05;
        return `<li><span><b>${esc(g.name)}</b> <small>guide ${formatPercent(g.target)}</small></span>
          ${meter(g.share / Math.max(g.target, g.share, 0.01), { color: off ? 'var(--accent)' : 'var(--good)', label: g.name })}
          <b>${formatPercent(g.share)}</b></li>`;
      })
      .join('')}</ul>`;
}

function whereItGoes(cats, split) {
  const used = cats.filter((c) => c.monthly > 0);
  return `<section class="card">
    <div class="card-head"><h2>Where the money goes</h2><a href="#/breakdown">Weekly &amp; monthly breakdown →</a></div>
    ${
      used.length
        ? `<div class="donut-wrap">${donut(used.map((c) => ({ label: c.name, value: c.monthly, color: c.color })), { centreLabel: 'a month' })}
      <ul class="legend">${used
        .map((c) => `<li><i class="swatch" style="background:${c.color}"></i><span>${esc(c.name)}</span><b>${formatGBPWhole(c.monthly)}</b></li>`)
        .join('')}</ul></div>${splitRows(split)}`
        : '<p class="muted">No outgoings yet. <a href="#/budget">Add your bills and spending</a>.</p>'
    }
  </section>`;
}

function monthSoFar(track) {
  const share = track.planned > 0 ? track.spent / track.planned : 0;
  const perDay = track.daysLeft > 0 ? Math.max(track.remaining, 0) / track.daysLeft : 0;
  const monthName = new Date(`${track.key}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' });
  return `<section class="card">
    <div class="card-head"><h2>${monthName} so far</h2><a href="#/spending">Spending tracker →</a></div>
    <div class="grid mini-stats">
      <div class="stat"><span>Spent</span><b>${formatGBPWhole(track.spent)}</b><small>of ${formatGBPWhole(track.planned)} planned</small></div>
      <div class="stat"><span>${track.remaining >= 0 ? 'Still to spend' : 'Over plan'}</span><b class="${track.remaining >= 0 ? 'pos' : 'neg'}">${formatGBPWhole(Math.abs(track.remaining))}</b><small>${track.daysLeft} day${track.daysLeft === 1 ? '' : 's'} left, including today</small></div>
      <div class="stat"><span>Safe to spend</span><b>${formatGBP(perDay)}</b><small>a day until month end</small></div>
    </div>
    ${meter(share, { label: 'Share of monthly plan spent', color: 'var(--ink)' })}
    <p class="note" style="margin:.4rem 0 .9rem">${formatPercent(share)} of the plan used, ${formatPercent(track.dayOfMonth / track.daysInMonth)} of the month gone.</p>
    <h3>Day-to-day spending each week</h3>
    <p class="note">Food, transport and personal &amp; leisure — the costs you control week by week.</p>
    ${columns(track.flexibleWeeks.map((w) => ({ label: w.label, value: w.spent })), { reference: track.flexibleWeeklyBudget, referenceLabel: 'Weekly budget' })}
  </section>`;
}

function billsComing(bills) {
  return `<section class="card">
    <div class="card-head"><h2>Next 14 days</h2><a href="#/budget">Edit bills →</a></div>
    ${
      bills.length
        ? `<ul class="list-plain bill-list">${bills
            .slice(0, 7)
            .map(
              (b) => `<li><span class="date-chip"><b>${b.due.getDate()}</b><small>${b.due.toLocaleDateString('en-GB', { month: 'short' })}</small></span>
              <span>${esc(b.name)}<br><small>${b.inDays === 0 ? 'Today' : b.inDays === 1 ? 'Tomorrow' : `In ${b.inDays} days`} · ${shortDate(b.due)}</small></span>
              <b class="${b.kind === 'in' ? 'pos' : ''}">${b.kind === 'in' ? '+' : ''}${formatGBP(b.amount)}</b></li>`,
            )
            .join('')}</ul>`
        : '<p class="muted">No dated monthly bills in the next fortnight. Add a due day to monthly bills on the Budget page to see them here.</p>'
    }
  </section>`;
}

function goalsCard(goals) {
  return `<section class="card">
    <div class="card-head"><h2>Savings goals</h2><a href="#/goals">All goals →</a></div>
    ${
      goals.length
        ? `<ul class="list-plain stack">${goals
            .slice(0, 4)
            .map((g) => {
              const p = goalPlan(g);
              return `<li><div class="card-head" style="margin-bottom:.3rem"><b>${esc(g.name)}</b><small>${formatGBPWhole(g.saved)} of ${formatGBPWhole(g.target)}</small></div>
                ${meter(p.progress, { color: 'var(--good)', label: g.name })}
                <small>${p.done ? 'Reached — well done!' : `${formatGBPWhole(p.monthly)} a month to finish on time`}</small></li>`;
            })
            .join('')}</ul>`
        : '<p class="muted">No goals yet. <a href="#/goals">Set your first savings goal</a>.</p>'
    }
  </section>`;
}

function insightsCard(items) {
  return `<section class="card span-2">
    <div class="card-head"><h2>Kitty’s checks on your budget</h2><a href="#/guide">Money guide →</a></div>
    <div class="grid grid-2">${items
      .map((i) => `<div class="callout ${i.tone === 'good' ? 'good' : i.tone === 'over' ? 'over' : ''}"><p><b>${esc(i.title)}</b></p><p>${esc(i.text)}</p></div>`)
      .join('')}</div>
  </section>`;
}

export function render(root, { state }) {
  const totals = budgetTotals(state);
  const today = new Date();
  root.innerHTML = `
    <div class="page-head">
      <div><div class="eyebrow">${esc(state.household)} · ${today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      <h1>${greeting()} — here’s your money this month</h1></div>
      <a class="btn btn-accent" href="#/spending?add=1">+ Log spending</a>
    </div>
    ${heroCard(totals)}
    <div class="grid grid-2">
      ${whereItGoes(categoryBreakdown(state), groupSplit(state))}
      ${monthSoFar(monthTracking(state, monthKey(today)))}
      ${billsComing(upcomingBills(state, today, 14))}
      ${goalsCard(state.goals)}
      ${insightsCard(budgetInsights(state))}
    </div>`;
}
