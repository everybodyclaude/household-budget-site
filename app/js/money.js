// Money helpers: GBP formatting and converting amounts between pay/bill frequencies.

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const gbpWhole = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });

/** Format a number as pounds and pence, e.g. £1,234.56. */
export function formatGBP(value) {
  return gbp.format(Number.isFinite(value) ? value : 0);
}

/** Format a number as whole pounds, e.g. £1,235 — used for headline figures. */
export function formatGBPWhole(value) {
  return gbpWhole.format(Number.isFinite(value) ? Math.round(value) : 0);
}

/** Format a signed amount with an explicit + or − sign. */
export function formatSigned(value) {
  const sign = value < 0 ? '−' : '+';
  return sign + formatGBP(Math.abs(value));
}

/** Format a share as a percentage, e.g. 0.237 → "24%". */
export function formatPercent(share) {
  return `${Math.round((Number.isFinite(share) ? share : 0) * 100)}%`;
}

/** How many times each frequency happens in a year. */
export const FREQUENCIES = {
  weekly: { label: 'Weekly', perYear: 52 },
  fortnightly: { label: 'Fortnightly', perYear: 26 },
  fourweekly: { label: 'Every 4 weeks', perYear: 13 },
  monthly: { label: 'Monthly', perYear: 12 },
  quarterly: { label: 'Quarterly', perYear: 4 },
  yearly: { label: 'Yearly', perYear: 1 },
};

/** Convert an amount paid at `freq` into a yearly total. */
export function toYearly(amount, freq) {
  const f = FREQUENCIES[freq] ?? FREQUENCIES.monthly;
  return (Number(amount) || 0) * f.perYear;
}

/** Convert an amount paid at `freq` into its average calendar-month equivalent. */
export function toMonthly(amount, freq) {
  return toYearly(amount, freq) / 12;
}

/** Convert an amount paid at `freq` into its average weekly equivalent. */
export function toWeekly(amount, freq) {
  return toYearly(amount, freq) / 52;
}

/** Convert between any two frequencies. */
export function convert(amount, fromFreq, toFreq) {
  const to = FREQUENCIES[toFreq] ?? FREQUENCIES.monthly;
  return toYearly(amount, fromFreq) / to.perYear;
}

/** Parse what someone typed into an amount box ("£1,200.50" → 1200.5). */
export function parseAmount(text) {
  const n = parseFloat(String(text).replace(/[£,\s]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

/** Round to whole pence. */
export function pence(value) {
  return Math.round(value * 100) / 100;
}
