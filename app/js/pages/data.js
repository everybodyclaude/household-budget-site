// Your data page: name the household, back up and restore the budget, print it, or start again.
import { setHouseholdName, exportBudget, importBudget, resetToSample, startBlank } from '../store.js';
import { budgetTotals } from '../budget-math.js';
import { formatGBP } from '../money.js';
import { esc, on, toast, downloadText, todayISO } from '../dom.js';

export function render(root, { state }) {
  const totals = budgetTotals(state);
  const size = new Blob([exportBudget()]).size;
  root.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Settings</div><h1>Your data</h1>
      <p>Kitty keeps your budget in this browser only. There is no account, no tracking and nothing is uploaded — so download a backup now and then.</p></div></div>
    <div class="grid grid-2">
      <section class="card">
        <h2>Household</h2>
        <form id="name-form" class="form-row name-row">
          <label class="field">Household name<input type="text" name="household" value="${esc(state.household)}" maxlength="60"></label>
          <button class="btn" type="submit">Save name</button>
        </form>
        <dl class="result-list" style="margin-top:1rem">
          <div><dt>Income lines</dt><dd>${state.income.length}</dd></div>
          <div><dt>Outgoing lines</dt><dd>${state.expenses.length}</dd></div>
          <div><dt>Savings goals</dt><dd>${state.goals.length}</dd></div>
          <div><dt>Logged transactions</dt><dd>${state.transactions.length}</dd></div>
          <div><dt>Monthly income / outgoings</dt><dd>${formatGBP(totals.income)} / ${formatGBP(totals.outgoings)}</dd></div>
          <div><dt>Space used in this browser</dt><dd>${(size / 1024).toFixed(1)} KB</dd></div>
        </dl>
      </section>
      <section class="card">
        <h2>Back up and restore</h2>
        <p class="note">A backup is a small file holding every line, goal and transaction. Keep it somewhere safe, or use it to move your budget to another device.</p>
        <div class="button-row">
          <button class="btn" id="backup" type="button">Download backup</button>
          <label class="btn btn-ghost file-btn">Restore from backup<input type="file" id="restore" accept="application/json,.json"></label>
          <button class="btn btn-ghost" id="print" type="button">Print this budget</button>
        </div>
        <h2 style="margin-top:1.5rem">Start again</h2>
        <p class="note">The example household shows how Kitty works with realistic figures. When you are ready, start blank and enter your own.</p>
        <div class="button-row">
          <button class="btn btn-danger" id="blank" type="button">Start a blank budget</button>
          <button class="btn btn-ghost" id="sample" type="button">Load the example household</button>
        </div>
      </section>
      <section class="card span-2">
        <h2>Privacy and offline use</h2>
        <ul class="facts">
          <li><b>Works offline.</b> Every page, chart and calculator runs from this site’s own files; once open, it needs no internet connection.</li>
          <li><b>Private by design.</b> Figures are saved in your browser’s local storage on this device. Clearing your browser data deletes them, so keep a backup.</li>
          <li><b>Shared computer?</b> Anyone using this browser profile can see the budget. Use a separate profile, or start blank when you are done.</li>
        </ul>
      </section>
    </div>`;

  on(root, 'submit', '#name-form', (e, form) => {
    e.preventDefault();
    setHouseholdName(form.elements.household.value);
    toast('Household name saved');
  });
  on(root, 'click', '#backup', () => {
    downloadText(`kitty-budget-backup-${todayISO()}.json`, exportBudget());
    toast('Backup downloaded');
  });
  on(root, 'change', '#restore', async (_e, input) => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      importBudget(JSON.parse(await file.text()));
      toast('Budget restored from backup');
    } catch (err) {
      toast(err instanceof SyntaxError ? 'That file could not be read.' : err.message);
    }
  });
  on(root, 'click', '#print', () => window.print());
  on(root, 'click', '#blank', () => {
    if (confirm('Clear every line, goal and transaction and start a blank budget? Download a backup first if you might want it back.')) {
      startBlank();
      toast('Blank budget ready — start with your income on the Budget page');
    }
  });
  on(root, 'click', '#sample', () => {
    if (confirm('Replace your current budget with the example household?')) {
      resetToSample();
      toast('Example household loaded');
    }
  });
}
