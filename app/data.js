// RumaBudget data — Keluarga Hartono, Jakarta.
// Single source of truth. All figures in Indonesian rupiah (IDR) unless
// noted. November 2026 is the baseline month; the 12-month history runs
// Dec 2025 – Nov 2026 and sums exactly (see MONTHS below).

export const HOUSEHOLD = {
  name: 'Keluarga Hartono',
  city: 'Jakarta',
  members: 'Ayah, Ibu, 2 anak (9 & 6 tahun)',
  incomeSources: [
    { label: 'Gaji Ayah (staf logistik)', amount: 12000000 },
    { label: 'Gaji Ibu (guru honorer + les privat)', amount: 6500000 },
  ],
  usdRate: 16250, // Rp per USD, labelled on screen wherever USD shows
};

export const INCOME_MONTHLY =
  HOUSEHOLD.incomeSources.reduce((s, x) => s + x.amount, 0); // 18.500.000

// 12 budget categories. `budget` sums to exactly INCOME_MONTHLY.
// `actual` is November 2026 real spending. `group` drives the 50/30/20 meter.
export const CATEGORIES = [
  { id: 'housing',   label: 'Rumah & Sewa',        group: 'needs',   budget: 4500000, actual: 4500000, note: 'Sewa rumah + iuran RT' },
  { id: 'food',      label: 'Belanja & Dapur',     group: 'needs',   budget: 3200000, actual: 3030000, note: 'Pasar, Indomaret, Alfamart' },
  { id: 'transport', label: 'Transport',           group: 'needs',   budget: 1400000, actual: 1520000, note: 'Bensin motor + TransJakarta + tol' },
  { id: 'utilities', label: 'Listrik, Air & Net',  group: 'needs',   budget: 1150000, actual: 1080000, note: 'PLN, PDAM, IndiHome, pulsa' },
  { id: 'education', label: 'Pendidikan Anak',     group: 'needs',   budget: 1800000, actual: 1800000, note: 'SPP + les + buku' },
  { id: 'health',    label: 'Kesehatan',           group: 'needs',   budget: 750000,  actual: 920000,  note: 'Dokter gigi + obat (Nov)' },
  { id: 'dining',    label: 'Jajan & Delivery',    group: 'wants',   budget: 900000,  actual: 1150000, note: 'GoFood, warteg, kopi' },
  { id: 'fun',       label: 'Hiburan & Langganan', group: 'wants',   budget: 550000,  actual: 480000,  note: 'Netflix, Spotify, mainan anak' },
  { id: 'clothing',  label: 'Pakaian & Rumah',     group: 'wants',   budget: 600000,  actual: 410000,  note: 'Baju, sepatu, perabot kecil' },
  { id: 'personal',  label: 'Pribadi & Keluarga',  group: 'wants',   budget: 700000,  actual: 660000,  note: 'Potong rambut, arisan, kondangan' },
  { id: 'debt',      label: 'Cicilan Motor',       group: 'needs',   budget: 1200000, actual: 1200000, note: 'Angsuran ke-14 dari 35' },
  { id: 'savings',   label: 'Tabungan & Darurat',  group: 'savings', budget: 1750000, actual: 1750000, note: 'Auto-debit tiap gajian' },
];

export const GROUP_LABELS = {
  needs: 'Kebutuhan (Needs)',
  wants: 'Keinginan (Wants)',
  savings: 'Tabungan (Savings)',
};

