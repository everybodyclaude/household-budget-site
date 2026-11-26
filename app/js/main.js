// Starts the site: maps each #/route to its page module, renders it, and re-renders on changes.
import { getState, subscribe } from './store.js';

const ROUTES = {
  overview: { title: 'Overview', load: () => import('./pages/overview.js') },
  budget: { title: 'Budget', load: () => import('./pages/budget.js') },
  breakdown: { title: 'Weekly & monthly breakdown', load: () => import('./pages/breakdown.js') },
  spending: { title: 'Spending tracker', load: () => import('./pages/spending.js') },
  goals: { title: 'Savings goals', load: () => import('./pages/goals.js') },
  calculators: { title: 'Calculators', load: () => import('./pages/calculators.js') },
  guide: { title: 'Money guide', load: () => import('./pages/guide.js') },
  data: { title: 'Your data', load: () => import('./pages/data.js') },
};

/** Read "#/goals?x=1" as { name: 'goals', params }. */
function parseHash() {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('#')[0].split('?');
  const name = path.split('/')[0] || 'overview';
  return { name: ROUTES[name] ? name : 'overview', params: new URLSearchParams(query) };
}

async function showRoute({ focus = true } = {}) {
  const { name, params } = parseHash();
  const route = ROUTES[name];
  const page = await route.load();
  // A fresh element each render, so a page never stacks duplicate event listeners.
  const old = document.getElementById('view');
  const root = old.cloneNode(false);
  old.replaceWith(root);
  page.render(root, { state: getState(), params });
  document.title = `${route.title} — Kitty household budget`;
  document.querySelectorAll('.nav a').forEach((a) => {
    if (a.dataset.route === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  centreActiveTab();
  document.getElementById('household-name').textContent = getState().household;
  if (focus) {
    window.scrollTo(0, 0);
    root.focus({ preventScroll: true });
  }
}

/** On a phone the nav is a sideways-scrolling strip: bring the current tab into view. */
function centreActiveTab() {
  const nav = document.querySelector('.nav');
  const active = nav.querySelector('[aria-current]');
  if (!active || nav.scrollWidth <= nav.clientWidth) return;
  nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
}

// The skip link moves focus to the page without touching the #/route in the address bar.
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  document.getElementById('view').focus();
});

window.addEventListener('hashchange', () => showRoute());
// Any saved change redraws the current page in place, keeping the scroll position and putting
// focus back on the field the user had moved to (inputs carry a data-key that survives a redraw).
subscribe(() => {
  setTimeout(async () => {
    const key = document.activeElement?.dataset?.key;
    await showRoute({ focus: false });
    if (key) document.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  });
});
showRoute({ focus: false });
