// A worked example household (two adults, two children, one car) so every page shows real
// figures on first visit. Everything here can be edited, cleared or reset from the Data page.

const INCOME = [
  { name: 'Main salary (take-home)', amount: 2465, freq: 'monthly', day: 28 },
  { name: 'Part-time wages (take-home)', amount: 640, freq: 'fortnightly' },
  { name: 'Child Benefit (2 children)', amount: 44.95, freq: 'weekly' },
];

const EXPENSES = [
  { name: 'Mortgage', amount: 985, freq: 'monthly', category: 'home', day: 1 },
  { name: 'Council tax (Band C)', amount: 2124, freq: 'yearly', category: 'home' },
  { name: 'Home & contents insurance', amount: 24.5, freq: 'monthly', category: 'home', day: 15 },
  { name: 'Gas & electricity', amount: 148, freq: 'monthly', category: 'bills', day: 5 },
  { name: 'Water', amount: 46, freq: 'monthly', category: 'bills', day: 20 },
  { name: 'Broadband', amount: 34, freq: 'monthly', category: 'bills', day: 12 },
  { name: 'Mobile phones (x2)', amount: 31, freq: 'monthly', category: 'bills', day: 18 },
  { name: 'TV licence', amount: 180, freq: 'yearly', category: 'bills' },
  { name: 'Supermarket shop', amount: 125, freq: 'weekly', category: 'food' },
  { name: 'Cleaning & toiletries', amount: 40, freq: 'monthly', category: 'food' },
  { name: 'Fuel', amount: 150, freq: 'monthly', category: 'transport' },
  { name: 'Car insurance', amount: 612, freq: 'yearly', category: 'transport' },
  { name: 'Vehicle tax', amount: 195, freq: 'yearly', category: 'transport' },
  { name: 'MOT & service', amount: 260, freq: 'yearly', category: 'transport' },
  { name: 'After-school club', amount: 280, freq: 'monthly', category: 'family', day: 1 },
  { name: 'Swimming lessons', amount: 36, freq: 'fourweekly', category: 'family' },
  { name: 'School uniform & trips', amount: 360, freq: 'yearly', category: 'family' },
  { name: 'Pocket money', amount: 10, freq: 'weekly', category: 'family' },
  { name: 'Emergency fund transfer', amount: 150, freq: 'monthly', category: 'savings', day: 2 },
  { name: 'Holiday pot transfer', amount: 60, freq: 'monthly', category: 'savings', day: 2 },
  { name: 'Eating out & takeaways', amount: 90, freq: 'monthly', category: 'leisure' },
  { name: 'Streaming & apps', amount: 28, freq: 'monthly', category: 'leisure', day: 8 },
  { name: 'Clothes & shoes', amount: 70, freq: 'monthly', category: 'leisure' },
  { name: 'Gym membership', amount: 32, freq: 'monthly', category: 'leisure', day: 3 },
  { name: 'Haircuts', amount: 30, freq: 'monthly', category: 'leisure' },
  { name: 'Christmas & birthdays', amount: 700, freq: 'yearly', category: 'leisure' },
  { name: 'Credit card repayment', amount: 120, freq: 'monthly', category: 'debt', day: 25 },
  { name: 'Car finance', amount: 189, freq: 'monthly', category: 'debt', day: 10 },
];

const GOALS = [
  { name: 'Emergency fund (3 months of essentials)', target: 8000, saved: 3450, monthsAway: 18 },
  { name: 'Summer holiday in Cornwall', target: 2400, saved: 950, monthsAway: 8 },
  { name: 'Christmas presents & food', target: 600, saved: 540, monthsAway: 1 },
  { name: 'Replacement boiler', target: 3000, saved: 600, monthsAway: 22 },
];

// Day of month, description, category, amount — one typical month of real spending.
const MONTH_OF_SPENDING = [
  [1, 'Mortgage payment', 'home', 985], [1, 'Council tax instalment', 'home', 212.4],
  [1, 'After-school club', 'family', 280], [1, 'Pocket money', 'family', 10],
  [2, 'Emergency fund transfer', 'savings', 150], [2, 'Holiday pot transfer', 'savings', 60],
  [2, 'Supermarket big shop', 'food', 118.4], [3, 'Gym membership', 'leisure', 32],
  [4, 'Swimming lessons', 'family', 36], [5, 'Gas & electricity', 'bills', 148],
  [6, 'Fuel', 'transport', 62.1], [7, 'Pizza takeaway', 'leisure', 27.5],
  [8, 'Streaming & apps', 'leisure', 28], [8, 'Pocket money', 'family', 10],
  [9, 'Supermarket big shop', 'food', 131.75], [9, 'Cleaning & toiletries', 'food', 18.6],
  [10, 'Car finance', 'debt', 189], [11, 'School shoes', 'family', 45],
  [12, 'Broadband', 'bills', 34], [13, 'Haircuts', 'leisure', 30],
  [14, 'Family meal out', 'leisure', 64.2], [15, 'Home insurance', 'home', 24.5],
  [15, 'Pocket money', 'family', 10], [16, 'Supermarket big shop', 'food', 109.2],
  [17, 'Birthday present', 'leisure', 35], [18, 'Mobile phones', 'bills', 31],
  [19, 'School trip', 'family', 22], [20, 'Water', 'bills', 46], [20, 'Fuel', 'transport', 58.4],
  [21, 'Coffee & cake', 'leisure', 8.4], [22, 'Pocket money', 'family', 10],
  [23, 'Supermarket big shop', 'food', 142.6], [23, 'Cleaning & toiletries', 'food', 14.35],
  [25, 'Credit card repayment', 'debt', 120], [27, 'Fuel', 'transport', 55.8],
  [29, 'Pocket money', 'family', 10], [30, 'Supermarket big shop', 'food', 121.3],
];

let counter = 0;
const newId = (prefix) => `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}`;

function isoDate(year, month, day) {
  const last = new Date(year, month + 1, 0).getDate();
  const d = new Date(year, month, Math.min(day, last));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sampleTransactions(today) {
  const list = [];
  const thisYear = today.getFullYear();
  const thisMonth = today.getMonth();
  for (const [day, desc, category, amount] of MONTH_OF_SPENDING) {
    list.push({ id: newId('t'), date: isoDate(thisYear, thisMonth - 1, day), desc, category, amount });
    if (day <= today.getDate()) {
      list.push({ id: newId('t'), date: isoDate(thisYear, thisMonth, day), desc, category, amount });
    }
  }
  return list.sort((a, b) => b.date.localeCompare(a.date));
}

/** A complete example budget, dated around `today`. */
export function sampleHousehold(today = new Date()) {
  return {
    version: 1,
    household: 'The Hartley household',
    income: INCOME.map((line) => ({ id: newId('i'), ...line })),
    expenses: EXPENSES.map((line) => ({ id: newId('e'), ...line })),
    goals: GOALS.map(({ monthsAway, ...goal }) => ({
      id: newId('g'),
      ...goal,
      targetDate: isoDate(today.getFullYear(), today.getMonth() + monthsAway, 20),
    })),
    transactions: sampleTransactions(today),
  };
}

/** An empty budget for a household starting from scratch. */
export function blankHousehold() {
  return { version: 1, household: 'Our household', income: [], expenses: [], goals: [], transactions: [] };
}

export { newId, isoDate };