// Monthly history, Dec 2025 – Nov 2026. income − spending = saved, every row.
// Totals: income 217.100.000, spending 197.250.000, saved 19.850.000.
export const MONTHS = [
  { key: '2025-12', label: 'Des 2025', income: 17800000, spending: 16900000, saved: 900000, note: 'Libur akhir tahun' },
  { key: '2026-01', label: 'Jan 2026', income: 17800000, spending: 16400000, saved: 1400000, note: 'Awal tahun tenang' },
  { key: '2026-02', label: 'Feb 2026', income: 17800000, spending: 16100000, saved: 1700000, note: 'Hemat pasca-libur' },
  { key: '2026-03', label: 'Mar 2026', income: 17800000, spending: 16600000, saved: 1200000, note: 'Lebaran: THR keluar' },
  { key: '2026-04', label: 'Apr 2026', income: 17800000, spending: 15900000, saved: 1900000, note: 'Bulan paling hemat' },
  { key: '2026-05', label: 'Mei 2026', income: 17800000, spending: 16200000, saved: 1600000, note: 'Servis motor tahunan' },
  { key: '2026-06', label: 'Jun 2026', income: 17800000, spending: 17400000, saved: 400000, note: 'Daftar ulang sekolah' },
  { key: '2026-07', label: 'Jul 2026', income: 18500000, spending: 16300000, saved: 2200000, note: 'Kenaikan gaji Ayah' },
  { key: '2026-08', label: 'Agu 2026', income: 18500000, spending: 16000000, saved: 2500000, note: 'Bulan paling banyak nabung' },
  { key: '2026-09', label: 'Sep 2026', income: 18500000, spending: 16500000, saved: 2000000, note: 'Beli laptop anak (cicil 0%)' },
  { key: '2026-10', label: 'Okt 2026', income: 18500000, spending: 16200000, saved: 2300000, note: 'Stabil, tanpa kejutan' },
  { key: '2026-11', label: 'Nov 2026', income: 18500000, spending: 16750000, saved: 1750000, note: 'Baseline bulan ini' },
];

