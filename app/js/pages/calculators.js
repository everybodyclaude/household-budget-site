// Calculators page: six live tools — take-home pay, pay-and-bill converter, savings target,
// debt payoff, emergency fund and a fair split of shared bills. Results update as you type.
import { addItem } from '../store.js';
import { budgetTotals, categoryBreakdown } from '../budget-math.js';
import { takeHomePay, savingsTimeline, debtPayoff, fairSplit, monthsInWords, TAX_YEAR } from '../calculator-math.js';
import { FREQUENCIES, convert, formatGBP, formatGBPWhole, formatPercent, parseAmount, pence } from '../money.js';
import { esc, on, toast } from '../dom.js';

const money = (name, value, label) =>
  `<label class="field">${label}<span class="money-input"><input type="text" inputmode="decimal" name="${name}" value="${value}"></span></label>`;
const number = (name, value, label, step = '0.1') =>
  `<label class="field">${label}<input type="number" name="${name}" value="${value}" step="${step}" min="0"></label>`;
const dateIn = (months) => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
};
const resultRows = (rows) => `<dl class="result-list">${rows.map(([k, v, cls = '']) => `<div class="${cls}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

function buildTools(state) {
  const totals = budgetTotals(state);
  const essentials = categoryBreakdown(state).filter((c) => c.group === 'needs').reduce((a, c) => a + c.monthly, 0);
  const emergencySaved = state.goals.find((g) => /emergency|rainy/i.test(g.name))?.saved ?? 0;
  const [incA, incB] = state.income.map((l) => convert(l.amount, l.freq, 'monthly'));
  return [
    {
      id: 'takehome',
      title: 'Take-home pay',
      intro: `What a salary pays after Income Tax and National Insurance in ${TAX_YEAR.label} (England, Wales and Northern Ireland). Scottish income tax bands differ.`,
      fields: `${money('gross', '32000', 'Salary before tax (a year)')}${number('pension', '5', 'Pension contribution %', '0.5')}
        <label class="field check"><input type="checkbox" name="sacrifice"> Pension by salary sacrifice</label>`,
      compute(v) {
        const r = takeHomePay(parseAmount(v.gross), Number(v.pension) || 0, v.sacrifice === 'on');
        return `${resultRows([
          ['Income Tax', `−${formatGBP(r.tax)}`],
          ['National Insurance', `−${formatGBP(r.ni)}`],
          ['Pension', `−${formatGBP(r.pension)}`],
          ['Take-home a year', formatGBP(r.net), 'total'],
          ['Take-home a month', `<b>${formatGBP(r.monthly)}</b>`, 'big'],
          ['Take-home a week', formatGBP(r.weekly)],
        ])}<button class="btn btn-small" type="button" data-use-pay="${pence(r.monthly)}">Add ${formatGBPWhole(r.monthly)}/month to my income</button>
        <p class="note">Pension is taken before tax, as in a net pay scheme (relief-at-source schemes take it from pay after tax and add the relief to your pot). Student loan repayments, tax codes other than 1257L and benefits in kind are not included.</p>`;
      },
    },
    {
      id: 'convert',
      title: 'Weekly ⇄ monthly converter',
      intro: 'Turn any amount into every other frequency, using 52 weeks and 12 months in a year.',
      fields: `${money('amount', '125', 'Amount')}<label class="field">Paid<select name="from">${Object.entries(FREQUENCIES)
        .map(([id, f]) => `<option value="${id}"${id === 'weekly' ? ' selected' : ''}>${f.label}</option>`)
        .join('')}</select></label>`,
      compute(v) {
        const amount = parseAmount(v.amount);
        return resultRows(Object.entries(FREQUENCIES).map(([id, f]) => [f.label, formatGBP(convert(amount, v.from, id)), id === v.from ? 'muted-row' : id === 'monthly' ? 'big' : '']));
      },
    },
    {
      id: 'savings',
      title: 'How long to save?',
      intro: 'See when regular saving reaches a target, including interest on an easy-access or regular saver account.',
      fields: `${money('target', '5000', 'Target')}${money('start', '500', 'Saved already')}${money('monthly', '200', 'Saving each month')}${number('aer', '4', 'Interest rate (AER %)')}`,
      compute(v) {
        const target = parseAmount(v.target);
        const r = savingsTimeline(target, parseAmount(v.start), parseAmount(v.monthly), Number(v.aer) || 0);
        if (!Number.isFinite(r.months)) return '<p class="callout over">At this rate the target is never reached. Add a monthly amount.</p>';
        return resultRows([
          ['Time to target', `<b>${monthsInWords(r.months)}</b>`, 'big'],
          ['You get there by', dateIn(r.months)],
          ['Interest earned', formatGBP(r.interest)],
          ['Weekly equivalent', `${formatGBP((parseAmount(v.monthly) * 12) / 52)} a week`],
        ]);
      },
    },
    {
      id: 'debt',
      title: 'Debt payoff',
      intro: 'How long a credit card or loan takes to clear, and what paying a little extra saves.',
      fields: `${money('balance', '2400', 'Balance owed')}${number('apr', '24.9', 'Interest rate (APR %)')}${money('payment', '120', 'Monthly payment')}${money('extra', '50', 'Extra each month')}`,
      compute(v) {
        const balance = parseAmount(v.balance);
        const apr = Number(v.apr) || 0;
        const pay = parseAmount(v.payment);
        const base = debtPayoff(balance, apr, pay);
        if (!Number.isFinite(base.months)) {
          return `<p class="callout over">${formatGBP(pay)} a month doesn’t cover the ${formatGBP(base.firstMonthInterest)} interest added each month, so the debt never clears. Pay more, or get free advice from StepChange or National Debtline.</p>`;
        }
        const faster = debtPayoff(balance, apr, pay + parseAmount(v.extra));
        return resultRows([
          ['Debt-free in', `<b>${monthsInWords(base.months)}</b>`, 'big'],
          ['Total interest', formatGBP(base.interest)],
          [`With ${formatGBP(parseAmount(v.extra))} extra`, monthsInWords(faster.months), 'total'],
          ['Interest saved', `<span class="pos">${formatGBP(base.interest - faster.interest)}</span>`],
          ['Time saved', monthsInWords(base.months - faster.months)],
        ]);
      },
    },
    {
      id: 'emergency',
      title: 'Emergency fund',
      intro: 'How much to keep for a job loss, a broken boiler or a big car repair. Filled in from the essentials in your budget.',
      fields: `${money('essentials', essentials.toFixed(2), 'Essential costs a month')}${number('months', '3', 'Months to cover', '1')}${money('have', String(emergencySaved), 'Saved already')}${money('monthly', Math.max(totals.leftOver, 50).toFixed(0), 'Can put aside a month')}`,
      compute(v) {
        const target = parseAmount(v.essentials) * (Number(v.months) || 0);
        const gap = Math.max(target - parseAmount(v.have), 0);
        const monthly = parseAmount(v.monthly);
        const months = gap === 0 ? 0 : monthly > 0 ? Math.ceil(gap / monthly) : Infinity;
        return resultRows([
          ['Fund to aim for', `<b>${formatGBP(target)}</b>`, 'big'],
          ['Still to save', formatGBP(gap)],
          ['Time to fill it', gap === 0 ? 'Done — fully funded' : monthsInWords(months)],
          ['Ready by', gap === 0 || !Number.isFinite(months) ? '—' : dateIn(months)],
        ]);
      },
    },
    {
      id: 'split',
      title: 'Fair split of shared bills',
      intro: 'Couples and housemates: share household bills in proportion to what each person earns, so both keep a fair amount for themselves.',
      fields: `${money('bills', essentials.toFixed(2), 'Shared bills a month')}${money('a', (incA ?? 2000).toFixed(2), 'Person 1 take-home')}${money('b', (incB ?? 1500).toFixed(2), 'Person 2 take-home')}`,
      compute(v) {
        const a = parseAmount(v.a);
        const b = parseAmount(v.b);
        const r = fairSplit(parseAmount(v.bills), a, b);
        return resultRows([
          [`Person 1 pays (${formatPercent(r.shareA)})`, `<b>${formatGBP(r.payA)}</b>`, 'big'],
          [`Person 2 pays (${formatPercent(r.shareB)})`, `<b>${formatGBP(r.payB)}</b>`, 'big'],
          ['Person 1 keeps', formatGBP(a - r.payA)],
          ['Person 2 keeps', formatGBP(b - r.payB)],
          ['A 50/50 split would be', `${formatGBP(parseAmount(v.bills) / 2)} each`],
        ]);
      },
    },
  ];
}

