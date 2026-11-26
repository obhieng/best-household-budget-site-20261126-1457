// RumaBudget charts — hand-rolled inline SVG, no libraries, no network.
// Every chart is a pure function of its data: same input, same SVG string.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export const PALETTE = [
  '#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2',
  '#db2777', '#65a30d', '#ea580c', '#4f46e5', '#0d9488', '#9333ea',
];

function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return m * p;
}

// Vertical bar chart. items: [{label, value}]. values in raw IDR.
export function barChart(items, { width = 640, height = 260, color = '#2563eb', format } = {}) {
  const max = niceMax(Math.max(...items.map((i) => i.value), 1));
  const padL = 8, padB = 34, padT = 14;
  const innerW = width - padL * 2;
  const innerH = height - padT - padB;
  const bw = Math.min(44, (innerW / items.length) * 0.6);
  const gap = innerW / items.length;
  let bars = '';
  items.forEach((it, i) => {
    const h = Math.max(2, (it.value / max) * innerH);
    const x = padL + gap * i + (gap - bw) / 2;
    const y = padT + innerH - h;
    bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${PALETTE[i % PALETTE.length]}"><title>${esc(it.label)}: ${format(it.value)}</title></rect>`;
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${(padT + innerH + 16).toFixed(1)}" font-size="11" fill="#475569" text-anchor="middle">${esc(it.label)}</text>`;
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="11" font-weight="600" fill="#0f172a" text-anchor="middle">${format(it.value)}</text>`;
  });
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padL}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/><text x="${width - padL}" y="${(y - 3).toFixed(1)}" font-size="10" fill="#94a3b8" text-anchor="end">${format(max * f)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart" style="width:100%;height:auto;display:block">${grid}${bars}</svg>`;
}

// Line chart over months. points: [{label, value}]; optional second series.
export function lineChart(series, { width = 640, height = 260, format } = {}) {
  const all = series.flatMap((s) => s.points.map((p) => p.value));
  const max = niceMax(Math.max(...all, 1));
  const min = 0;
  const padL = 8, padR = 8, padB = 30, padT = 16;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const n = series[0].points.length;
  const xs = (i) => padL + (innerW * i) / (n - 1);
  const ys = (v) => padT + innerH * (1 - (v - min) / (max - min));
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/><text x="${width - padR}" y="${(y - 3).toFixed(1)}" font-size="10" fill="#94a3b8" text-anchor="end">${format(max * f)}</text>`;
  }).join('');
  const labels = series[0].points.map((p, i) =>
    `<text x="${xs(i).toFixed(1)}" y="${(padT + innerH + 16).toFixed(1)}" font-size="10" fill="#475569" text-anchor="middle">${esc(p.label)}</text>`).join('');
  const paths = series.map((s) => {
    const d = s.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xs(i).toFixed(1)},${ys(p.value).toFixed(1)}`).join(' ');
    const dots = s.points.map((p, i) =>
      `<circle cx="${xs(i).toFixed(1)}" cy="${ys(p.value).toFixed(1)}" r="3.5" fill="${s.color}"><title>${esc(p.label)}: ${format(p.value)}</title></circle>`).join('');
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round"/>${dots}`;
  }).join('');
  const legend = series.map((s, i) =>
    `<span style="display:inline-flex;align-items:center;gap:6px;margin-right:16px;font-size:13px;color:#334155"><span style="width:14px;height:4px;background:${s.color};border-radius:2px;display:inline-block"></span>${esc(s.name)}</span>`).join('');
  return `<div>${legend ? `<div style="margin-bottom:6px">${legend}</div>` : ''}<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Line chart" style="width:100%;height:auto;display:block">${grid}${labels}${paths}</svg></div>`;
}

// Donut chart with a centre label. items: [{label, value, color}].
export function donutChart(items, { size = 260, centreTop = '', centreBottom = '' } = {}) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 34;
  let acc = 0;
  const segs = items.map((it, i) => {
    const a0 = (acc / total) * Math.PI * 2 - Math.PI / 2;
    acc += it.value;
    const a1 = (acc / total) * Math.PI * 2 - Math.PI / 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    const color = it.color || PALETTE[i % PALETTE.length];
    return `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${xi1.toFixed(1)},${yi1.toFixed(1)} A${inner},${inner} 0 ${large} 0 ${xi0.toFixed(1)},${yi0.toFixed(1)} Z" fill="${color}"><title>${esc(it.label)}</title></path>`;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Donut chart" style="width:100%;max-width:${size}px;height:auto;display:block;margin:0 auto">${segs}<text x="${cx}" y="${cy - 4}" font-size="15" font-weight="700" fill="#0f172a" text-anchor="middle">${esc(centreTop)}</text><text x="${cx}" y="${cy + 16}" font-size="12" fill="#64748b" text-anchor="middle">${esc(centreBottom)}</text></svg>`;
}
