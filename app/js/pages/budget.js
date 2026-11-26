// Budget page: edit every line of income and outgoings, with any frequency, and see each
// one as a monthly figure. Includes quick-adds for the costs households most often forget.
import { addItem, updateItem, removeItem } from '../store.js';
import { budgetTotals, categoryBreakdown } from '../budget-math.js';
import { CATEGORIES } from '../categories.js';
import { FREQUENCIES, formatGBP, formatGBPWhole, toMonthly, parseAmount } from '../money.js';
import { esc, on, formValues, toast } from '../dom.js';

// Costs that catch households out because they don't come round every month.
const FORGOTTEN = [
  { name: 'Boiler service', amount: 95, freq: 'yearly', category: 'home' },
  { name: 'Home repairs pot', amount: 40, freq: 'monthly', category: 'home' },
  { name: 'Glasses & dentist', amount: 240, freq: 'yearly', category: 'leisure' },
  { name: 'Prescription prepayment', amount: 114.5, freq: 'yearly', category: 'leisure' },
  { name: 'Pet food & insurance', amount: 45, freq: 'monthly', category: 'family' },
  { name: 'Car breakdown cover', amount: 120, freq: 'yearly', category: 'transport' },
  { name: 'Parking & tolls', amount: 15, freq: 'monthly', category: 'transport' },
  { name: 'Life insurance', amount: 18, freq: 'monthly', category: 'home' },
  { name: 'Charity & donations', amount: 10, freq: 'monthly', category: 'leisure' },
  { name: 'Annual subscriptions', amount: 95, freq: 'yearly', category: 'leisure' },
];

function freqOptions(selected) {
  return Object.entries(FREQUENCIES)
    .map(([id, f]) => `<option value="${id}"${id === selected ? ' selected' : ''}>${f.label}</option>`)
    .join('');
}

function categoryOptions(selected) {
  return CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
}

function lineRow(list, line, withCategory) {
  const key = (field) => `data-id="${line.id}" data-list="${list}" data-field="${field}" data-key="${line.id}:${field}"`;
  return `<div class="line-row">
    <input type="text" ${key('name')} value="${esc(line.name)}" aria-label="Name">
    <span class="money-input"><input type="text" inputmode="decimal" ${key('amount')} value="${Number(line.amount).toFixed(2)}" aria-label="Amount for ${esc(line.name)}"></span>
    <select ${key('freq')} aria-label="How often">${freqOptions(line.freq)}</select>
    <span class="day-input"><input type="number" min="1" max="31" ${key('day')} value="${line.day ?? ''}" placeholder="–" aria-label="Day of month it is paid"
      ${line.freq === 'monthly' ? '' : 'disabled title="Due days are for monthly payments"'}></span>
    ${withCategory ? `<select ${key('category')} aria-label="Category">${categoryOptions(line.category)}</select>` : ''}
    <b class="line-monthly" title="Monthly equivalent">${formatGBP(toMonthly(line.amount, line.freq))}</b>
    <button class="icon-btn" data-remove="${line.id}" data-list="${list}" aria-label="Remove ${esc(line.name)}" title="Remove">✕</button>
  </div>`;
}

function addForm(list, withCategory, presetCategory = 'home') {
  return `<form class="line-row add-row" data-add="${list}">
    <input type="text" name="name" required placeholder="${list === 'income' ? 'e.g. Universal Credit' : 'e.g. Car insurance'}" aria-label="New line name" data-key="add-${list}:name">
    <span class="money-input"><input type="text" inputmode="decimal" name="amount" required placeholder="0.00" aria-label="Amount" data-key="add-${list}:amount"></span>
    <select name="freq" aria-label="How often">${freqOptions('monthly')}</select>
    <input type="number" name="day" min="1" max="31" placeholder="Day" aria-label="Day of month">
    ${withCategory ? `<select name="category" aria-label="Category">${categoryOptions(presetCategory)}</select>` : ''}
    <button class="btn btn-small" type="submit">Add</button>
  </form>`;
}

function headerRow(withCategory) {
  return `<div class="line-row line-head" aria-hidden="true"><span>Name</span><span>Amount</span><span>How often</span><span>Day</span>${
    withCategory ? '<span>Category</span>' : ''
  }<span class="num">Per month</span><span></span></div>`;
}

function incomeSection(state, totals) {
  return `<section class="card" id="income">
    <div class="card-head"><h2>Money coming in</h2><span class="tag good">${formatGBP(totals.income)} a month</span></div>
    <p class="note">Use take-home pay (after tax, National Insurance, pension and student loan). Paid every four weeks? Choose “Every 4 weeks” — that is 13 paydays a year, not 12.</p>
    <div class="lines">${headerRow(false)}${state.income.map((l) => lineRow('income', l, false)).join('')}${addForm('income', false)}</div>
  </section>`;
}