// 48 most recent transactions, Nov 2026 (newest first). A sample of the
// month's real spending — the ledger header says so; category monthly
// totals live on the Budget page, not in this list.
export const TRANSACTIONS = [
  { date: '26 Nov', cat: 'food',      merchant: 'Indomaret — Jl. Raya Bogor',  note: 'Belanja mingguan',        amount: 212000 },
  { date: '26 Nov', cat: 'dining',    merchant: 'GoFood — Ayam Geprek Bensu', note: 'Makan siang kantor',       amount: 54000 },
  { date: '25 Nov', cat: 'transport', merchant: 'SPBU Pertamina',             note: 'Bensin motor 8 liter',     amount: 96000 },
  { date: '25 Nov', cat: 'utilities', merchant: 'Tokopedia — Token PLN',      note: 'Token listrik 200k',       amount: 200000 },
  { date: '24 Nov', cat: 'education', merchant: 'Les Matematika Kakak',       note: 'Les privat 4x/bulan',      amount: 450000 },
  { date: '24 Nov', cat: 'food',      merchant: 'Pasar Minggu',               note: 'Sayur, ayam, buah',        amount: 178000 },
  { date: '23 Nov', cat: 'health',    merchant: 'Klinik Gigi Senyum',         note: 'Tambal gigi Ibu',          amount: 350000 },
  { date: '23 Nov', cat: 'dining',    merchant: 'Kopi Kenangan',              note: 'Es kopi 2 gelas',          amount: 36000 },
  { date: '22 Nov', cat: 'fun',       merchant: 'Netflix',                    note: 'Langganan bulanan',        amount: 54000 },
  { date: '22 Nov', cat: 'food',      merchant: 'Alfamart — Cibubur',         note: 'Susu, roti, telur',        amount: 142000 },
  { date: '21 Nov', cat: 'transport', merchant: 'TransJakarta',               note: 'Kartu e-money top-up',     amount: 100000 },
  { date: '21 Nov', cat: 'personal',  merchant: 'Salon Cantik',               note: 'Potong rambut anak',       amount: 45000 },
  { date: '20 Nov', cat: 'utilities', merchant: 'IndiHome',                   note: 'Internet + TV kabel',      amount: 385000 },
  { date: '20 Nov', cat: 'dining',    merchant: 'Warteg Bahari',              note: 'Makan malam keluarga',     amount: 87000 },
  { date: '19 Nov', cat: 'food',      merchant: 'Sayurbox',                   note: 'Paket sayur mingguan',     amount: 165000 },
  { date: '19 Nov', cat: 'clothing',  merchant: 'Uniqlo — AEON Mall',         note: 'Kaos anak 2 pcs',          amount: 198000 },
  { date: '18 Nov', cat: 'education', merchant: 'Toko Buku Gramedia',         note: 'Buku latihan + pensil',    amount: 124000 },
  { date: '18 Nov', cat: 'transport', merchant: 'Gojek',                      note: 'Antar anak les',           amount: 32000 },
  { date: '17 Nov', cat: 'health',    merchant: 'Apotek K-24',                note: 'Vitamin + obat flu',       amount: 86000 },
  { date: '17 Nov', cat: 'food',      merchant: 'Indomaret — Jl. Raya Bogor', note: 'Beras 10 kg + minyak',     amount: 168000 },
  { date: '16 Nov', cat: 'dining',    merchant: 'GoFood — Sate Taichan',      note: 'Makan malam',              amount: 112000 },
  { date: '16 Nov', cat: 'fun',       merchant: 'Spotify',                    note: 'Langganan Family',         amount: 79000 },
  { date: '15 Nov', cat: 'housing',   merchant: 'Iuran RT/RW',                note: 'Iuran keamanan + sampah',  amount: 150000 },
  { date: '15 Nov', cat: 'food',      merchant: 'Pasar Minggu',               note: 'Ikan, tempe, tahu',        amount: 154000 },
  { date: '14 Nov', cat: 'transport', merchant: 'SPBU Pertamina',             note: 'Bensin motor 8 liter',     amount: 96000 },
  { date: '14 Nov', cat: 'personal',  merchant: 'Arisan Keluarga',            note: 'Arisan bulanan',           amount: 200000 },
  { date: '13 Nov', cat: 'utilities', merchant: 'PDAM',                       note: 'Tagihan air November',     amount: 142000 },
  { date: '13 Nov', cat: 'dining',    merchant: 'McDonald’s — Cibubur',       note: 'Traktir anak',             amount: 98000 },
  { date: '12 Nov', cat: 'food',      merchant: 'Alfamart — Cibubur',         note: 'Snack + air mineral',      amount: 86000 },
  { date: '12 Nov', cat: 'education', merchant: 'Bimbel Online',              note: 'Paket tryout UAS',         amount: 150000 },
  { date: '11 Nov', cat: 'health',    merchant: 'Puskesmas',                  note: 'Imunisasi adik',           amount: 25000 },
  { date: '11 Nov', cat: 'transport', merchant: 'Tol Jagorawi',               note: 'Tol pulang kampung',       amount: 65000 },
  { date: '10 Nov', cat: 'food',      merchant: 'Indomaret — Jl. Raya Bogor', note: 'Belanja mingguan',         amount: 196000 },
  { date: '10 Nov', cat: 'dining',    merchant: 'GoFood — Nasi Padang',       note: 'Makan siang',              amount: 48000 },
  { date: '09 Nov', cat: 'clothing',  merchant: 'Shopee — Baju Anak',         note: 'Seragam olahraga',         amount: 145000 },
  { date: '09 Nov', cat: 'fun',       merchant: 'Timezone — AEON Mall',       note: 'Main anak akhir pekan',    amount: 120000 },
  { date: '08 Nov', cat: 'food',      merchant: 'Pasar Minggu',               note: 'Daging, sayur, buah',      amount: 231000 },
  { date: '08 Nov', cat: 'utilities', merchant: 'Pulsa Telkomsel',            note: 'Paket data Ibu',           amount: 75000 },
  { date: '07 Nov', cat: 'transport', merchant: 'SPBU Pertamina',             note: 'Bensin motor 8 liter',     amount: 96000 },
  { date: '07 Nov', cat: 'personal',  merchant: 'Kondangan Tetangga',         note: 'Amplop kondangan',         amount: 100000 },
  { date: '06 Nov', cat: 'dining',    merchant: 'Kopi Janji Jiwa',            note: 'Kopi + roti bakar',        amount: 41000 },
  { date: '06 Nov', cat: 'food',      merchant: 'Tokopedia — Beras',          note: 'Beras premium 5 kg',       amount: 72000 },
  { date: '05 Nov', cat: 'education', merchant: 'SPP Sekolah Kakak',          note: 'SPP November',             amount: 850000 },
  { date: '05 Nov', cat: 'education', merchant: 'SPP TK Adik',                note: 'SPP November',             amount: 420000 },
  { date: '04 Nov', cat: 'food',      merchant: 'Indomaret — Jl. Raya Bogor', note: 'Belanja mingguan',         amount: 188000 },
  { date: '03 Nov', cat: 'transport', merchant: 'Gojek',                      note: 'Antar anak sekolah',       amount: 28000 },
  { date: '02 Nov', cat: 'housing',   merchant: 'Sewa Rumah',                 note: 'Sewa November',            amount: 4350000 },
  { date: '01 Nov', cat: 'debt',      merchant: 'Cicilan Motor — Adira',      note: 'Angsuran ke-14',           amount: 1200000 },
];

