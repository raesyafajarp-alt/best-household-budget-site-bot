// DompetKeluarga — data awal Keluarga Hartono (fiktif, dibuat untuk situs ini).
// Semua angka dalam Rupiah. Bulan berjalan: November 2026.
// Pemasukan bulanan tetap Rp 12.500.000 (gaji ayah Rp 9.500.000 + gaji ibu Rp 3.000.000).
// Pengeluaran November dirinci per transaksi; Juni–Oktober diringkas per kategori per bulan
// (satu baris per kategori) supaya Laporan 6 bulan tetap memakai angka yang sama persis
// dengan yang dihitung dari transaksi.

export const FAMILY = {
  name: 'Keluarga Hartono',
  members: 'Budi & Sari Hartono, Dina (12 th), Bimo (9 th)',
  month: 'November 2026',
  monthKey: '2026-11',
  currency: 'IDR',
};

export const CATEGORIES = [
  { id: 'belanja',    name: 'Belanja Harian', color: '#0e7a5f', budget: 3500000 },
  { id: 'transport',  name: 'Transport',      color: '#1d6fb8', budget: 1200000 },
  { id: 'tagihan',    name: 'Tagihan',        color: '#7b4bb3', budget: 1800000 },
  { id: 'pendidikan', name: 'Pendidikan',     color: '#b97a0e', budget: 1500000 },
  { id: 'kesehatan',  name: 'Kesehatan',     color: '#c0392b', budget: 800000 },
  { id: 'hiburan',    name: 'Hiburan',        color: '#2e8b8b', budget: 700000 },
  { id: 'tabungan',   name: 'Tabungan',       color: '#5b4bc4', budget: 2000000 },
];

export const INCOME_LABELS = ['Gaji Ayah', 'Gaji Ibu'];

// Transaksi November 2026, dirinci satu per satu. Jumlah per kategori:
// Belanja 3.060.000 · Transport 955.000 · Tagihan 1.400.000 · Pendidikan 1.450.000
// Kesehatan 530.000 · Hiburan 560.000 · Tabungan 2.000.000 = pengeluaran 9.955.000.
// Pemasukan 12.500.000 − 9.955.000 = sisa 2.545.000.
export const NOVEMBER_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', type: 'income', category: null, note: 'Gaji Ayah — Budi Hartono', amount: 9500000 },
  { id: 't02', date: '2026-11-02', type: 'expense', category: 'transport', note: 'Bensin motor', amount: 200000 },
  { id: 't03', date: '2026-11-03', type: 'expense', category: 'belanja', note: 'Pasar tradisional', amount: 450000 },
  { id: 't04', date: '2026-11-04', type: 'expense', category: 'pendidikan', note: 'SPP sekolah Dina', amount: 900000 },
  { id: 't05', date: '2026-11-05', type: 'income', category: null, note: 'Gaji Ibu — Sari Hartono', amount: 3000000 },
  { id: 't06', date: '2026-11-06', type: 'expense', category: 'belanja', note: 'Supermarket', amount: 380000 },
  { id: 't07', date: '2026-11-07', type: 'expense', category: 'kesehatan', note: 'Vitamin & obat', amount: 180000 },
  { id: 't08', date: '2026-11-08', type: 'expense', category: 'tagihan', note: 'Listrik PLN', amount: 420000 },
  { id: 't09', date: '2026-11-08', type: 'expense', category: 'hiburan', note: 'Nonton bioskop keluarga', amount: 240000 },
  { id: 't10', date: '2026-11-09', type: 'expense', category: 'transport', note: 'Bensin motor', amount: 180000 },
  { id: 't11', date: '2026-11-10', type: 'expense', category: 'belanja', note: 'Belanja mingguan', amount: 520000 },
  { id: 't12', date: '2026-11-10', type: 'expense', category: 'tagihan', note: 'Air PDAM', amount: 180000 },
  { id: 't13', date: '2026-11-11', type: 'expense', category: 'pendidikan', note: 'Buku & alat tulis', amount: 250000 },
  { id: 't14', date: '2026-11-12', type: 'expense', category: 'tagihan', note: 'Internet rumah', amount: 350000 },
  { id: 't15', date: '2026-11-13', type: 'expense', category: 'transport', note: 'Tol & parkir', amount: 85000 },
  { id: 't16', date: '2026-11-14', type: 'expense', category: 'belanja', note: 'Pasar & warung', amount: 410000 },
  { id: 't17', date: '2026-11-15', type: 'expense', category: 'tagihan', note: 'Iuran RT & keamanan', amount: 100000 },
  { id: 't18', date: '2026-11-16', type: 'expense', category: 'transport', note: 'Bensin motor', amount: 220000 },
  { id: 't19', date: '2026-11-17', type: 'expense', category: 'pendidikan', note: 'Les matematika Bimo', amount: 300000 },
  { id: 't20', date: '2026-11-17', type: 'expense', category: 'tagihan', note: 'BPJS Kesehatan', amount: 350000 },
  { id: 't21', date: '2026-11-18', type: 'expense', category: 'belanja', note: 'Supermarket', amount: 465000 },
  { id: 't22', date: '2026-11-19', type: 'expense', category: 'transport', note: 'Ojek online', amount: 120000 },
  { id: 't23', date: '2026-11-20', type: 'expense', category: 'kesehatan', note: 'Periksa gigi Dina', amount: 350000 },
  { id: 't24', date: '2026-11-20', type: 'expense', category: 'tabungan', note: 'Pindah ke tabungan', amount: 2000000 },
  { id: 't25', date: '2026-11-21', type: 'expense', category: 'belanja', note: 'Belanja mingguan', amount: 390000 },
  { id: 't26', date: '2026-11-22', type: 'expense', category: 'hiburan', note: 'Makan di luar', amount: 320000 },
  { id: 't27', date: '2026-11-23', type: 'expense', category: 'transport', note: 'Bensin motor', amount: 150000 },
  { id: 't28', date: '2026-11-25', type: 'expense', category: 'belanja', note: 'Pasar tradisional', amount: 445000 },
];