function outgoingsSection(state, totals) {
  const cats = categoryBreakdown(state);
  return `<section class="card" id="outgoings">
    <div class="card-head"><h2>Money going out</h2><span class="tag">${formatGBP(totals.outgoings)} a month</span></div>
    <p class="note">Enter each bill the way you pay it — weekly shop, quarterly water, yearly car insurance — and Kitty works out the monthly cost so nothing is forgotten.</p>
    <div class="lines">${headerRow(true)}
    ${cats
      .map(
        (c) => `<div class="cat-head"><span><i class="swatch" style="background:${c.color}"></i> ${esc(c.name)}</span><small>${esc(c.hint)}</small><b>${formatGBP(c.monthly)}</b></div>
        ${c.lines.map((l) => lineRow('expenses', l, true)).join('') || '<p class="note empty-cat">Nothing here yet.</p>'}`,
      )
      .join('')}
    <div class="cat-head"><span>Add a new outgoing</span></div>
    ${addForm('expenses', true)}</div>
  </section>`;
}

function summaryCard(totals) {
  const short = totals.leftOver < 0;
  return `<aside class="card summary-card">
    <h2>Monthly summary</h2>
    <dl class="summary-list">
      <div><dt>Income</dt><dd>${formatGBP(totals.income)}</dd></div>
      <div><dt>Bills &amp; spending</dt><dd>−${formatGBP(totals.spending)}</dd></div>
      <div><dt>Savings transfers</dt><dd>−${formatGBP(totals.saving)}</dd></div>
      <div class="total"><dt>${short ? 'Shortfall' : 'Left over'}</dt><dd class="${short ? 'neg' : 'pos'}">${formatGBP(totals.leftOver)}</dd></div>
    </dl>
    <p class="note">Per week: ${formatGBP(totals.weekly.income)} in, ${formatGBP(totals.weekly.outgoings)} out, <b>${formatGBP(totals.weekly.leftOver)}</b> ${short ? 'short' : 'spare'}.</p>
    <p class="note">${
      short
        ? 'Trim Personal & leisure or switch a bill before dipping into savings.'
        : `Give the spare ${formatGBPWhole(totals.leftOver)} a job: a <a href="#/goals">savings goal</a> or overpaying debt.`
    }</p>
    <a class="btn btn-ghost btn-small" href="#/breakdown">See weekly &amp; yearly figures</a>
  </aside>`;
}

function forgottenCard(state) {
  const have = new Set(state.expenses.map((e) => e.name.toLowerCase()));
  const options = FORGOTTEN.filter((f) => !have.has(f.name.toLowerCase()));
  return `<aside class="card">
    <h2>Often forgotten</h2>
    <p class="note">Irregular costs wreck budgets. Tap to add one with a typical UK cost, then adjust it.</p>
    <div class="chips">${
      options
        .map((f) => `<button class="chip" data-forgotten="${esc(f.name)}">+ ${esc(f.name)} <small>${formatGBPWhole(f.amount)} ${FREQUENCIES[f.freq].label.toLowerCase()}</small></button>`)
        .join('') || '<p class="note">You have all of these covered.</p>'
    }</div>
  </aside>`;
}

export function render(root, { state }) {
  const totals = budgetTotals(state);
  root.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Your plan</div><h1>Budget</h1>
      <p>Every pound in and out, at whatever frequency you pay it. Changes save as you go.</p></div>
      <a class="btn btn-ghost" href="#/calculators?tool=takehome">Work out take-home pay</a></div>
    <div class="budget-layout">
      <div class="stack">${incomeSection(state, totals)}${outgoingsSection(state, totals)}</div>
      <div class="stack sticky-col">${summaryCard(totals)}${forgottenCard(state)}</div>
    </div>`;

  on(root, 'change', '[data-field]', (_e, el) => {
    const { id, list, field } = el.dataset;
    let value = el.value;
    if (field === 'amount') value = Math.max(parseAmount(value), 0);
    if (field === 'day') value = value === '' ? undefined : Math.min(Math.max(Math.round(Number(value)), 1), 31);
    if (field === 'name' && !value.trim()) return;
    updateItem(list, id, { [field]: value });
  });

  on(root, 'click', '[data-remove]', (_e, el) => {
    const item = (el.dataset.list === 'income' ? state.income : state.expenses).find((l) => l.id === el.dataset.remove);
    removeItem(el.dataset.list, el.dataset.remove);
    toast(`Removed “${item?.name ?? 'line'}”`);
  });

  on(root, 'submit', '[data-add]', (e, form) => {
    e.preventDefault();
    const v = formValues(form);
    const line = { name: v.name.trim(), amount: parseAmount(v.amount), freq: v.freq };
    if (v.day) line.day = Math.min(Math.max(Number(v.day), 1), 31);
    if (v.category) line.category = v.category;
    addItem(form.dataset.add, line);
    toast(`Added “${line.name}” — ${formatGBP(toMonthly(line.amount, line.freq))} a month`);
  });

  on(root, 'click', '[data-forgotten]', (_e, el) => {
    const item = FORGOTTEN.find((f) => f.name === el.dataset.forgotten);
    addItem('expenses', { ...item });
    toast(`Added “${item.name}” to ${CATEGORIES.find((c) => c.id === item.category).name}`);
  });
}
