// views.js — HTML tiap halaman. Semua angka dihitung dari store.js,
// jadi Ringkasan, Transaksi, Anggaran, dan Laporan tidak pernah berbeda.
import { CATEGORIES, FAMILY, formatDate, formatRupiah, monthLabel } from './data.js';
import { barsChart, donutChart, shortMoney } from './charts.js';
import { categoryById, currentSummary, escapeHtml, monthSummary, sixMonthSeries } from './store.js';

function pct(n, d) {
  return d > 0 ? Math.round((n / d) * 100) : 0;
}

function barClass(p) {
  return p >= 100 ? 'bar over' : p >= 85 ? 'bar warn' : 'bar';
}

function budgetBar(spent, limit) {
  const p = pct(spent, limit);
  return `<div class="${barClass(p)}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="${p}% dari anggaran"><i style="width:${Math.min(100, p)}%"></i></div>`;
}

function catTag(tx) {
  if (tx.type === 'income') return '<span class="tag t-pemasukan">Pemasukan</span>';
  const c = categoryById(tx.category);
  return `<span class="tag t-${escapeHtml(tx.category || '')}">${escapeHtml(c ? c.name : 'Lainnya')}</span>`;
}

function txRows(txs) {
  if (!txs.length) return '<tr><td colspan="5" class="empty">Tidak ada transaksi yang cocok.</td></tr>';
  return txs.map((t) => `<tr>
    <td>${formatDate(t.date)}</td>
    <td>${escapeHtml(t.note)}</td>
    <td>${catTag(t)}</td>
    <td class="num ${t.type === 'income' ? 'pos' : 'neg'}">${t.type === 'income' ? '+' : '−'} ${formatRupiah(t.amount)}</td>
    <td class="num"><button class="icon-btn" data-action="edit" data-id="${t.id}">Ubah</button>
      <button class="icon-btn del" data-action="delete" data-id="${t.id}">Hapus</button></td>
  </tr>`).join('');
}

export function dashboardView(state) {
  const s = currentSummary(state);
  const totalBudget = CATEGORIES.reduce((a, c) => a + state.budgets[c.id], 0);
  const usedPct = pct(s.expense, s.income);
  const segments = CATEGORIES.map((c) => ({ ...c, value: s.byCategory[c.id] })).filter((x) => x.value > 0);
  const recent = [...state.transactions]
    .filter((t) => t.date.startsWith(FAMILY.monthKey))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  const topCat = [...CATEGORIES].sort((a, b) => s.byCategory[b.id] - s.byCategory[a.id])[0];
  const topPct = pct(s.byCategory[topCat.id], state.budgets[topCat.id]);
  const savedTotal = state.goals.reduce((a, g) => a + g.saved, 0);
  const targetTotal = state.goals.reduce((a, g) => a + g.target, 0);

  return `
  <h1>Ringkasan ${escapeHtml(FAMILY.month)}</h1>
  <p class="lede">${escapeHtml(FAMILY.name)} — ${escapeHtml(FAMILY.members)}. Semua angka di bawah dihitung dari transaksi bulan ini.</p>
  <div class="grid-3">
    <section class="card stat income"><div class="label">Pemasukan</div><div class="value">${formatRupiah(s.income)}</div>
      <div class="sub">Gaji ayah Rp 9.500.000 + gaji ibu Rp 3.000.000</div></section>
    <section class="card stat expense"><div class="label">Pengeluaran</div><div class="value">${formatRupiah(s.expense)}</div>
      <div class="sub">${s.count} transaksi bulan ini · ${usedPct}% dari pemasukan</div></section>
    <section class="card stat balance"><div class="label">Sisa</div><div class="value">${formatRupiah(s.remaining)}</div>
      <div class="sub">${pct(s.remaining, s.income)}% pemasukan belum terpakai</div></section>
  </div>
  <div class="callout">Kategori terbesar bulan ini: <b>${escapeHtml(topCat.name)}</b> ${formatRupiah(s.byCategory[topCat.id])} — ${topPct}% dari batasnya.
    Tabungan terkumpul <b>${formatRupiah(savedTotal)}</b> dari target ${formatRupiah(targetTotal)} (${pct(savedTotal, targetTotal)}%).
    <a href="#/anggaran">Lihat anggaran →</a></div>
  <div class="grid-2">
    <section class="card">
      <h2>Pengeluaran per kategori</h2>
      <div class="donut-wrap">
        ${donutChart(segments)}
        <ul class="donut-legend">${segments.map((x) => `<li><span><span class="dot" style="background:${x.color}"></span>${escapeHtml(x.name)}</span><b>${formatRupiah(x.value)}</b></li>`).join('')}</ul>
      </div>
    </section>
    <section class="card">
      <h2>Anggaran bulan ini</h2>
      ${CATEGORIES.slice(0, 4).map((c) => {
        const spent = s.byCategory[c.id];
        const p = pct(spent, state.budgets[c.id]);
        return `<div class="budget-row"><div class="cat">${escapeHtml(c.name)}<small>${formatRupiah(spent)} dari ${formatRupiah(state.budgets[c.id])}</small></div>
          ${budgetBar(spent, state.budgets[c.id])}
          <div class="nums"><b>${p}%</b> <span class="pct">terpakai</span></div></div>`;
      }).join('')}
      <p class="small muted">Total anggaran ${formatRupiah(totalBudget)} dari pemasukan ${formatRupiah(s.income)} — buffer ${formatRupiah(s.income - totalBudget)}. <a href="#/anggaran">Atur semua anggaran →</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Transaksi terbaru</h2>
    <div class="table-scroll"><table><thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th class="num">Jumlah</th><th class="num">Aksi</th></tr></thead>
    <tbody>${txRows(recent)}</tbody></table></div>
    <p class="small"><a href="#/transaksi">Lihat semua transaksi →</a></p>
  </section>`;
}

