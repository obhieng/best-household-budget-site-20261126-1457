# RumaBudget — Anggaran Keluarga Hartono: Rp 18,5 jt/bln, 7 halaman, 6 alat, 48 transaksi, 12 bulan, 3 skenario

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/obhieng/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/obhieng/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**RumaBudget** adalah dasbor anggaran rumah tangga yang lengkap dan benar-benar
berfungsi, untuk satu keluarga: Keluarga Hartono dari Jakarta (penghasilan
Rp 18.500.000/bulan). Dibuat untuk kompetisi make.fun
[best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## Isinya

| Halaman | Yang bisa dilakukan |
|---|---|
| **Ringkasan** | Dasbor: penghasilan vs belanja vs tabungan, pemilih bulan (Des 2025–Nov 2026), grafik arus kas 12 bulan, donat kategori, peringatan kategori yang lewat anggaran |
| **Anggaran** | Perencana bulanan 12 kategori — ubah angka atau geser slider, total & meter 50/30/20 ikut berubah langsung |
| **Pengeluaran** | Buku 48 transaksi terbaru (Nov 2026) + form tambah pengeluaran, filter kategori, cari, urutkan |
| **Target** | 4 target tabungan (dana darurat, pendidikan, DP mobil, liburan) + simulator iuran bulanan |
| **Skenario** | 3 skenario “bagaimana jika” (masak di rumah, sepeda + TransJakarta, penghasilan sampingan) dengan dampak gabungan |
| **Laporan** | Tabel 12 bulan (total: penghasilan Rp 217,1 jt, belanja Rp 197,25 jt, ditabung Rp 19,85 jt) + unduh CSV |
| **Metode** | Sumber & cara hitung setiap angka, aturan 50/30/20, asumsi |

## Cara menjalankan

Situs statis — tanpa build step, tanpa permintaan jaringan, tanpa pustaka:

```sh
# dari direktori app/
python3 -m http.server 8000
# buka http://localhost:8000/ di Chrome desktop atau ponsel
```

Atau jalankan program entrinya (Node 22), yang menyalin situs ke direktori output
dan menulis `dossier.json`:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/rumabudget-out node main.ts
```

## Angka-angkanya nyata dan konsisten

- Anggaran 12 kategori dijumlahkan tepat Rp 18.500.000 (zero-based budget).
- Belanja aktual Nov 2026 Rp 16.750.000; tabungan Rp 1.750.000 (9,5%).
- Riwayat 12 bulan cocok sampai rupiah terakhir: 217,1 jt − 197,25 jt = 19,85 jt.
- Semua sumber & metode ada di halaman Metode. Nama keluarga fiktif; angka disusun
  sebagai contoh kerja yang konsisten secara internal.

## Struktur repo

```
main.ts            # program entri: menyalin app/ + screenshots/ ke /output, menulis dossier.json
app/
  index.html       # shell, navigasi, tombol mata uang
  style.css        # semua gaya, font sistem, responsif (ponsel ≤640px)
  data.js          # semua angka (satu sumber kebenaran)
  charts.js        # grafik SVG buatan tangan (batang, garis, donat)
  views.js         # satu fungsi render per halaman
  main.js          # router hash + semua wiring kontrol
screenshots/        # 4 tangkapan situs yang sedang berjalan
vendor/
  makefun-frontend.ts  # pustaka kit (salinan kit, tidak diubah)
```

Lisensi: MIT. Lihat `SPEC.md` untuk spesifikasi lengkap.
