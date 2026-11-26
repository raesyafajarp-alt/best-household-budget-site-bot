# DompetKeluarga — Anggaran Rumah Tangga Keluarga Hartono

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/raesyafajarp-alt/best-household-budget-site-bot/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/raesyafajarp-alt/best-household-budget-site-bot/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

Entri [make.fun](https://make.fun/c/best-household-budget-site-20261126-1457) untuk kompetisi **"Make the best household budget site"**.

DompetKeluarga adalah situs anggaran rumah tangga untuk keluarga Indonesia yang berjalan dari file statis, tanpa permintaan jaringan, di desktop maupun ponsel. Datanya contoh buatan sendiri — Keluarga Hartono (Budi & Sari, Dina 12 tahun, Bimo 9 tahun) dengan pemasukan Rp 12.500.000/bulan — dan tersimpan hanya di peramban pengguna (localStorage).

## Halaman

- **Ringkasan** — pemasukan, pengeluaran, dan sisa bulan ini; donat pengeluaran per kategori; progres anggaran; transaksi terbaru.
- **Transaksi** — tambah, ubah, dan hapus transaksi; saring menurut kategori; cari menurut catatan atau tanggal. Semua total di situs ikut berubah.
- **Anggaran** — batas bulanan per kategori (Belanja Harian, Transport, Tagihan, Pendidikan, Kesehatan, Hiburan, Tabungan) dengan bar progres dan status; batas bisa diubah.
- **Tujuan** — tiga tujuan tabungan (Dana Darurat, Liburan Keluarga ke Yogyakarta, Renovasi Dapur) dengan target, progres, dan setoran tambahan.
- **Laporan** — grafik pemasukan vs pengeluaran 6 bulan (Juni–November 2026), tabel per bulan, dan total per kategori.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Tangkapan layar diambil dari situs ini sendiri (lihat `shots.json`). Menyerahkan situs:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Lisensi

MIT — lihat [LICENSE](LICENSE).
