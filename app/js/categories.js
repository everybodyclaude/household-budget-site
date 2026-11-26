// The household budget categories, in a fixed order. Each belongs to a 50/30/20 group
// (needs, wants, savings) and keeps the same colour everywhere it appears.

export const CATEGORIES = [
  { id: 'home', name: 'Home', group: 'needs', color: '#257de0', hint: 'Rent or mortgage, council tax, home insurance' },
  { id: 'bills', name: 'Bills & utilities', group: 'needs', color: '#f47230', hint: 'Energy, water, broadband, phones, TV licence' },
  { id: 'food', name: 'Food & household', group: 'needs', color: '#00b894', hint: 'Supermarket shop, cleaning, toiletries' },
  { id: 'transport', name: 'Transport', group: 'needs', color: '#f2a600', hint: 'Fuel, insurance, MOT, train and bus fares' },
  { id: 'family', name: 'Children & family', group: 'needs', color: '#ee7fac', hint: 'Childcare, school costs, clubs, pets' },
  { id: 'savings', name: 'Savings', group: 'savings', color: '#008a17', hint: 'Emergency fund, sinking funds, pension top-ups' },
  { id: 'leisure', name: 'Personal & leisure', group: 'wants', color: '#6a4ce2', hint: 'Eating out, subscriptions, clothes, gifts, holidays' },
  { id: 'debt', name: 'Debt repayments', group: 'savings', color: '#ec4647', hint: 'Credit cards, loans, car finance, overdraft' },
];

export const GROUPS = {
  needs: { name: 'Needs', target: 0.5, blurb: 'Housing, bills, food, getting to work, childcare' },
  wants: { name: 'Wants', target: 0.3, blurb: 'Treats, hobbies, eating out, holidays' },
  savings: { name: 'Savings & debt', target: 0.2, blurb: 'Building savings and clearing debt faster' },
};

const byId = new Map(CATEGORIES.map((c) => [c.id, c]));

/** Look up a category by id, falling back to Personal & leisure for unknown ids. */
export function category(id) {
  return byId.get(id) ?? byId.get('leisure');
}
