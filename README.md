# DompetKu — Aplikasi Pencatatan Keuangan Pribadi (PWA)

**DompetKu** adalah aplikasi web pencatatan keuangan pribadi berbasis **Progressive Web App (PWA)** yang responsif untuk tampilan Desktop maupun Mobile, dirancang dengan pendekatan *offline-first* sehingga seluruh data tersimpan aman secara lokal di browser pengguna (IndexedDB & LocalStorage) tanpa memerlukan server eksternal.

---

## Fitur Utama

1. **Dashboard Keuangan Adaptif (Desktop & Mobile)**
   - **Desktop:** Sidebar navigasi vertikal (*Deep Slate*), top header dengan pencarian cepat, notifikasi peringatan anggaran, toggle **Dark / Light Mode**, tombol **Install Aplikasi**, 3 kartu ringkasan saldo/pemasukan/pengeluaran, grafik area arus kas bulanan, grafik donut pengeluaran per kategori, daftar transaksi terakhir, dan progress bar anggaran.
   - **Mobile:** Kartu Hero Saldo (*Deep Slate*) dengan ringkasan pemasukan & pengeluaran, tata letak vertikal yang rapi, dan *Fixed Bottom Navigation Bar* dengan tombol bulat **`+`** di tengah untuk mencatat transaksi secara cepat.
2. **CRUD Transaksi Lengkap**
   - Tambah, edit, dan hapus transaksi (**Pemasukan** & **Pengeluaran**).
   - Format nominal **Rupiah (IDR)** otomatis saat mengetik (`Rp 12.450.000`).
   - Kategori bawaan (*Makanan & Minuman*, *Tagihan & Utilitas*, *Transportasi*, *Hiburan*, *Belanja & Kebutuhan*, *Kesehatan*, *Gaji*, *Bonus & Freelance*, *Investasi & Dividen*, *Lainnya*) serta dukungan **tambah & edit kategori kustom** lengkap dengan pilihan warna dan ikon.
3. **Filter & Pencarian Cepat**
   - Filter riwayat transaksi berdasarkan **Bulan/Tahun**, **Jenis Transaksi**, **Kategori**, serta **Pencarian Teks** secara *real-time*.
4. **Manajemen Anggaran (Budgeting)**
   - Atur batas maksimal pengeluaran bulanan per kategori.
   - Progress bar berubah warna otomatis sesuai pemakaian: **Hijau** (< 75%), **Kuning/Oranye** (75%–99%), dan **Merah** (≥ 100%) disertai notifikasi peringatan di header.
5. **Laporan Keuangan**
   - Grafik perbandingan pemasukan vs pengeluaran 6 bulan terakhir, perhitungan rasio tabungan (*savings rate*), dan rincian pengeluaran per kategori.
6. **Backup, Ekspor & Restore Lokal**
   - Ekspor data transaksi ke **CSV** (siap dibuka di Excel / Google Sheets) dan **JSON**.
   - Impor/Restore data dari file backup **JSON** (mode ganti semua data atau gabungkan data).
7. **PWA & Dukungan 100% Offline**
   - Dilengkapi `manifest.json` dan Service Worker (Workbox via `vite-plugin-pwa`) agar aplikasi tetap berjalan lancar tanpa koneksi internet.
   - Integrasi `beforeinstallprompt` untuk menampilkan tombol **Install Aplikasi** langsung di dalam UI, beserta panduan khusus pengguna **iOS Safari**.

---

## Struktur Folder Proyek

```text
dompetku/
├── public/
│   ├── manifest.json             # Konfigurasi Web App Manifest PWA
│   └── icons/                    # Ikon aplikasi (SVG & PNG 180/192/512px)
├── src/
│   ├── components/
│   │   ├── common/               # CategoryIcon, ConfirmModal, Toast
│   │   ├── dashboard/            # SummaryCards, MobileHeroCard, CashflowChart, ExpenseDonutChart, RecentTransactions, BudgetProgressList
│   │   ├── layout/               # Sidebar, Header, MobileNav
│   │   ├── pwa/                  # InstallGuideModal (Android/Desktop/iOS Safari)
│   │   └── transactions/         # TransactionModal, TransactionFilters
│   ├── db/
│   │   ├── storage.ts            # Penyimpanan lokal IndexedDB (idb) + fallback LocalStorage
│   │   └── seedData.ts           # Data contoh awal berbahasa Indonesia
│   ├── hooks/
│   │   ├── useFinanceStore.tsx   # State management terpusat (Context API)
│   │   └── usePWAInstall.ts      # Hook event beforeinstallprompt & deteksi iOS/standalone
│   ├── pages/                    # DashboardPage, TransactionsPage, BudgetsPage, ReportsPage, CategoriesPage, SettingsPage
│   ├── types/                    # Definisi TypeScript (finance.ts)
│   ├── utils/                    # Formatter IDR, tanggal, CSV generator, konstanta kategori
│   ├── App.tsx                   # Shell aplikasi utama
│   ├── main.tsx                  # Entry point & registrasi Service Worker
│   └── index.css                 # Konfigurasi Tailwind CSS v4 & Dark Mode
├── index.html                    # Entry HTML & meta tag PWA
├── package.json                  # Dependensi & skrip npm
├── tsconfig.json                 # Konfigurasi TypeScript
└── vite.config.ts                # Konfigurasi Vite, Tailwind v4, dan vite-plugin-pwa
```

---

## Instalasi & Menjalankan Secara Lokal

Pastikan Anda sudah menginstal **Node.js** (disarankan versi 18 ke atas) dan **npm**.

1. Masuk ke direktori proyek:
   ```bash
   cd dompetku
   ```

2. Instal seluruh dependensi:
   ```bash
   npm install
   ```

3. Jalankan server pengembangan (*development server*):
   ```bash
   npm run dev
   ```
   Buka URL yang tampil di terminal (umumnya `http://localhost:5173`).

---

## Build Produksi & Menguji Mode PWA Offline

Service Worker pada build produksi aktif setelah melakukan build dan preview:

```bash
npm run build
npm run preview
```

Buka URL preview (umumnya `http://localhost:4173`) di browser untuk menguji instalasi PWA dan mode offline.

---

## Panduan Instalasi Aplikasi ke Perangkat (PWA)

### 1. Android (Google Chrome / Edge / Brave)
1. Buka DompetKu melalui browser di HP Android (melalui HTTPS atau `localhost`).
2. Ketuk tombol **"Install"** / **"Install Aplikasi"** yang muncul otomatis di header aplikasi.
3. Konfirmasi dengan mengetuk **Install**. Ikon DompetKu akan muncul di layar utama (*Home Screen*) seperti aplikasi native.

### 2. iPhone / iPad (iOS Safari)
1. Buka DompetKu menggunakan browser **Safari** (fitur *Add to Home Screen* di iOS memerlukan Safari).
2. Ketuk ikon **Share / Bagikan** (ikon kotak dengan panah ke atas) di bilah navigasi Safari.
3. Gulir ke bawah lalu pilih **Add to Home Screen** (*Tambah ke Layar Utama*).
4. Ketuk **Add** (*Tambah*) di pojok kanan atas.

### 3. Desktop (Chrome / Microsoft Edge)
1. Buka DompetKu di Chrome atau Edge.
2. Klik tombol **"Install Aplikasi"** di header atas DompetKu (atau klik ikon install di sisi kanan kolom alamat URL browser).
3. Klik **Install** untuk membuka DompetKu di jendela aplikasi mandiri (*standalone*).
