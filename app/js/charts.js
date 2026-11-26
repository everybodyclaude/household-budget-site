// Chart builders that return HTML/SVG strings. Every mark carries a text label and value,
// and hovering a mark shows its exact figure.
import { esc } from './dom.js';
import { formatGBP, formatGBPWhole, formatPercent } from './money.js';

/**
 * Horizontal bars, one row per item: label, bar, value.
 * rows: [{ label, value, color, note?, max? }]
 */
export function barList(rows, { max, format = formatGBPWhole } = {}) {
  const top = max ?? Math.max(...rows.map((r) => r.value), 1);
  return `<ul class="bar-list">${rows
    .map((r) => {
      const width = top > 0 ? Math.max((r.value / top) * 100, r.value > 0 ? 1.5 : 0) : 0;
      return `<li title="${esc(r.label)}: ${esc(formatGBP(r.value))}">
        <span class="bar-label"><i class="swatch" style="background:${r.color}"></i>${esc(r.label)}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${width.toFixed(1)}%;background:${r.color}"></span></span>
        <span class="bar-value">${esc(format(r.value))}${r.note ? `<small>${esc(r.note)}</small>` : ''}</span>
      </li>`;
    })
    .join('')}</ul>`;
}

/** A ring split into coloured segments with 2px gaps, total in the middle. */
export function donut(segments, { centreLabel = 'a month', size = 200 } = {}) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  const r = 80;
  const c = 2 * Math.PI * r;
  const gap = segments.filter((s) => s.value > 0).length > 1 ? 3 : 0;
  let offset = 0;
  const arcs = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const len = (s.value / total) * c;
      const arc = `<circle r="${r}" cx="100" cy="100" fill="none" stroke="${s.color}" stroke-width="30"
        stroke-dasharray="${Math.max(len - gap, 0.5).toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}"
        transform="rotate(-90 100 100)"><title>${esc(s.label)}: ${esc(formatGBP(s.value))} (${formatPercent(s.value / total)})</title></circle>`;
      offset += len;
      return arc;
    })
    .join('');
  return `<svg class="donut" viewBox="0 0 200 200" width="${size}" height="${size}" role="img"
      aria-label="${esc(`Total ${formatGBPWhole(total)} ${centreLabel}`)}">
    ${total > 0 ? arcs : `<circle r="${r}" cx="100" cy="100" fill="none" stroke="var(--line)" stroke-width="30"/>`}
    <text x="100" y="98" text-anchor="middle" class="donut-total">${esc(formatGBPWhole(total))}</text>
    <text x="100" y="122" text-anchor="middle" class="donut-sub">${esc(centreLabel)}</text>
  </svg>`;
}

/**
 * Vertical columns with a dashed reference line (e.g. weekly budget).
 * cols: [{ label, value }], reference: number
 */
export function columns(cols, { reference, referenceLabel = 'Budget', color = 'var(--ink)' } = {}) {
  if (!cols.some((c) => c.value > 0) && !(reference > 0)) {
    return '<p class="muted chart-empty">Nothing to chart yet — log some spending and each week appears here.</p>';
  }
  const top = Math.max(...cols.map((c) => c.value), reference ?? 0, 1) * 1.12;
  const w = 320;
  const h = 170;
  const base = 140;
  const slot = w / cols.length;
  const barW = Math.min(slot * 0.56, 44);
  const y = (v) => base - (v / top) * (base - 16);
  const bars = cols
    .map((c, i) => {
      const x = i * slot + (slot - barW) / 2;
      const over = reference != null && c.value > reference;
      const top = y(c.value);
      const height = Math.max(base - top, c.value > 0 ? 2 : 0);
      return `<g><title>${esc(c.label)}: ${esc(formatGBP(c.value))}</title>
        <path d="${roundedTopBar(x, base - height, barW, height)}" fill="${over ? 'var(--over)' : color}"/>
        <text x="${(x + barW / 2).toFixed(1)}" y="${(base - height - 5).toFixed(1)}" text-anchor="middle" class="col-value">${esc(formatGBPWhole(c.value))}</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${base + 18}" text-anchor="middle" class="col-label">${esc(c.label)}</text></g>`;
    })
    .join('');
  const ref =
    reference != null
      ? `<line x1="0" x2="${w}" y1="${y(reference).toFixed(1)}" y2="${y(reference).toFixed(1)}" class="ref-line"/>
         <text x="${w}" y="${(y(reference) - 4).toFixed(1)}" text-anchor="end" class="ref-label">${esc(referenceLabel)} ${esc(formatGBPWhole(reference))}</text>`
      : '';
  return `<svg class="columns" viewBox="0 0 ${w} ${h}" role="img" aria-label="Column chart">
    <line x1="0" x2="${w}" y1="${base}" y2="${base}" class="axis"/>${ref}${bars}</svg>`;
}

function roundedTopBar(x, y, w, h) {
  const r = Math.min(4, h, w / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/** A progress bar with an accessible label. `share` is 0–1 (values above 1 show as over). */
export function meter(share, { color = 'var(--ink)', label = '' } = {}) {
  const pct = Math.min(Math.max(share, 0), 1) * 100;
  const over = share > 1;
  return `<span class="meter${over ? ' is-over' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100"
    aria-valuenow="${Math.round(share * 100)}" aria-label="${esc(label)}"><span style="width:${pct.toFixed(1)}%;background:${over ? 'var(--over)' : color}"></span></span>`;
}
