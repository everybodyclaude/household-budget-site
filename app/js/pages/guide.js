// Money guide page: a contents list and the guide's articles, linkable by ?section=<id>.
import { GUIDE_SECTIONS } from '../guide-content.js';
import { esc } from '../dom.js';

export function render(root, { params }) {
  root.innerHTML = `
    <div class="page-head"><div><div class="eyebrow">Money guide</div><h1>Running a household budget in the UK</h1>
      <p>Plain-English advice for the questions families actually ask: how to start, what to set aside, which debts come first and where to find help.</p></div></div>
    <div class="guide-layout">
      <nav class="card guide-toc" aria-label="Guide contents"><h2>Contents</h2><ol>${GUIDE_SECTIONS.map(
        (s) => `<li><a href="#/guide?section=${s.id}">${esc(s.title)}</a></li>`,
      ).join('')}</ol></nav>
      <div class="guide-articles">${GUIDE_SECTIONS.map(
        (s, i) => `<article class="card guide-article" id="guide-${s.id}">
          <div class="eyebrow">${i + 1} of ${GUIDE_SECTIONS.length}</div>
          <h2>${esc(s.title)}</h2><p class="lede">${esc(s.summary)}</p>${s.body}</article>`,
      ).join('')}
      <p class="note">This guide is general information, not regulated financial advice. Figures are typical amounts to help you plan; check current rates with your provider or on GOV.UK.</p></div>
    </div>`;

  const section = params.get('section');
  const target = section && root.querySelector(`#guide-${CSS.escape(section)}`);
  if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 30);
}
