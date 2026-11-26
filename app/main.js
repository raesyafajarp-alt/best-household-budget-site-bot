// DompetKeluarga — router hash dan wiring semua kontrol.
// Rute: #/ (Ringkasan) · #/transaksi · #/anggaran · #/tujuan · #/laporan.
// window.__shotReady false saat merender, true sesudahnya, supaya skrip
// screenshot tahu kapan halaman siap difoto.
import { loadState, saveState, addTransaction, updateTransaction, deleteTransaction, setBudget, addToGoal, resetState } from './store.js';
import { dashboardView, transactionsView, budgetView, goalsView, reportView, notFoundView } from './views.js';
import { formatRupiah } from './data.js';

const app = document.getElementById('app');
let state = loadState();

// UI sementara halaman Transaksi (tidak disimpan): filter, cari, baris yang diedit.
const ui = { filterCat: 'all', query: '', editingId: null, flash: '' };

function route() {
  const hash = location.hash || '#/';
  if (hash.startsWith('#/transaksi')) return 'transaksi';
  if (hash.startsWith('#/anggaran')) return 'anggaran';
  if (hash.startsWith('#/tujuan')) return 'tujuan';
  if (hash.startsWith('#/laporan')) return 'laporan';
  if (hash === '#/' || hash === '' || hash === '#') return 'dashboard';
  return 'missing';
}

function render() {
  window.__shotReady = false;
  const r = route();
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === r || (r === 'dashboard' && a.dataset.nav === 'dashboard'));
  });
  let html = '';
  if (r === 'dashboard') html = dashboardView(state);
  else if (r === 'transaksi') html = transactionsView(state, ui);
  else if (r === 'anggaran') html = budgetView(state);
  else if (r === 'tujuan') html = goalsView(state);
  else if (r === 'laporan') html = reportView(state);
  else html = notFoundView();
  app.innerHTML = html;
  if (ui.flash) {
    const msg = document.getElementById('add-msg');
    if (msg) msg.textContent = ui.flash;
    ui.flash = '';
  }
  document.title = document.querySelector('h1')?.textContent
    ? `${document.querySelector('h1').textContent} | DompetKeluarga`
    : 'DompetKeluarga';
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Saring tabel transaksi tanpa me-render ulang seluruh halaman,
// supaya kolom pencarian tidak kehilangan fokus saat mengetik.
function applyTxFilter() {
  const q = ui.query.trim().toLowerCase();
  const rows = app.querySelectorAll('tbody tr');
  let shown = 0;
  rows.forEach((row) => {
    const del = row.querySelector('[data-action="delete"]');
    if (!del) return; // baris "tidak ada transaksi"
    const id = del.dataset.id;
    const t = state.transactions.find((x) => x.id === id);
    if (!t) return;
    let ok = true;
    if (ui.filterCat !== 'all') {
      ok = ui.filterCat === 'income' ? t.type === 'income' : t.category === ui.filterCat;
    }
    if (ok && q) ok = t.note.toLowerCase().includes(q) || t.date.includes(q);
    row.style.display = ok ? '' : 'none';
    if (ok) shown += 1;
  });
  const count = document.getElementById('tx-count');
  if (count) count.textContent = `Menampilkan ${shown} dari ${state.transactions.length} transaksi.`;
}

app.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  const amount = Number(data.get('amount'));
  if (!amount || amount <= 0) return;
  if (form.id === 'add-form') {
    addTransaction(state, {
      date: String(data.get('date')),
      type: String(data.get('type')),
      category: String(data.get('category')),
      note: String(data.get('note')),
      amount,
    });
    ui.flash = `Tersimpan: ${formatRupiah(amount)} — ${data.get('note')}.`;
    render();
  } else if (form.id === 'edit-form') {
    updateTransaction(state, form.dataset.id, {
      date: String(data.get('date')),
      type: String(data.get('type')),
      category: String(data.get('category')),
      note: String(data.get('note')),
      amount,
    });
    ui.editingId = null;
    ui.flash = 'Perubahan disimpan.';
    render();
  }
});

app.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'delete') {
    const t = state.transactions.find((x) => x.id === btn.dataset.id);
    if (t && confirm(`Hapus transaksi "${t.note}" (${formatRupiah(t.amount)})?`)) {
      deleteTransaction(state, btn.dataset.id);
      if (ui.editingId === btn.dataset.id) ui.editingId = null;
      render();
    }
  } else if (action === 'edit') {
    ui.editingId = btn.dataset.id;
    render();
    document.getElementById('edit-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    ui.editingId = null;
    render();
  } else if (action === 'reset-filter') {
    ui.filterCat = 'all';
    ui.query = '';
    render();
  } else if (action === 'save-budget') {
    const input = app.querySelector(`[data-budget-input="${btn.dataset.cat}"]`);
    const limit = Number(input?.value);
    if (input && limit >= 0) {
      setBudget(state, btn.dataset.cat, limit);
      render();
    }
  } else if (action === 'add-goal') {
    const input = app.querySelector(`[data-goal-input="${btn.dataset.id}"]`);
    const msg = app.querySelector(`[data-goal-msg="${btn.dataset.id}"]`);
    const amount = Number(input?.value);
    if (input && amount > 0) {
      const goal = addToGoal(state, btn.dataset.id, amount);
      if (goal) {
        render();
        const after = app.querySelector(`[data-goal-msg="${btn.dataset.id}"]`);
        if (after) after.textContent = `Ditambahkan ${formatRupiah(amount)} — terkumpul ${formatRupiah(goal.saved)}.`;
      }
    } else if (msg) {
      msg.textContent = 'Isi jumlah setoran dulu (minimal Rp 1.000).';
    }
  }
});

app.addEventListener('input', (e) => {
  if (e.target.id === 'search-q') {
    ui.query = e.target.value;
    applyTxFilter();
  }
});

app.addEventListener('change', (e) => {
  if (e.target.id === 'filter-cat') {
    ui.filterCat = e.target.value;
    applyTxFilter();
  }
  if (e.target.id === 'f-type' || e.target.id === 'e-type') {
    const cat = document.getElementById(e.target.id === 'f-type' ? 'f-cat' : 'e-cat');
    if (cat) cat.disabled = e.target.value === 'income';
  }
});

window.addEventListener('hashchange', render);

// Untuk pengujian: kembalikan data contoh awal.
window.__dompetReset = () => { state = resetState(); render(); };

render();
