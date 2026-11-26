// charts.js — grafik SVG murni (tanpa pustaka, tanpa jaringan):
// donat pembagian pengeluaran per kategori dan batang pemasukan vs pengeluaran.

export function donutChart(segments, size = 190) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = 70;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  if (total <= 0) {
    return `<svg class="chart" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Belum ada pengeluaran">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8efeb" stroke-width="26"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#5d6b64">Rp 0</text></svg>`;
  }
  let offset = 0;
  const rings = segments.map((s) => {
    const frac = s.value / total;
    const len = Math.max(0, frac * circ - 2);
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="26"
      stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}"/>`;
    offset += frac * circ;
    return el;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img"
      aria-label="Donat pengeluaran per kategori">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eef3f0" stroke-width="26"/>${rings}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#5d6b64">Total keluar</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="14" font-weight="700" fill="#1c2420">${shortMoney(total)}</text>
  </svg>`;
}

export function shortMoney(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return 'Rp ' + Math.round(n);
}

function niceMax(v) {
  const pow = 10 ** Math.floor(Math.log10(v || 1));
  const n = v / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * pow;
}

// Batang berpasangan: pemasukan (hijau) vs pengeluaran (merah) per bulan.
export function barsChart(series, labels) {
  const W = 640;
  const H = 260;
  const padL = 46;
  const padB = 30;
  const padT = 14;
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)) * 1.05);
  const innerW = W - padL - 14;
  const innerH = H - padT - padB;
  const n = labels.length;
  const groupW = innerW / n;
  const barW = Math.min(26, groupW / 3.2);
  const y = (v) => padT + innerH * (1 - v / max);
  const grid = [0, 0.5, 1].map((f) => {
    const gy = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${gy}" x2="${W - 14}" y2="${gy}" stroke="#e3eae6" stroke-width="1"/>
      <text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5d6b64">${shortMoney(max * f)}</text>`;
  }).join('');
  const bars = labels.map((label, i) => {
    const cx = padL + groupW * i + groupW / 2;
    const [inc, exp] = series.map((s) => s.values[i]);
    return `<rect x="${(cx - barW - 3).toFixed(1)}" y="${y(inc).toFixed(1)}" width="${barW}" height="${(padT + innerH - y(inc)).toFixed(1)}" rx="3" fill="#0e7a5f">
        <title>Pemasukan ${label}: ${shortMoney(inc)}</title></rect>
      <rect x="${(cx + 3).toFixed(1)}" y="${y(exp).toFixed(1)}" width="${barW}" height="${(padT + innerH - y(exp)).toFixed(1)}" rx="3" fill="#c05a4e">
        <title>Pengeluaran ${label}: ${shortMoney(exp)}</title></rect>
      <text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#1c2420">${label}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik pemasukan dan pengeluaran 6 bulan">
    ${grid}${bars}
    <line x1="${padL}" y1="${padT + innerH}" x2="${W - 14}" y2="${padT + innerH}" stroke="#c9d6cf" stroke-width="1"/>
  </svg>
  <p class="chart-note"><span style="color:#0e7a5f">■</span> Pemasukan &nbsp; <span style="color:#c05a4e">■</span> Pengeluaran — dalam Rupiah, Juni–November 2026.</p>`;
}