export function transactionsView(state, ui) {
  const all = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const filtered = all.filter((t) => {
    if (ui.filterCat && ui.filterCat !== 'all') {
      if (ui.filterCat === 'income') { if (t.type !== 'income') return false; }
      else if (t.category !== ui.filterCat) return false;
    }
    if (ui.query) {
      const q = ui.query.toLowerCase();
      if (!t.note.toLowerCase().includes(q) && !t.date.includes(q)) return false;
    }
    return true;
  });
  const editing = ui.editingId ? state.transactions.find((t) => t.id === ui.editingId) : null;

  return `
  <h1>Transaksi</h1>
  <p class="lede">${state.transactions.length} transaksi tercatat (Juni–November 2026). Tambah, ubah, atau hapus — ringkasan dan laporan ikut berubah.</p>
  <section class="card">
    <h2>Tambah transaksi</h2>
    <form id="add-form" class="inline-form">
      <div class="field"><label for="f-date">Tanggal</label><input id="f-date" name="date" type="date" value="2026-11-26" required></div>
      <div class="field"><label for="f-type">Jenis</label><select id="f-type" name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div>
      <div class="field"><label for="f-cat">Kategori</label><select id="f-cat" name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="f-amount">Jumlah (Rp)</label><input id="f-amount" name="amount" type="number" min="1000" step="500" placeholder="cth. 250000" required></div>
      <div class="field full"><label for="f-note">Catatan</label><input id="f-note" name="note" type="text" maxlength="80" placeholder="cth. Belanja mingguan" required></div>
      <div class="field full btn-row"><button class="btn" type="submit">Simpan transaksi</button><span class="small muted" id="add-msg"></span></div>
    </form>
  </section>
  ${editing ? `<section class="card" id="edit-panel">
    <h2>Ubah transaksi</h2>
    <form id="edit-form" class="inline-form" data-id="${editing.id}">
      <div class="field"><label for="e-date">Tanggal</label><input id="e-date" name="date" type="date" value="${editing.date}" required></div>
      <div class="field"><label for="e-type">Jenis</label><select id="e-type" name="type">
        <option value="expense" ${editing.type === 'expense' ? 'selected' : ''}>Pengeluaran</option>
        <option value="income" ${editing.type === 'income' ? 'selected' : ''}>Pemasukan</option></select></div>
      <div class="field"><label for="e-cat">Kategori</label><select id="e-cat" name="category">${CATEGORIES.map((c) => `<option value="${c.id}" ${editing.category === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="e-amount">Jumlah (Rp)</label><input id="e-amount" name="amount" type="number" min="1000" step="500" value="${editing.amount}" required></div>
      <div class="field full"><label for="e-note">Catatan</label><input id="e-note" name="note" type="text" maxlength="80" value="${escapeHtml(editing.note)}" required></div>
      <div class="field full btn-row"><button class="btn" type="submit">Simpan perubahan</button>
        <button class="btn ghost" type="button" data-action="cancel-edit">Batal</button></div>
    </form>
  </section>` : ''}
  <section class="card">
    <h2>Daftar transaksi</h2>
    <div class="toolbar">
      <div class="field"><label for="filter-cat">Kategori</label><select id="filter-cat">
        <option value="all" ${ui.filterCat === 'all' ? 'selected' : ''}>Semua</option>
        <option value="income" ${ui.filterCat === 'income' ? 'selected' : ''}>Pemasukan</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}" ${ui.filterCat === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
      </select></div>
      <div class="field"><label for="search-q">Cari catatan / tanggal</label><input id="search-q" type="search" placeholder="cth. pasar, 2026-11-10" value="${escapeHtml(ui.query)}"></div>
      <button class="btn ghost" data-action="reset-filter" type="button">Reset filter</button>
    </div>
    <p class="small muted" id="tx-count">Menampilkan ${filtered.length} dari ${state.transactions.length} transaksi.</p>
    <div class="table-scroll"><table><thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th class="num">Jumlah</th><th class="num">Aksi</th></tr></thead>
    <tbody>${txRows(filtered)}</tbody></table></div>
  </section>`;
}

export function budgetView(state) {
  const s = currentSummary(state);
  const totalBudget = CATEGORIES.reduce((a, c) => a + state.budgets[c.id], 0);
  return `
  <h1>Anggaran per Kategori</h1>
  <p class="lede">Batas bulanan ${escapeHtml(FAMILY.month)}. Total anggaran ${formatRupiah(totalBudget)} dari pemasukan ${formatRupiah(s.income)} — buffer ${formatRupiah(s.income - totalBudget)} untuk hal tak terduga. Ubah batasnya, bar ikut berubah.</p>
  <section class="card">
    <div class="kpi-line"><span>Total anggaran: <b>${formatRupiah(totalBudget)}</b></span>
      <span>Terpakai: <b>${formatRupiah(s.expense)}</b></span>
      <span>Sisa anggaran: <b class="${totalBudget - s.expense >= 0 ? 'pos' : 'neg'}">${formatRupiah(totalBudget - s.expense)}</b></span></div>
  </section>
  <section class="card">
    ${CATEGORIES.map((c) => {
      const spent = s.byCategory[c.id];
      const limit = state.budgets[c.id];
      const p = pct(spent, limit);
      const status = p >= 100 ? 'Melewati batas' : p >= 85 ? 'Hampir habis' : p >= 50 ? 'Setengah jalan' : 'Masih longgar';
      return `<div class="budget-row"><div class="cat">${escapeHtml(c.name)}<small>${formatRupiah(spent)} dari ${formatRupiah(limit)} · ${status}</small></div>
        ${budgetBar(spent, limit)}
        <div class="nums"><b>${p}%</b><br><span class="pct">Sisa ${formatRupiah(Math.max(0, limit - spent))}</span></div>
        <div class="goal-actions"><label for="b-${c.id}" class="small">Batas baru (Rp)</label>
          <input id="b-${c.id}" type="number" min="0" step="50000" value="${limit}" data-budget-input="${c.id}">
          <button class="btn small" data-action="save-budget" data-cat="${c.id}">Simpan batas</button></div>
      </div>`;
    }).join('')}
  </section>
  <p class="small muted">Anggaran tersimpan di peramban Anda dan langsung dipakai Ringkasan serta Laporan.</p>`;
}

export function goalsView(state) {
  const savedTotal = state.goals.reduce((a, g) => a + g.saved, 0);
  const targetTotal = state.goals.reduce((a, g) => a + g.target, 0);
  return `
  <h1>Tujuan &amp; Tabungan</h1>
  <p class="lede">Tiga tujuan keluarga. Total terkumpul <b>${formatRupiah(savedTotal)}</b> dari ${formatRupiah(targetTotal)} (${pct(savedTotal, targetTotal)}%). Tambah setoran — progresnya langsung naik.</p>
  <section class="card">
    ${state.goals.map((g) => {
      const p = pct(g.saved, g.target);
      return `<div class="goal-row">
        <div class="goal-name">${escapeHtml(g.name)}</div>
        <div class="goal-target"><b>${formatRupiah(g.saved)}</b> dari ${formatRupiah(g.target)} · ${p}%</div>
        <div class="${barClass(p)}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, p)}%"></i></div>
        <p class="small muted" style="grid-column:1/-1;margin:2px 0 0">${escapeHtml(g.note)} Kurang ${formatRupiah(g.target - g.saved)} lagi.</p>
        <div class="goal-actions"><label for="g-${g.id}" class="small">Tambah setoran (Rp)</label>
          <input id="g-${g.id}" type="number" min="1000" step="5000" placeholder="cth. 500000" data-goal-input="${g.id}">
          <button class="btn small" data-action="add-goal" data-id="${g.id}">Tambah ke tujuan</button>
          <span class="small muted" data-goal-msg="${g.id}"></span></div>
      </div>`;
    }).join('')}
  </section>
  <section class="card">
    <h2>Dari mana tabungan berasal?</h2>
    <p>Setiap bulan keluarga menyisihkan <b>${formatRupiah(state.budgets.tabungan)}</b> (kategori Tabungan) ditambah sisa anggaran yang tidak terpakai.
    Pada November, pindahan ke tabungan tercatat ${formatRupiah(currentSummary(state).byCategory.tabungan)} di <a href="#/transaksi">Transaksi</a>.</p>
  </section>`;
}

export function reportView(state) {
  const series = sixMonthSeries(state);
  const labels = series.map((s) => monthLabel(s.key));
  const chart = barsChart(
    [{ values: series.map((s) => s.income) }, { values: series.map((s) => s.expense) }],
    labels,
  );
  const avgExpense = Math.round(series.reduce((a, s) => a + s.expense, 0) / series.length);
  const avgRemaining = Math.round(series.reduce((a, s) => a + s.remaining, 0) / series.length);
  const highest = [...series].sort((a, b) => b.expense - a.expense)[0];
  const lowest = [...series].sort((a, b) => a.expense - b.expense)[0];
  const catTotals = CATEGORIES.map((c) => ({
    ...c,
    total: series.reduce((a, s) => a + s.byCategory[c.id], 0),
  })).sort((a, b) => b.total - a.total);
  const grandTotal = catTotals.reduce((a, c) => a + c.total, 0);

  return `
  <h1>Laporan 6 Bulan</h1>
  <p class="lede">Juni–November 2026. Rata-rata pengeluaran <b>${formatRupiah(avgExpense)}</b>/bulan, rata-rata sisa <b>${formatRupiah(avgRemaining)}</b>/bulan.
  Pengeluaran tertinggi ${monthLabel(highest.key)} (${formatRupiah(highest.expense)}), terendah ${monthLabel(lowest.key)} (${formatRupiah(lowest.expense)}).</p>
  <section class="card"><h2>Pemasukan vs pengeluaran</h2>${chart}</section>
  <section class="card">
    <h2>Per bulan</h2>
    <div class="table-scroll"><table><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th><th class="num hide-m">Sisa %</th></tr></thead>
    <tbody>${series.map((s) => `<tr><td>${monthLabel(s.key)}</td><td class="num">${formatRupiah(s.income)}</td>
      <td class="num">${formatRupiah(s.expense)}</td><td class="num ${s.remaining >= 0 ? 'pos' : 'neg'}">${formatRupiah(s.remaining)}</td>
      <td class="num hide-m">${pct(s.remaining, s.income)}%</td></tr>`).join('')}
    <tr><td><b>Rata-rata</b></td><td class="num"><b>${formatRupiah(Math.round(series.reduce((a, s) => a + s.income, 0) / series.length))}</b></td>
      <td class="num"><b>${formatRupiah(avgExpense)}</b></td><td class="num"><b>${formatRupiah(avgRemaining)}</b></td><td class="num hide-m"><b>${pct(avgRemaining, 12500000)}%</b></td></tr></tbody></table></div>
  </section>
  <section class="card">
    <h2>Total per kategori (6 bulan)</h2>
    <div class="table-scroll"><table><thead><tr><th>Kategori</th><th class="num">Total 6 bulan</th><th class="num hide-m">Rata-rata/bulan</th><th class="num">Porsi</th></tr></thead>
    <tbody>${catTotals.map((c) => `<tr><td><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.name)}</td>
      <td class="num">${formatRupiah(c.total)}</td><td class="num hide-m">${formatRupiah(Math.round(c.total / 6))}</td>
      <td class="num">${pct(c.total, grandTotal)}%</td></tr>`).join('')}</tbody></table></div>
    <p class="chart-note">Total pengeluaran 6 bulan: ${formatRupiah(grandTotal)}. Belanja Harian selalu jadi pos terbesar — wajar untuk keluarga empat orang.</p>
  </section>`;
}

export function notFoundView() {
  return `<h1>Halaman tidak ditemukan</h1>
  <p class="lede">Tautan yang Anda buka tidak ada di situs ini.</p>
  <p><a href="#/">Kembali ke Ringkasan →</a></p>`;
}
