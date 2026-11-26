// Pure maths behind the calculators page: UK take-home pay, saving towards a target,
// paying off a debt, and splitting shared bills fairly.

/** UK income tax and employee National Insurance for 2026/27 (England, Wales and Northern Ireland). */
export const TAX_YEAR = {
  label: '2026/27',
  personalAllowance: 12570,
  taperStart: 100000,
  basicBand: 37700,
  higherLimit: 125140,
  rates: { basic: 0.2, higher: 0.4, additional: 0.45 },
  ni: { primaryThreshold: 12570, upperEarningsLimit: 50270, main: 0.08, upper: 0.02 },
};

/**
 * Yearly take-home pay from a gross salary.
 * pensionPct: employee pension contribution as % of salary.
 * sacrifice: true if the pension is paid by salary sacrifice (also saves National Insurance).
 */
export function takeHomePay(gross, pensionPct = 0, sacrifice = false) {
  const t = TAX_YEAR;
  const pension = Math.max(gross, 0) * (Math.max(pensionPct, 0) / 100);
  const taxable = Math.max(gross - pension, 0);
  const allowance = Math.max(t.personalAllowance - Math.max(taxable - t.taperStart, 0) / 2, 0);
  const afterAllowance = Math.max(taxable - allowance, 0);
  const basic = Math.min(afterAllowance, t.basicBand);
  const higher = Math.min(Math.max(afterAllowance - t.basicBand, 0), Math.max(t.higherLimit - t.basicBand - allowance, 0));
  const additional = Math.max(afterAllowance - basic - higher, 0);
  const tax = basic * t.rates.basic + higher * t.rates.higher + additional * t.rates.additional;
  const niPay = sacrifice ? taxable : Math.max(gross, 0);
  const ni =
    Math.max(Math.min(niPay, t.ni.upperEarningsLimit) - t.ni.primaryThreshold, 0) * t.ni.main +
    Math.max(niPay - t.ni.upperEarningsLimit, 0) * t.ni.upper;
  const net = Math.max(gross, 0) - pension - tax - ni;
  return { gross, pension, tax, ni, net, allowance, monthly: net / 12, weekly: net / 52 };
}

/**
 * Months to grow `start` to `target` paying `monthly` in, with interest at `aer`% a year
 * (compounded monthly). Returns { months, interest, schedule } or months = Infinity if never.
 */
export function savingsTimeline(target, start, monthly, aer) {
  const rate = Math.pow(1 + Math.max(aer, 0) / 100, 1 / 12) - 1;
  let balance = Math.max(start, 0);
  let paidIn = balance;
  let months = 0;
  const schedule = [];
  while (balance < target && months < 1200) {
    balance = balance * (1 + rate) + monthly;
    paidIn += monthly;
    months++;
    if (months % 12 === 0) schedule.push({ year: months / 12, balance });
    if (monthly <= 0 && rate <= 0) break;
  }
  if (balance < target) return { months: Infinity, interest: 0, schedule };
  return { months, balance, interest: balance - paidIn, schedule };
}

/** Months and total interest to clear `balance` at `apr`% paying `payment` a month. */
export function debtPayoff(balance, apr, payment) {
  const rate = Math.max(apr, 0) / 100 / 12;
  let left = Math.max(balance, 0);
  let interest = 0;
  let months = 0;
  if (left > 0 && payment <= left * rate) return { months: Infinity, interest: Infinity, firstMonthInterest: left * rate };
  while (left > 0.005 && months < 1200) {
    const charge = left * rate;
    interest += charge;
    left = left + charge - payment;
    months++;
  }
  return { months, interest, firstMonthInterest: balance * rate };
}

/** Split a shared monthly bill total in proportion to two incomes. */
export function fairSplit(total, incomeA, incomeB) {
  const sum = Math.max(incomeA, 0) + Math.max(incomeB, 0);
  const shareA = sum > 0 ? Math.max(incomeA, 0) / sum : 0.5;
  return { shareA, shareB: 1 - shareA, payA: total * shareA, payB: total * (1 - shareA) };
}

/** "2 years 3 months" style wording for a number of months. */
export function monthsInWords(months) {
  if (!Number.isFinite(months)) return 'never at this rate';
  const y = Math.floor(months / 12);
  const m = months % 12;
  const part = (n, w) => (n ? `${n} ${w}${n === 1 ? '' : 's'}` : '');
  return [part(y, 'year'), part(m, 'month')].filter(Boolean).join(' ') || 'straight away';
}
