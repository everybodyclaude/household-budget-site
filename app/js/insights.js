// Plain-English checks on a budget: what is going well and what to look at next.
import { budgetTotals, categoryBreakdown, groupSplit, goalPlan } from './budget-math.js';
import { formatGBPWhole, formatPercent } from './money.js';

/** A short list of { tone: 'good'|'warn'|'over', title, text } observations about the budget. */
export function budgetInsights(state) {
  const out = [];
  const totals = budgetTotals(state);
  if (state.income.length === 0) {
    return [{ tone: 'warn', title: 'Add your income first', text: 'Start on the Budget page with take-home pay, benefits and any other money coming in.' }];
  }

  if (totals.leftOver < 0) {
    out.push({
      tone: 'over',
      title: `You are ${formatGBPWhole(-totals.leftOver)} a month short`,
      text: `Outgoings are higher than income. That is ${formatGBPWhole((-totals.leftOver * 12) / 52)} a week going on credit or savings. Look at Personal & leisure first, then shop around for bills.`,
    });
  } else if (totals.leftOver > 0) {
    const goals = state.goals.map((g) => goalPlan(g)).filter((p) => !p.done);
    const needed = goals.reduce((a, p) => a + p.monthly, 0);
    out.push({
      tone: 'good',
      title: `${formatGBPWhole(totals.leftOver)} a month is not yet given a job`,
      text:
        needed > 0
          ? `Your savings goals need ${formatGBPWhole(needed)} a month to hit their dates. Moving the spare money into them on payday stops it drifting into everyday spending.`
          : 'Give it a job on payday — an emergency fund, overpaying debt, or a goal — before it drifts into everyday spending.',
    });
  }

  const split = groupSplit(state);
  const needs = split.find((g) => g.id === 'needs');
  if (needs.share > 0.6) {
    out.push({
      tone: 'warn',
      title: `Needs take ${formatPercent(needs.share)} of income`,
      text: 'Above the 50% guide, which is common where housing costs are high. The biggest levers are usually energy and broadband tariffs, insurance renewals and the food shop.',
    });
  } else if (needs.share > 0) {
    out.push({ tone: 'good', title: `Needs take ${formatPercent(needs.share)} of income`, text: 'Within reach of the 50% guide, which leaves room for saving and treats.' });
  }

  const essentials = categoryBreakdown(state).filter((c) => c.group === 'needs').reduce((a, c) => a + c.monthly, 0);
  const emergency = state.goals.find((g) => /emergency|rainy/i.test(g.name));
  if (emergency && essentials > 0) {
    const months = emergency.saved / essentials;
    out.push({
      tone: months >= 3 ? 'good' : 'warn',
      title: `Emergency fund covers ${months.toFixed(1)} months of essentials`,
      text: `Essentials cost ${formatGBPWhole(essentials)} a month. Three months (${formatGBPWhole(essentials * 3)}) is the usual first target; six if your income is irregular.`,
    });
  }

  const debt = categoryBreakdown(state).find((c) => c.id === 'debt');
  if (debt.monthly > 0 && totals.income > 0) {
    const share = debt.monthly / totals.income;
    out.push({
      tone: share > 0.2 ? 'over' : 'warn',
      title: `Debt repayments: ${formatPercent(share)} of income`,
      text:
        share > 0.2
          ? 'Over a fifth of income is going on debt. Free, confidential help is available from StepChange, National Debtline or Citizens Advice.'
          : 'Paying the highest-interest debt first (usually credit cards) saves the most money. Try the debt calculator.',
    });
  }
  return out;
}
