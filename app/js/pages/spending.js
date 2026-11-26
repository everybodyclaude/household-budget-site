// Spending tracker: log what you actually spend and compare each category with its plan,
// month by month and week by week.
import { addItem, removeItem } from '../store.js';
import { monthTracking, monthKey } from '../budget-math.js';
import { CATEGORIES, category } from '../categories.js';
import { columns, meter } from '../charts.js';
import { formatGBP, formatGBPWhole, formatPercent, parseAmount } from '../money.js';
import { esc, on, formValues, toast, todayISO, shortDate, downloadText } from '../dom.js';

function shiftMonth(key, by) {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m - 1 + by, 1));
}

function monthName(key) {
  return new Date(`${key}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

function addForm() {
  return `<form class="card add-spend" id="add-spend">
    <h2>Log spending</h2>
    <div class="form-row add-spend-row">
      <label class="field">Date<input type="date" name="date" value="${todayISO()}" required></label>
      <label class="field">What was it?<input type="text" name="desc" required placeholder="e.g. Big shop at the supermarket" data-key="spend:desc"></label>
      <label class="field">Category<select name="category">${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === 'food' ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      <label class="field">Amount<span class="money-input"><input type="text" inputmode="decimal" name="amount" required placeholder="0.00"></span></label>
      <button class="btn" type="submit">Add</button>
    </div>
  </form>`;
}

function categoryProgress(track) {
  const rows = track.categories.filter((c) => c.monthly > 0 || c.spent > 0);
  return `<section class="card">
    <div class="card-head"><h2>Plan against actual</h2><small>${track.isCurrent ? `${track.daysLeft} day${track.daysLeft === 1 ? '' : 's'} left` : 'Whole month'}</small></div>
    <ul class="list-plain progress-list">${rows
      .map((c) => {
        const over = c.spent > c.monthly;
        return `<li>
          <div class="progress-top"><span><i class="swatch" style="background:${c.color}"></i> <b>${esc(c.name)}</b></span>
          <span>${formatGBP(c.spent)} <small>of ${formatGBPWhole(c.monthly)}</small></span></div>
          ${meter(c.monthly > 0 ? c.spent / c.monthly : 1.01, { color: c.color, label: c.name })}
          <small class="${over ? 'neg' : ''}">${over ? `${formatGBP(c.spent - c.monthly)} over plan` : `${formatGBP(c.remaining)} left`}</small>
        </li>`;
      })
      .join('')}</ul>
  </section>`;
}

function transactionList(track, filter) {
  const list = track.transactions.filter((t) => !filter || t.category === filter);
  return `<section class="card span-2" id="transactions">
    <div class="card-head"><h2>Transactions</h2>
      <div class="inline-controls">
        <select id="filter-cat" aria-label="Filter by category"><option value="">All categories</option>${CATEGORIES.map(
          (c) => `<option value="${c.id}"${c.id === filter ? ' selected' : ''}>${esc(c.name)}</option>`,
        ).join('')}</select>
        <button class="btn btn-ghost btn-small" id="export-csv" type="button">Download CSV</button>
      </div></div>
    ${
      list.length
        ? `<div class="table-wrap"><table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th class="col-cat">Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${list
        .map(
          (t) => `<tr><td class="tx-date">${shortDate(t.date)}</td><td>${esc(t.desc)}<small class="tx-cat">${esc(category(t.category).name)}</small></td>
        <td class="col-cat"><span class="cat-pill"><i class="swatch" style="background:${category(t.category).color}"></i>${esc(category(t.category).name)}</span></td>
        <td class="num"><b>${formatGBP(t.amount)}</b></td>
        <td class="num"><button class="icon-btn" data-delete="${t.id}" aria-label="Delete ${esc(t.desc)}" title="Delete">✕</button></td></tr>`,
        )
        .join('')}</tbody>
      <tfoot><tr><td colspan="2">${list.length} transactions</td><td class="col-cat"></td><td class="num">${formatGBP(list.reduce((a, t) => a + Number(t.amount), 0))}</td><td></td></tr></tfoot></table></div>`
        : `<p class="muted">Nothing logged ${filter ? 'in this category ' : ''}for ${monthName(track.key)} yet. Use the form above to add your first purchase.</p>`
    }
  </section>`;
}

export function render(root, { state, params }) {
  const key = /^\d{4}-\d{2}$/.test(params.get('month') ?? '') ? params.get('month') : monthKey(new Date());
  const filter = params.get('cat') ?? '';
  const track = monthTracking(state, key);
  const perDay = track.daysLeft > 0 ? Math.max(track.remaining, 0) / track.daysLeft : 0;
  const link = (k) => `#/spending?month=${k}${filter ? `&cat=${filter}` : ''}`;

  root.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Tracker</div><h1>Spending in ${monthName(key)}</h1>
      <p>Log what actually leaves your account and see, category by category, whether you are on plan.</p></div>
      <nav class="month-nav" aria-label="Choose month"><a class="btn btn-ghost btn-small" href="${link(shiftMonth(key, -1))}">← ${monthName(shiftMonth(key, -1)).split(' ')[0]}</a>
      <a class="btn btn-ghost btn-small" href="${link(monthKey(new Date()))}">This month</a>
      <a class="btn btn-ghost btn-small" href="${link(shiftMonth(key, 1))}">${monthName(shiftMonth(key, 1)).split(' ')[0]} →</a></nav></div>
    ${addForm()}
    <div class="grid grid-4 stat-row">
      <div class="card stat"><span>Spent</span><b>${formatGBP(track.spent)}</b><small>${formatPercent(track.planned ? track.spent / track.planned : 0)} of plan</small></div>
      <div class="card stat"><span>Planned for the month</span><b>${formatGBP(track.planned)}</b><small>from your budget</small></div>
      <div class="card stat"><span>${track.remaining >= 0 ? 'Left to spend' : 'Over plan'}</span><b class="${track.remaining >= 0 ? 'pos' : 'neg'}">${formatGBP(Math.abs(track.remaining))}</b><small>${track.transactions.length} transactions</small></div>
      <div class="card stat"><span>Safe to spend per day</span><b>${track.isCurrent ? formatGBP(perDay) : '—'}</b><small>${track.isCurrent ? `for ${track.daysLeft === 1 ? 'today' : `the ${track.daysLeft} days left, including today`}` : 'only for the current month'}</small></div>
    </div>
    <div class="grid grid-2" style="margin-top:1rem">
      ${categoryProgress(track)}
      <section class="card">
        <div class="card-head"><h2>Week by week</h2><small>all spending</small></div>
        ${columns(track.weeks.map((w) => ({ label: w.label, value: w.spent })), { color: 'var(--ink)' })}
        <h3 style="margin-top:1rem">Day-to-day spending</h3>
        <p class="note">Food, transport and personal &amp; leisure against their weekly budget of ${formatGBP(track.flexibleWeeklyBudget)}. Weeks in red went over.</p>
        ${columns(track.flexibleWeeks.map((w) => ({ label: w.label, value: w.spent })), { reference: track.flexibleWeeklyBudget, referenceLabel: 'Weekly budget', color: '#2f6b55' })}
      </section>
      ${transactionList(track, filter)}
    </div>`;

  if (params.get('add')) setTimeout(() => root.querySelector('[name="desc"]')?.focus(), 50);

  on(root, 'submit', '#add-spend', (e, form) => {
    e.preventDefault();
    const v = formValues(form);
    const amount = parseAmount(v.amount);
    if (amount <= 0) return toast('Enter an amount above £0');
    addItem('transactions', { date: v.date, desc: v.desc.trim(), category: v.category, amount });
    toast(`Logged ${formatGBP(amount)} on ${category(v.category).name}`);
    if (!v.date.startsWith(key)) location.hash = `#/spending?month=${v.date.slice(0, 7)}`;
  });
  on(root, 'click', '[data-delete]', (_e, el) => {
    removeItem('transactions', el.dataset.delete);
    toast('Transaction deleted');
  });
  on(root, 'change', '#filter-cat', (_e, el) => {
    location.hash = `#/spending?month=${key}${el.value ? `&cat=${el.value}` : ''}`;
  });
  on(root, 'click', '#export-csv', () => {
    const rows = [['Date', 'Description', 'Category', 'Amount (GBP)'], ...track.transactions.map((t) => [t.date, t.desc, category(t.category).name, Number(t.amount).toFixed(2)])];
    downloadText(`spending-${key}.csv`, rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
  });
}