// Ringkasan bulan Juni–Oktober 2026 (per kategori). Total pengeluaran:
// Jun 10.150.000 · Jul 10.780.000 · Agu 9.920.000 · Sep 10.860.000 · Okt 10.300.000.
// Pemasukan tiap bulan tetap 12.500.000, jadi sisa: 2.350.000 / 1.720.000 / 2.580.000 / 1.640.000 / 2.200.000.
export const PAST_MONTHS = [
  { month: '2026-06', label: 'Jun 2026', belanja: 3120000, transport: 980000, tagihan: 1620000, pendidikan: 1400000, kesehatan: 420000, hiburan: 610000, tabungan: 2000000 },
  { month: '2026-07', label: 'Jul 2026', belanja: 3280000, transport: 1050000, tagihan: 1580000, pendidikan: 1500000, kesehatan: 650000, hiburan: 720000, tabungan: 2000000 },
  { month: '2026-08', label: 'Agu 2026', belanja: 3050000, transport: 890000, tagihan: 1710000, pendidikan: 1350000, kesehatan: 380000, hiburan: 540000, tabungan: 2000000 },
  { month: '2026-09', label: 'Sep 2026', belanja: 3310000, transport: 1120000, tagihan: 1660000, pendidikan: 1500000, kesehatan: 580000, hiburan: 690000, tabungan: 2000000 },
  { month: '2026-10', label: 'Okt 2026', belanja: 3180000, transport: 1010000, tagihan: 1590000, pendidikan: 1420000, kesehatan: 470000, hiburan: 630000, tabungan: 2000000 },
];

export const GOALS_SEED = [
  { id: 'g1', name: 'Dana Darurat', target: 20000000, saved: 12400000, note: 'Target 6× pengeluaran pokok; terisi dari sisa bulanan.' },
  { id: 'g2', name: 'Liburan Keluarga ke Yogyakarta', target: 8000000, saved: 3250000, note: 'Berangkat Juni 2027 — kereta, hotel, dan makan 4 hari.' },
  { id: 'g3', name: 'Renovasi Dapur', target: 15000000, saved: 5600000, note: 'Ganti meja dapur, wastafel, dan cat ulang.' },
];

// Ubah ringkasan bulan lalu menjadi transaksi (satu per kategori) agar semua
// halaman menghitung dari sumber yang sama.
export function pastMonthTransactions() {
  const out = [];
  for (const m of PAST_MONTHS) {
    out.push(
      { id: `p-${m.month}-in1`, date: `${m.month}-01`, type: 'income', category: null, note: 'Gaji Ayah — Budi Hartono', amount: 9500000 },
      { id: `p-${m.month}-in2`, date: `${m.month}-05`, type: 'income', category: null, note: 'Gaji Ibu — Sari Hartono', amount: 3000000 },
    );
    for (const c of CATEGORIES) {
      out.push({
        id: `p-${m.month}-${c.id}`,
        date: `${m.month}-15`,
        type: 'expense',
        category: c.id,
        note: `${c.name} — ${m.label}`,
        amount: m[c.id],
      });
    }
  }
  return out;
}

export function seedTransactions() {
  return [...pastMonthTransactions(), ...NOVEMBER_TRANSACTIONS];
}

export function formatRupiah(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}

export function monthLabel(key) {
  const found = PAST_MONTHS.find((m) => m.month === key);
  if (found) return found.label;
  if (key === FAMILY.monthKey) return 'Nov 2026';
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('id-ID', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
