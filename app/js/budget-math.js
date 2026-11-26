// Budget arithmetic: totals, category and 50/30/20 breakdowns, goal plans and month tracking.
import { toMonthly, toWeekly, toYearly } from './money.js';
import { CATEGORIES, GROUPS } from './categories.js';

const sum = (values) => values.reduce((a, b) => a + b, 0);

/** Monthly, weekly and yearly totals for income, spending (excluding savings) and saving. */
export function budgetTotals(state) {
  const income = sum(state.income.map((l) => toMonthly(l.amount, l.freq)));
  const saving = sum(state.expenses.filter((l) => l.category === 'savings').map((l) => toMonthly(l.amount, l.freq)));
  const outgoings = sum(state.expenses.map((l) => toMonthly(l.amount, l.freq)));
  const spending = outgoings - saving;
  const leftOver = income - outgoings;
  return {
    income,
    spending,
    saving,
    outgoings,
    leftOver,
    savingsRate: income > 0 ? (saving + Math.max(leftOver, 0)) / income : 0,
    weekly: { income: (income * 12) / 52, outgoings: (outgoings * 12) / 52, leftOver: (leftOver * 12) / 52 },
    yearly: { income: income * 12, outgoings: outgoings * 12, leftOver: leftOver * 12 },
  };
}

/** Every category with its monthly, weekly and yearly planned total and its lines. */
export function categoryBreakdown(state) {
  return CATEGORIES.map((cat) => {
    const lines = state.expenses.filter((l) => l.category === cat.id);
    return {
      ...cat,
      lines,
      monthly: sum(lines.map((l) => toMonthly(l.amount, l.freq))),
      weekly: sum(lines.map((l) => toWeekly(l.amount, l.freq))),
      yearly: sum(lines.map((l) => toYearly(l.amount, l.freq))),
    };
  });
}

/** Needs / wants / savings shares of income, against the 50/30/20 guide. */
export function groupSplit(state) {
  const { income, leftOver } = budgetTotals(state);
  const cats = categoryBreakdown(state);
  return Object.entries(GROUPS).map(([id, group]) => {
    let monthly = sum(cats.filter((c) => c.group === id).map((c) => c.monthly));
    // Money left unallocated still counts as saving if it is not spent.
    if (id === 'savings') monthly += Math.max(leftOver, 0);
    return { id, ...group, monthly, share: income > 0 ? monthly / income : 0, targetMonthly: income * group.target };
  });
}

/** Whole months from `from` until an ISO date (at least 1 when the date is in the future). */
export function monthsUntil(isoDate, from = new Date()) {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return 0;
  const months = (d.getFullYear() - from.getFullYear()) * 12 + (d.getMonth() - from.getMonth());
  return d > from ? Math.max(months, 1) : 0;
}

/** What a savings goal needs each month and week to land on its date. */
export function goalPlan(goal, today = new Date()) {
  const remaining = Math.max(goal.target - goal.saved, 0);
  const months = monthsUntil(goal.targetDate, today);
  const monthly = remaining === 0 ? 0 : months > 0 ? remaining / months : remaining;
  return {
    remaining,
    months,
    monthly,
    weekly: (monthly * 12) / 52,
    progress: goal.target > 0 ? Math.min(goal.saved / goal.target, 1) : 0,
    done: remaining === 0,
    overdue: remaining > 0 && months === 0,
  };
}

/** Categories spent day to day (rather than fixed bills), tracked week by week. */
export const FLEXIBLE = ['food', 'transport', 'leisure'];

/** "2026-11" style key for a Date. */
export function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** Actual spending in one month, by category, against the monthly plan. */
export function monthTracking(state, key) {
  const [year, month] = key.split('-').map(Number);
  const inMonth = state.transactions.filter((t) => t.date.startsWith(key));
  const cats = categoryBreakdown(state).map((cat) => {
    const spent = sum(inMonth.filter((t) => t.category === cat.id).map((t) => Number(t.amount) || 0));
    return { ...cat, spent, remaining: cat.monthly - spent, share: cat.monthly > 0 ? spent / cat.monthly : spent > 0 ? 1.5 : 0 };
  });
  const daysInMonth = new Date(year, month, 0).getDate();
  const today = new Date();
  const isCurrent = monthKey(today) === key;
  const dayOfMonth = isCurrent ? today.getDate() : daysInMonth;
  const spent = sum(cats.map((c) => c.spent));
  const planned = sum(cats.map((c) => c.monthly));
  const flexible = inMonth.filter((t) => FLEXIBLE.includes(t.category));
  return {
    flexibleWeeks: weeklySpending(flexible, year, month, daysInMonth),
    flexibleWeeklyBudget: sum(cats.filter((c) => FLEXIBLE.includes(c.id)).map((c) => c.weekly)),
    key,
    transactions: inMonth.sort((a, b) => b.date.localeCompare(a.date)),
    categories: cats,
    spent,
    planned,
    remaining: planned - spent,
    daysInMonth,
    dayOfMonth,
    // Days still to spend in, counting today (today's spending is already in `spent`).
    daysLeft: isCurrent ? daysInMonth - dayOfMonth + 1 : 0,
    isCurrent,
    weeks: weeklySpending(inMonth, year, month, daysInMonth),
  };
}

/** Split a month's transactions into weeks: days 1–7, 8–14, 15–21, 22–28 and 29 onwards. */
function weeklySpending(transactions, year, month, daysInMonth) {
  const weeks = [];
  for (let start = 1; start <= daysInMonth; start += 7) {
    const end = Math.min(start + 6, daysInMonth);
    const spent = sum(
      transactions
        .filter((t) => {
          const day = Number(t.date.slice(8, 10));
          return day >= start && day <= end;
        })
        .map((t) => Number(t.amount) || 0),
    );
    const label = `${start}–${end} ${new Date(year, month - 1, 1).toLocaleDateString('en-GB', { month: 'short' })}`;
    weeks.push({ start, end, label, spent });
  }
  return weeks;
}

/** Monthly bills with a due day, in the order they next fall due from today. */
export function upcomingBills(state, today = new Date(), withinDays = 14) {
  const dated = [...state.expenses.map((l) => ({ ...l, kind: 'out' })), ...state.income.map((l) => ({ ...l, kind: 'in' }))]
    .filter((l) => l.freq === 'monthly' && l.day >= 1 && l.day <= 31);
  return dated
    .map((l) => {
      let due = new Date(today.getFullYear(), today.getMonth(), l.day);
      if (due < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
        due = new Date(today.getFullYear(), today.getMonth() + 1, l.day);
      }
      const inDays = Math.round((due - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
      return { ...l, due, inDays };
    })
    .filter((l) => l.inDays <= withinDays)
    .sort((a, b) => a.inDays - b.inDays);
}
