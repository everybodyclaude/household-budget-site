// Savings goals: what each goal needs per month and per week to land on its date, money
// paid in or taken out, and whether the budget can afford all goals together.
import { addItem, updateItem, removeItem } from '../store.js';
import { budgetTotals, goalPlan } from '../budget-math.js';
import { meter } from '../charts.js';
import { formatGBP, formatGBPWhole, formatPercent, parseAmount, pence } from '../money.js';
import { esc, on, formValues, toast, longDate, isoDateIn } from '../dom.js';

const IDEAS = [
  { name: 'Emergency fund', target: 5000, months: 18 },
  { name: 'Christmas next year', target: 750, months: 12 },
  { name: 'Car replacement', target: 6000, months: 36 },
  { name: 'House deposit', target: 20000, months: 60 },
  { name: 'Family holiday', target: 2500, months: 9 },
  { name: 'New sofa', target: 900, months: 6 },
];

function goalCard(goal) {
  const p = goalPlan(goal);
  const status = p.done ? '<span class="tag good">Reached</span>' : p.overdue ? '<span class="tag over">Date passed</span>' : `<span class="tag">${p.months} month${p.months === 1 ? '' : 's'} to go</span>`;
  return `<article class="card goal-card">
    <div class="card-head"><h3>${esc(goal.name)}</h3>${status}</div>
    <div class="goal-figures"><b>${formatGBP(goal.saved)}</b><span>saved of ${formatGBP(goal.target)}</span></div>
    ${meter(p.progress, { color: 'var(--good)', label: `${goal.name} progress` })}
    <p class="note goal-meta">${formatPercent(p.progress)} there · target ${longDate(goal.targetDate)}</p>
    ${
      p.done
        ? '<p class="callout good">Goal reached. Move the money somewhere safe, or roll it into your next goal.</p>'
        : `<div class="goal-need"><div><span>Per month</span><b>${formatGBP(p.monthly)}</b></div><div><span>Per week</span><b>${formatGBP(p.weekly)}</b></div><div><span>Still to save</span><b>${formatGBPWhole(p.remaining)}</b></div></div>`
    }
    <form class="goal-move" data-goal="${goal.id}">
      <span class="money-input"><input type="text" inputmode="decimal" name="amount" placeholder="Amount" aria-label="Amount to add or take out" data-key="${goal.id}:move"></span>
      <button class="btn btn-small" name="dir" value="in" type="submit">Add money</button>
      <button class="btn btn-ghost btn-small" name="dir" value="out" type="submit">Take out</button>
    </form>
    <details class="goal-edit"><summary>Edit goal</summary>
      <div class="form-row goal-edit-row">
        <label class="field">Name<input type="text" value="${esc(goal.name)}" data-goal-field="name" data-id="${goal.id}"></label>
        <label class="field">Target<span class="money-input"><input type="text" inputmode="decimal" value="${goal.target}" data-goal-field="target" data-id="${goal.id}"></span></label>
        <label class="field">Target date<input type="date" value="${goal.targetDate}" data-goal-field="targetDate" data-id="${goal.id}"></label>
        <button class="btn btn-danger btn-small" type="button" data-remove-goal="${goal.id}">Delete goal</button>
      </div>
    </details>
  </article>`;
}

