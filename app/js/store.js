// The household's budget, kept in this browser's localStorage. Nothing leaves the device.
import { sampleHousehold, blankHousehold, newId } from './sample-data.js';

const STORAGE_KEY = 'kitty-household-budget-v1';
const listeners = new Set();
let state = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.version === 1 && Array.isArray(saved.income)) return saved;
  } catch {
    // Storage blocked or corrupt: fall back to the example household.
  }
  return sampleHousehold();
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing may refuse storage; the budget still works for this visit.
  }
  listeners.forEach((fn) => fn(state));
}

/** The current budget (treat as read-only; change it through the functions below). */
export function getState() {
  return state;
}

/** Run `fn` whenever the budget changes. Returns an unsubscribe function. */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Add a line to `income`, `expenses`, `goals` or `transactions`. */
export function addItem(list, item) {
  state[list] = [...state[list], { id: newId(list[0]), ...item }];
  save();
}

/** Change fields of one item in a list. */
export function updateItem(list, id, changes) {
  state[list] = state[list].map((item) => (item.id === id ? { ...item, ...changes } : item));
  save();
}

/** Remove one item from a list. */
export function removeItem(list, id) {
  state[list] = state[list].filter((item) => item.id !== id);
  save();
}

export function setHouseholdName(name) {
  state.household = name.trim() || 'Our household';
  save();
}

export function resetToSample() {
  state = sampleHousehold();
  save();
}

export function startBlank() {
  state = blankHousehold();
  save();
}

/** Replace the budget with an imported backup. Throws if the file isn't a budget. */
export function importBudget(data) {
  const lists = ['income', 'expenses', 'goals', 'transactions'];
  if (!data || data.version !== 1 || !lists.every((k) => Array.isArray(data[k]))) {
    throw new Error('That file is not a budget backup from this site.');
  }
  state = { version: 1, household: String(data.household || 'Our household'), ...Object.fromEntries(lists.map((k) => [k, data[k]])) };
  save();
}

/** The whole budget as a JSON string, for the backup download. */
export function exportBudget() {
  return JSON.stringify(state, null, 2);
}