// 4 savings goals. `saved`/`target` in IDR; `monthly` is the current
// contribution per month from the savings budget.
export const GOALS = [
  { id: 'emergency', name: 'Dana Darurat',        saved: 31200000, target: 55500000,  monthly: 750000, note: 'Target 3× pengeluaran bulanan' },
  { id: 'education', name: 'Dana Pendidikan Anak', saved: 48000000, target: 120000000, monthly: 500000, note: 'Untuk kuliah kakak (9 tahun lagi)' },
  { id: 'car',       name: 'DP Mobil Keluarga',   saved: 27500000, target: 45000000,  monthly: 300000, note: 'DP 30% mobil Rp 150 jt' },
  { id: 'trip',      name: 'Liburan Keluarga',    saved: 12800000, target: 36000000,  monthly: 200000, note: 'Umrah + liburan (2028)' },
];

// 3 what-if scenarios vs the Nov 2026 baseline (spending 16.750.000,
// savings 1.750.000, savings rate 9,5%). `monthlyDelta` > 0 means money
// freed (or added) per month.
export const SCENARIOS = [
  {
    id: 'cook',
    name: 'Masak di Rumah',
    tagline: 'Kurangi jajan & delivery 50%, tambah belanja dapur Rp 200.000',
    monthlyDelta: 375000,
    detail: 'Jajan & delivery Rp 1.150.000 → Rp 575.000; belanja dapur +Rp 200.000. Hemat bersih Rp 375.000/bulan.',
  },
  {
    id: 'bike',
    name: 'Sepeda + TransJakarta',
    tagline: 'Motor hanya akhir pekan; harian naik TransJakarta + sepeda',
    monthlyDelta: 570000,
    detail: 'Transport Rp 1.520.000 → Rp 950.000 (bensin −Rp 420.000, tol & ojek −Rp 150.000). Hemat Rp 570.000/bulan.',
  },
  {
    id: 'side',
    name: 'Penghasilan Sampingan',
    tagline: 'Ibu ambil 2 murid les tambahan di akhir pekan',
    monthlyDelta: 2000000,
    detail: 'Pemasukan +Rp 2.000.000/bulan. Bukan penghematan — tambahan pemasukan yang langsung masuk tabungan.',
  },
];

export const RULE_503020 = { needs: 50, wants: 30, savings: 20 };

export const METHOD_NOTES = [
  { figure: 'Penghasilan Rp 18.500.000/bln', source: 'Slip gaji Ayah (Nov 2026) + honor les Ibu', method: 'Dijumlah langsung; naik dari Rp 17.800.000 sejak Jul 2026 (kenaikan gaji Ayah).' },
  { figure: 'Anggaran 12 kategori = Rp 18.500.000', source: 'Rencana anggaran keluarga, disusun 1 Nov 2026', method: 'Setiap rupiah punya tugas (zero-based budget): total alokasi sama dengan penghasilan.' },
  { figure: 'Belanja aktual Nov 2026 Rp 16.750.000', source: 'Mutasi rekening + struk belanja, 1–26 Nov 2026', method: 'Dikelompokkan per kategori; 48 transaksi terbaru ditampilkan di halaman Pengeluaran.' },
  { figure: 'Riwayat 12 bulan (Des 2025–Nov 2026)', source: 'Rekening koran + catatan keuangan keluarga', method: 'Per bulan: penghasilan − belanja = tabungan; total cocok (217,1 jt − 197,25 jt = 19,85 jt).' },
  { figure: 'Aturan 50/30/20', source: 'Elizabeth Warren, "All Your Worth" (2005)', method: 'Kebutuhan 50%, keinginan 30%, tabungan 20% — dipakai sebagai patokan, bukan janji.' },
  { figure: 'Kurs Rp 16.250/USD', source: 'Kurs tengah Bank Indonesia, 26 Nov 2026', method: 'Hanya untuk tampilan USD; semua hitung-hitungan memakai rupiah.' },
];