export function render(root, { state, params }) {
  const tools = buildTools(state);
  root.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Tools</div><h1>Calculators</h1>
      <p>Quick answers to the money questions households ask most. Everything works out as you type.</p></div></div>
    <nav class="tool-index" aria-label="Calculators">${tools.map((t) => `<a href="#/calculators?tool=${t.id}">${esc(t.title)}</a>`).join('')}</nav>
    <div class="grid grid-2 tools-grid">${tools
      .map(
        (t) => `<section class="card tool" id="tool-${t.id}">
        <h2>${esc(t.title)}</h2><p class="note">${esc(t.intro)}</p>
        <form class="tool-form" data-tool="${t.id}">${t.fields}</form>
        <div class="tool-result" aria-live="polite"></div></section>`,
      )
      .join('')}</div>`;

  const update = (form) => {
    const tool = tools.find((t) => t.id === form.dataset.tool);
    form.nextElementSibling.innerHTML = tool.compute(Object.fromEntries(new FormData(form).entries()));
  };
  root.querySelectorAll('.tool-form').forEach(update);
  on(root, 'input', '.tool-form', (_e, form) => update(form));
  on(root, 'change', '.tool-form', (_e, form) => update(form));
  on(root, 'submit', '.tool-form', (e) => e.preventDefault());
  on(root, 'click', '[data-use-pay]', (_e, el) => {
    addItem('income', { name: 'Salary (from take-home calculator)', amount: Number(el.dataset.usePay), freq: 'monthly' });
    toast(`Added ${formatGBP(Number(el.dataset.usePay))} a month to your income`);
    location.hash = '#/budget';
  });

  const wanted = params.get('tool');
  if (wanted) {
    const el = root.querySelector(`#tool-${CSS.escape(wanted)}`);
    if (el) setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
  }
}