function summary(state) {
  const totals = budgetTotals(state);
  const plans = state.goals.map((g) => goalPlan(g));
  const needed = plans.reduce((a, p) => a + (p.done ? 0 : p.monthly), 0);
  const saved = state.goals.reduce((a, g) => a + Number(g.saved), 0);
  const target = state.goals.reduce((a, g) => a + Number(g.target), 0);
  const available = totals.saving + Math.max(totals.leftOver, 0);
  const enough = available >= needed;
  return `<section class="card goals-summary">
    <div class="grid grid-4">
      <div class="stat"><span>Saved so far</span><b>${formatGBP(saved)}</b><small>across ${state.goals.length} goal${state.goals.length === 1 ? '' : 's'}</small></div>
      <div class="stat"><span>Total of all targets</span><b>${formatGBP(target)}</b><small>${formatPercent(target ? saved / target : 0)} of the way</small></div>
      <div class="stat"><span>Goals need</span><b>${formatGBP(needed)}</b><small>a month (${formatGBP((needed * 12) / 52)} a week)</small></div>
      <div class="stat"><span>Your budget frees up</span><b class="${enough ? 'pos' : 'neg'}">${formatGBP(available)}</b><small>savings transfers + money left over</small></div>
    </div>
    <p class="callout ${enough ? 'good' : 'over'}" style="margin-top:1rem">${
      enough
        ? `Your budget can cover every goal on time with ${formatGBP(available - needed)} a month to spare. Set up standing orders for the day after payday so it happens automatically.`
        : `Goals need ${formatGBP(needed - available)} a month more than your budget frees up. Push a target date back, lower a target, or trim spending on the Budget page.`
    }</p>
  </section>`;
}

function addGoalForm() {
  return `<form class="card" id="add-goal">
    <h2>Start a new goal</h2>
    <div class="form-row add-goal-row">
      <label class="field">What are you saving for?<input type="text" name="name" required placeholder="e.g. New washing machine"></label>
      <label class="field">Target<span class="money-input"><input type="text" inputmode="decimal" name="target" required placeholder="0.00"></span></label>
      <label class="field">Saved already<span class="money-input"><input type="text" inputmode="decimal" name="saved" placeholder="0.00"></span></label>
      <label class="field">By when?<input type="date" name="targetDate" required value="${isoDateIn(12)}"></label>
      <button class="btn" type="submit">Add goal</button>
    </div>
    <p class="note" style="margin:.8rem 0 .4rem">Or start from a common goal:</p>
    <div class="chips">${IDEAS.map((i) => `<button type="button" class="chip" data-idea="${esc(i.name)}">+ ${esc(i.name)} <small>${formatGBPWhole(i.target)}</small></button>`).join('')}</div>
  </form>`;
}

export function render(root, { state }) {
  root.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Savings</div><h1>Savings goals</h1>
      <p>Name what you are saving for, set a date, and Kitty works out exactly what to put aside each month and each week.</p></div></div>
    ${summary(state)}
    <div class="grid grid-2 goals-grid">${state.goals.map(goalCard).join('')}</div>
    ${addGoalForm()}`;

  on(root, 'submit', '.goal-move', (e, form) => {
    e.preventDefault();
    const amount = parseAmount(form.elements.amount.value);
    if (amount <= 0) return toast('Enter an amount first');
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    const dir = e.submitter?.value === 'out' ? -1 : 1;
    updateItem('goals', goal.id, { saved: pence(Math.max(goal.saved + dir * amount, 0)) });
    toast(`${dir > 0 ? 'Added' : 'Took out'} ${formatGBP(amount)} ${dir > 0 ? 'to' : 'from'} ${goal.name}`);
  });
  on(root, 'change', '[data-goal-field]', (_e, el) => {
    const field = el.dataset.goalField;
    const value = field === 'target' ? Math.max(parseAmount(el.value), 0) : el.value.trim();
    if (value === '') return;
    updateItem('goals', el.dataset.id, { [field]: value });
  });
  on(root, 'click', '[data-remove-goal]', (_e, el) => {
    removeItem('goals', el.dataset.removeGoal);
    toast('Goal deleted');
  });
  on(root, 'submit', '#add-goal', (e, form) => {
    e.preventDefault();
    const v = formValues(form);
    addItem('goals', { name: v.name.trim(), target: parseAmount(v.target), saved: parseAmount(v.saved), targetDate: v.targetDate });
    toast(`New goal: ${v.name.trim()}`);
  });
  on(root, 'click', '[data-idea]', (_e, el) => {
    const idea = IDEAS.find((i) => i.name === el.dataset.idea);
    addItem('goals', { name: idea.name, target: idea.target, saved: 0, targetDate: isoDateIn(idea.months) });
    toast(`New goal: ${idea.name}`);
  });
}
