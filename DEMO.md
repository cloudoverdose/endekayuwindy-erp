# Skenario Demo Lengkap — ERP Endek Ayuwindy Bali

Dokumen ini berisi panduan demo menyeluruh untuk menguji dan mempresentasikan **seluruh fitur** pada prototipe ERP **Endek Ayuwindy Bali** (mulai dari Login & RBAC, Dashboard, Sales & Custom Order, Production Workshop, Inventory, Finance, Order Traceability, hingga Settings, Bahasa EN/ID, dan tampilan responsif).

> **Catatan:** Jalankan skenario secara berurutan dari kondisi data awal (*seed data*) agar kode otomatis (`SO-005`, `PO-005`, `INV-004`) dan perhitungan stok cocok persis dengan ekspektasi. Jika sudah pernah dipakai sebelumnya, login sebagai **Owner** lalu reset data di **Demo Settings (`#/settings`)** terlebih dahulu.

---

## 0. Persiapan Demo

### Cara Menjalankan Aplikasi
- **GitHub Pages (utama):** buka langsung link GitHub Pages proyek ini (`https://<username>.github.io/<nama-repo>/`). Pastikan perangkat tersambung ke internet saat demo agar font (`Plus Jakarta Sans`), Bootstrap `5.3.3`, Bootstrap Icons `1.11.3`, dan Chart.js termuat dari CDN.
- **Cadangan lokal (opsional):** klik dua kali `index.html` di file explorer, atau jalankan server lokal:
  ```bash
  python -m http.server 8080
  # atau
  npx -y serve -l 8080 ./
  ```
  Lalu buka `http://localhost:8080`.

### Catatan Penyimpanan Data (`localStorage`)
- Aplikasi ini tidak memakai database server; seluruh 14 tabel (`erp_endek_*`), sesi login (`erp_endek_session`), dan bahasa (`ui_lang`) disimpan lokal di **`localStorage` browser** per perangkat/domain.
- Perubahan data di satu browser/laptop tidak otomatis tampil di browser atau perangkat lain, dan tiap pengunjung baru otomatis memuat *seed data* awal dari `js/seed.js`.
- Jika browser yang dipakai demo sudah pernah digunakan latihan di link GitHub Pages, login sebagai **Owner** lalu klik **Reset Demo Data to Initial State** di `#/settings` terlebih dahulu agar kode urut (`SO-005`, `PO-005`, `INV-004`) dan stok cocok dengan skenario.

### Akun Demo & Hak Akses (RBAC)
| Role | Username | Password | Hak Akses |
|---|---|---|---|
| **Owner** | `owner` | `owner123` | Akses penuh semua modul (Dashboard, Sales, Inventory, Production, Finance, Demo Settings). Satu-satunya role untuk reset data dan export JSON. |
| **Admin** | `admin` | `admin123` | Dashboard, Sales & Custom Order, Deliveries, Inventory (Materials, Stock In, Stock Count), Finance (Invoices, Payments, Transactions, Profit). |
| **Supervisor** | `supervisor` | `supervisor123` | Dashboard workshop ringkas, Production Workshop (kelola PO, tahap produksi, konfirmasi barang jadi), serta Order Detail (*read-only*). |

### Kondisi Data Awal (*Seed Data*)
- **Bahan Baku (5):** Cotton Thread `25 kg` (min `10`, Rp80.000/kg), Red Dye `4.8 kg` (min `2`, Rp150.000/kg), Indigo Dye `5.375 kg` (min `6` — **berstatus Low/Menipis**), Yellow Dye `6 kg` (min `2`, Rp140.000/kg), Black Dye `8 kg` (min `3`, Rp130.000/kg).
- **Produk Endek (4):** Endek Cepuk Merah (`Rp250.000/m`), Endek Sekar Jagat Biru (`Rp275.000/m`), Endek Wangsul Kuning (`Rp260.000/m`), Endek Bali Hitam (`Rp230.000/m`). Resep standar per meter: `0.2 kg` Cotton Thread + `0.02 kg` pewarna sesuai warna.
- **Pelanggan (5):** Toko Oleh-Oleh Krisna Singaraja, Kutus Kutus Oleh-Oleh Bali, Puri Bagus Lovina Resort, Homestay Sari Nadi Munduk, Ibu Luh Putu Ariani.
- **Riwayat Awal:** `SO-001` & `SO-002` (`Completed`, `INV-001` & `INV-002` `Paid`), `SO-003` (`In Production` — `PO-003` di tahap `Weaving`), dan `SO-004` (`Ready for Delivery` — `INV-003` `Unpaid` Rp2.000.000).

---

## Skenario 1 — Login, Toggle Bahasa (`EN | ID`), & Hak Akses (RBAC)

### 1.1 Validasi Login & Tombol Demo Accounts (`#/login`)
1. Buka aplikasi pada `#/login`.
2. Coba masukkan username/password salah (misal `owner` / `salah`) lalu klik **Sign In**.
   - **Hasil:** Muncul alert merah pesan gagal login; pengguna tetap di `#/login`.
3. Uji toggle bahasa **`EN | ID`** di kanan atas form login:
   - Klik **`ID`** -> label berubah ke Bahasa Indonesia (*Masuk*, *Nama Pengguna*, *Kata Sandi*).
   - Klik **`EN`** kembali jika ingin mengikuti label demo berbahasa Inggris (pengaturan `ui_lang` tersimpan di `localStorage`).
4. Klik tombol autofill **"Supervisor: supervisor / supervisor123"** lalu klik **Sign In**.

### 1.2 Pengujian Pembatasan Akses `Supervisor`
1. Perhatikan menu sidebar kiri: hanya tampil **Dashboard** dan **Production -> Production Orders**. Menu Sales, Inventory, Finance, dan Settings disembunyikan.
2. Pada **Dashboard**, hanya tampil 2 widget produksi (*Orders by Status* beserta hitungan 4 tahap, dan *Production Progress & Late Orders*).
3. Akses paksa URL terlarang di address bar, misalnya `#/finance/invoices` atau `#/settings`.
   - **Hasil:** Router mengalihkan kembali ke `#/dashboard` disertai toast peringatan akses ditolak.
4. Klik salah satu tautan detail order (misal `#/sales/orders/3` dari tabel *Production Progress*).
   - **Hasil:** Supervisor bisa melihat detail dan panel traceability dalam mode *read-only* tanpa tombol aksi delivery.

### 1.3 Pengujian Pembatasan Akses `Admin` & Login sebagai `Owner`
1. Klik tombol **Logout** di topbar kanan atas.
2. Login menggunakan tombol **"Admin: admin / admin123"**.
   - **Hasil:** Menu Sales, Inventory, dan Finance tampil lengkap; menu Production dan Demo Settings tidak tampil. Jika membuka `#/production/orders` atau `#/settings`, sistem menolak dan mengembalikan ke `#/dashboard`.
3. Klik **Logout**, lalu login menggunakan **"Owner: owner / owner123"** untuk melanjutkan demo integrasi penuh.

---

## Skenario 2 — Eksplorasi Dashboard Operasional (`#/dashboard`)

Sebagai **Owner**, periksa 6 widget live yang dihitung langsung dari data `localStorage`:
1. **Sales This Month:** Menampilkan total penjualan bulan berjalan dan grafik batang penjualan per bulan.
2. **Unpaid Invoices:** Menampilkan jumlah faktur belum lunas dan total nominal tertagih (awal: `1` faktur `INV-003` sebesar `Rp2,000,000`), serta bilah progres penagihan (*Paid / Partial / Unpaid*).
3. **Profit:** Menampilkan total Revenue, Production Cost, Profit, dan grafik batang perbandingan ketiganya per bulan.
4. **Stock Level:** Menampilkan 5 bahan baku dengan progress bar terhadap batas minimum. Perhatikan **Indigo Dye** (`5.375 / min 6 kg`) menampilkan bar merah (*Low*) dan badge peringatan.
5. **Orders by Status:** Menampilkan doughnut chart 5 status pesanan beserta 4 kotak angka tahap produksi aktif (awal: **Weaving = `1`** berasal dari `PO-003`).
6. **Production Progress & Late Orders:** Menampilkan daftar pesanan yang sedang diproduksi (`SO-003`) dan penanda jika melewati jatuh tempo.
7. Klik salah satu kartu widget -> halaman langsung berpindah ke modul terkait.

---

## Skenario 3 — Modul Sales: Pelanggan (`#/sales/customers`)

1. Buka **Sales & Custom Order -> Customers** (`#/sales/customers`).
2. Ketik kata kunci **`Lovina`** di kolom pencarian:
   - **Hasil:** Tabel tersaring hanya menampilkan **Puri Bagus Lovina Resort**.
3. Ketik kata acak misal **`zzzz`** -> muncul tampilan *empty state* dengan tombol **Clear Search** -> klik untuk mereset pencarian.
4. Klik **Add Customer**:
   - Isi Nama: `Galeri Tenun Singaraja`, Tipe: `Souvenir Shop`, Telepon: `081239998877`, Alamat: `Jl. Gajah Mada No. 21, Singaraja`.
   - Klik **Save Customer** -> muncul toast sukses dan pelanggan baru tampil di tabel.
5. Klik tombol **Edit** pada pelanggan tersebut, ubah nomor telepon/alamat, lalu simpan untuk memverifikasi fitur pembaruan data.

---

## Skenario 4 — Modul Sales: Validasi Stok Live & Buat Pesanan Kustom (`#/sales/orders/new`)

Buka **Sales & Custom Order -> New Custom Order** (`#/sales/orders/new`).

### 4.1 Penolakan Order Saat Stok Kurang (PRD Scenario 4)
1. Klik tombol shortcut **"Scenario 4 (Reject): 150m Endek Cepuk Merah"**.
2. Amati **Live Stock Check Panel** di sebelah kanan:
   - **Cotton Thread:** butuh `30 kg`, tersedia `25 kg` -> bar merah dengan badge **Short (5 kg)**.
   - **Red Dye:** butuh `3 kg`, tersedia `4.8 kg` -> **Sufficient**.
   - Estimasi total order: `Rp37,500,000`.
3. Klik **Confirm & Save Order**.
   - **Hasil:** Pesanan ditolak dengan alert error rincian bahan kurang (`Cotton Thread: needs 30 kg, available 25 kg`). Tidak ada order maupun PO baru yang tersimpan.

### 4.2 Validasi Form & Multi-Item
1. Klik **Add Fabric Item** untuk menguji penambahan lebih dari 1 baris kain kustom; lihat panel stok otomatis menjumlahkan kebutuhan bahan baku dari seluruh baris, lalu hapus baris tambahan dengan ikon tempat sampah agar tersisa 1 baris.
2. Coba isi jumlah meter `0` atau kosong -> browser/validasi menolak input `<= 0`.

### 4.3 Penerimaan Order Valid & Pembuatan PO Otomatis (PRD Scenario 3)
1. Klik tombol shortcut **"Scenario 3 (Pass): 20m Endek Cepuk Merah"**.
2. Pastikan pelanggan dipilih **"Toko Oleh-Oleh Krisna Singaraja"**.
3. Amati **Live Stock Check Panel**:
   - **Cotton Thread:** butuh `4 kg` / tersedia `25 kg` (**Sufficient**).
   - **Red Dye:** butuh `0.4 kg` / tersedia `4.8 kg` (**Sufficient**).
   - **Order Total:** **`Rp5,000,000`** (`20m × Rp250,000`).
4. Klik **Confirm & Save Order**.
   - **Hasil:**
     - Terbentuk order **`SO-005`** dengan status **`Confirmed`** dan diarahkan ke halaman detail (`#/sales/orders/5`).
     - Otomatis terbentuk **`PO-005`** berstatus **`Waiting`** dengan 4 tahap **`Pending`**.
     - Stok gudang belum dipotong di tahap ini (`Cotton Thread` tetap `25 kg`, `Red Dye` tetap `4.8 kg`).

### 4.4 Filter & Pencarian Daftar Pesanan (`#/sales/orders`)
1. Buka **Sales & Custom Order -> Orders** (`#/sales/orders`).
2. Klik pil filter status (`All`, `Confirmed`, `In Production`, `Ready for Delivery`, `Delivered`, `Completed`) dan ketik **`SO-005`** di kotak pencarian untuk memverifikasi filter.

---

## Skenario 5 — Modul Production Workshop (`#/production/orders`)

> **Catatan Role:** Aksi *Start Production*, *Complete Stage*, dan *Confirm Finished Goods & QC* bisa dijalankan oleh **Owner** maupun **Supervisor** (Admin hanya melihat modul lain). Anda bisa lanjut sebagai **Owner** atau pindah login menjadi **Supervisor (`supervisor / supervisor123`)** untuk mensimulasikan alur kepala bengkel.

1. Buka **Production Workshop -> Production Orders** (`#/production/orders`).
2. Uji filter pil status (`All`, `Waiting`, `In Progress`, `Completed`).
3. Klik **Open Workshop** pada **`PO-005`** (`#/production/orders/5`).

### 5.1 Mulai Produksi & Pemotongan Stok Otomatis (PRD Scenario 5)
1. Perhatikan status `PO-005` adalah **`Waiting`**, keempat tahap di *Loom Stepper* masih **`Pending`**, dan tabel bahan menampilkan kebutuhan `4 kg` Cotton Thread & `0.4 kg` Red Dye.
2. Klik **"Start Production"**, lalu konfirmasi pada modal dialog.
   - **Hasil:**
     - Sistem memvalidasi ulang stok bahan baku secara real-time.
     - **Cotton Thread** terpotong **`25 kg -> 21 kg`**; **Red Dye** terpotong **`4.8 kg -> 4.4 kg`** (angka gudang berkedip highlight emas).
     - Tercatat 2 baris pergerakan **`OUT`** pada `stock_movements` lengkap dengan biaya bahan (`4 × 80.000 = Rp320,000` dan `0.4 × 150.000 = Rp60,000`).
     - Status `PO-005` berubah menjadi **`In Progress`**, status `SO-005` menjadi **`In Production`**.
     - Tahap 1 (**Thread Preparation**) menjadi **`In Progress`** dengan timestamp mulai dan nama petugas.

### 5.2 Kemajuan Berurutan 4 Tahap Produksi (PRD Scenario 6)
1. Perhatikan hanya tahap aktif saat ini yang memiliki tombol aksi — tahap tidak bisa dilompati atau mundur.
2. Klik berurutan:
   - **"Complete Current Stage (Thread Preparation)"** -> tahap 1 `Done`, tahap 2 **Dyeing** `In Progress`.
   - **"Complete Current Stage (Dyeing)"** -> tahap 2 `Done`, tahap 3 **Weaving** `In Progress`.
   - **"Complete Current Stage (Weaving)"** -> tahap 3 `Done`, tahap 4 **Finishing** `In Progress`.
3. Periksa tabel *Stage History Log*: setiap tahap menyimpan waktu mulai (`started_at`), waktu selesai (`finished_at`), dan nama petugas.

### 5.3 Konfirmasi Barang Jadi, Biaya Produksi, & Faktur Otomatis (PRD Scenario 7)
1. Saat berada di tahap **Finishing**, klik **"Confirm Finished Goods & QC"**.
2. Pada modal, isi Output: **`20`** meter, Quality Note: **`Passed inspection - perfect weave`**, lalu klik **Confirm Finished Goods**.
   - **Hasil:**
     - `PO-005` berubah menjadi **`Completed`**.
     - `SO-005` berubah menjadi **`Ready for Delivery`**.
     - Finance otomatis mencatat transaksi **`PRODUCTION_COST`** sebesar **`Rp380,000`** (`Rp320,000 + Rp60,000`).
     - Finance otomatis menerbitkan faktur **`INV-004`** untuk `SO-005` senilai **`Rp5,000,000`** dengan status **`Unpaid`**.

---

## Skenario 6 — Modul Sales: Pencatatan Pengiriman (`#/sales/orders/:id` & `#/sales/deliveries`)

1. Jika sebelumnya Anda memakai akun `Supervisor`, logout lalu login kembali sebagai **Owner** atau **Admin**.
2. Buka **Sales -> Orders**, pilih **`SO-005`** (`#/sales/orders/5`). Statusnya kini **`Ready for Delivery`**, sehingga tombol **"Record Delivery"** aktif di kanan atas.
3. Klik **"Record Delivery"**, isi tanggal pengiriman dan catatan (misal `Dikirim via kurir toko ke Krisna Singaraja`), lalu klik **Confirm Delivery**.
   - **Hasil:** Status `SO-005` berubah menjadi **`Delivered`**.
4. Buka **Sales -> Deliveries** (`#/sales/deliveries`):
   - **Hasil:** Record pengiriman baru (`#DEL-003`) untuk `SO-005` tampil beserta tautan **Traceability** ke order.
   *(Catatan: Anda juga bisa mempraktikkan pengiriman pada `SO-004` dari seed data yang berstatus `Ready for Delivery`.)*

---

## Skenario 7 — Modul Finance: Faktur, Pembayaran, Buku Besar, & Profitabilitas (`#/finance/*`)

### 7.1 Faktur, Validasi Overpayment, & Pelunasan (`#/finance/invoices`)
1. Buka **Finance -> Invoices** (`#/finance/invoices`).
2. Perhatikan:
   - Bilah progres penagihan di bagian atas menampilkan proporsi **Paid**, **Partial remaining**, dan **Unpaid** beserta titik legendanya.
   - Pada faktur berstatus `Unpaid` (`INV-003` dan `INV-004`), nominal `Rp0` pada kolom *Paid* ditampilkan berwarna abu-abu (`--abu`).
   - Uji pil filter status (`All`, `Unpaid`, `Partially Paid`, `Paid`).
3. Pada **`INV-004`**, klik **Record Payment**:
   - **Blokir Kelebihan Bayar (PRD Scenario 10):** masukkan jumlah **`6000000`** (melebihi sisa tagihan `Rp5,000,000`) lalu klik **Confirm Payment**.
     - **Hasil:** Sistem menolak pembayaran dan menampilkan alert error merah di dalam modal.
   - **Pembayaran Sebagian (PRD Scenario 9 - Bagian 1):** klik tombol **"Pay Half Balance"** (`Rp2,500,000`), pilih metode **Bank Transfer**, klik **Confirm Payment**.
     - **Hasil:** Status `INV-004` berubah menjadi **`Partially Paid`**, terbayar `Rp2,500,000`, sisa `Rp2,500,000`.
   - **Pelunasan Penuh (PRD Scenario 9 - Bagian 2):** klik **Record Payment** lagi pada `INV-004`, klik **"Pay Full Balance"** (`Rp2,500,000`), pilih **Cash**, klik **Confirm Payment**.
     - **Hasil:** Status `INV-004` berubah menjadi **`Paid`**. Karena `SO-005` sudah berstatus **`Delivered`** DAN faktur **`Paid`**, status `SO-005` otomatis naik menjadi **`Completed`**!
4. Klik tombol **History** pada `INV-004` untuk melihat riwayat dua kali pembayaran tersebut dalam modal.

### 7.2 Log Kwitansi Pembayaran (`#/finance/payments`)
1. Buka **Finance -> Payments** (`#/finance/payments`).
   - **Hasil:** Seluruh kwitansi pembayaran (`#PAY-001` s/d `#PAY-004`) tampil berurutan beserta metode, tautan order, dan total dana terkumpul di kanan atas.

### 7.3 Buku Besar Transaksi Keuangan (`#/finance/transactions`)
1. Buka **Finance -> Transactions** (`#/finance/transactions`).
2. Uji filter pil: **`All`**, **`Income`**, **`Production Cost`**, dan **`Material Purchase`**.
   - **Hasil:** Tampak 3 kartu total akumulasi serta baris log lengkap meliputi `PRODUCTION_COST` (`-Rp380,000` dari `PO-005`) dan 2 baris `INCOME` (`+Rp2,500,000` × 2 dari `INV-004`).

### 7.4 Analisis Profit per Pesanan (`#/finance/profit`)
1. Buka **Finance -> Profit Analysis** (`#/finance/profit`).
2. Klik tombol sort **`Margin %`**, **`Profit`**, atau **`Revenue`** untuk membalik urutan (*ascending*/*descending*).
3. Periksa baris **`SO-005`**:
   - Revenue: `Rp5,000,000`
   - Material Cost: `-Rp380,000`
   - Gross Profit: **`Rp4,620,000`**
   - Margin: **`92.4%`**

---

## Skenario 8 — Order Traceability End-to-End (`#/sales/orders/5`)

1. Buka kembali detail order **`SO-005`** (`#/sales/orders/5` — bisa diklik langsung dari link kode order di tabel Finance).
2. Gulir ke panel **End-to-End Order Traceability Audit Trail**:
   - **Timeline 5 Langkah** menampilkan seluruh rantai terintegrasi untuk satu kode order `SO-005`:
     1. **Sales Order (`SO-005`)** — `Rp5,000,000` (`Completed`)
     2. **Production (`PO-005`)** — 4 tahap selesai (klik `PO-005` untuk membuka detail produksi)
     3. **Stock Movements (`OUT`)** — `4 kg Cotton Thread` & `0.4 kg Red Dye` dengan tautan ke kartu stok masing-masing bahan
     4. **Finance Cost (`PRODUCTION_COST`) & Invoice (`INV-004`)** — `Rp380,000` & faktur `Paid`
     5. **Payments & Realized Profit** — total terbayar `Rp5,000,000` dan laba bersih **`Rp4,620,000`**

---

## Skenario 9 — Modul Inventory: Master, Stock In, Stock Card, & Stock Count (`#/inventory/*`)

### 9.1 Master Bahan Baku & Tambah/Edit Bahan (`#/inventory/materials`)
1. Buka **Inventory -> Materials** (`#/inventory/materials`).
2. Perhatikan:
   - **Cotton Thread** saat ini `21 kg` dan **Red Dye** `4.4 kg` (berkurang oleh `PO-005`).
   - **Indigo Dye** `5.375 kg` masih tersorot baris merah dengan badge **`Low`** (karena `<= min 6 kg`), disertai alert peringatan di atas tabel.
   - Uji tombol **Add Material** untuk menambahkan bahan contoh (misal `Silk Thread`, unit `kg`) atau klik tombol **Edit** pada bahan yang ada untuk memperbarui batas minimum stok / biaya per unit.

### 9.2 Stok Masuk / Replenishment & Hapus Peringatan Low Stock (PRD Scenario 11)
1. Buka **Inventory -> Stock In** (`#/inventory/stock-in`).
2. Klik tombol shortcut **"Fill Scenario 11: 2 kg Indigo Dye (Rp350,000)"**.
3. Perhatikan pratinjau biaya per unit otomatis menghitung **`Rp175,000 / kg`**.
4. Klik **Record Stock In**:
   - **Hasil:**
     - Stok **Indigo Dye** bertambah dari **`5.375 kg -> 7.375 kg`**.
     - Peringatan **Low Stock** pada **Indigo Dye** hilang karena stok melebihi batas minimum `6 kg`.
     - Tabel *Recent Stock In Log* menambahkan entri `+2 kg` untuk **Indigo Dye**.
     - Di **Finance -> Transactions** (`#/finance/transactions`), otomatis tercatat transaksi baru bertipe **`MATERIAL_PURCHASE`** sebesar **`-Rp350,000`**.

### 9.3 Kartu Stok / Ledger Bahan (`#/inventory/stock-card/:materialId`)
1. Dari halaman **Materials**, klik tombol **Stock Card** pada **Cotton Thread** (`#/inventory/stock-card/1`).
2. Periksa riwayat pergerakan stok termasuk mutasi `OUT` (`-4 kg` untuk `PO-005`) dengan *running balance* dan tombol link langsung menuju `PO-005`.
3. Gunakan dropdown **Switch Material** di kanan atas untuk berpindah cepat ke kartu stok **Indigo Dye** dan melihat mutasi `IN` (`+2 kg`) yang baru dicatat.

### 9.4 Audit Stok Fisik / Physical Stock Count (PRD Scenario 12)
1. Buka **Inventory -> Physical Count** (`#/inventory/stock-count`).
2. Klik tombol shortcut **"Fill Scenario 12: Cotton Thread (Set Real Count to 24.5 kg)"**.
   - **Hasil:** Sistem membaca stok sistem saat ini (misal `21 kg` bila setelah `PO-005`, atau `25 kg` bila dijalankan dari seed) dan menampilkan pratinjau selisih secara langsung (surplus/susut) beserta kolom alasan audit yang wajib diisi.
   - *Opsional untuk simulasi penyusutan nyata setelah `PO-005`:* ubah input jumlah fisik menjadi **`20.5`** kg -> pratinjau menampilkan **`-0.5 kg (Shrinkage)`**.
3. Klik **Submit Stock Adjustment**:
   - **Hasil:** Sistem mengarahkan ke Kartu Stok **Cotton Thread** yang menampilkan entri baru bertipe **`ADJUSTMENT`** lengkap dengan catatan audit, dan `current_stock` terkoreksi sesuai hitungan fisik.

---

## Skenario 10 — Pengaturan, Persistensi, Responsivitas, & Reset Data

### 10.1 Verifikasi Update Live Dashboard & Persistensi `localStorage`
1. Buka **Dashboard (`#/dashboard`)**: seluruh 6 widget (Sales, Stock level termasuk Indigo Dye aman & bar stok warna cerah, Status doughnut + 4 stage boxes, Production progress, Unpaid invoices, dan Profit chart) telah memperhitungkan semua transaksi baru.
2. Tekan **`F5` / `Ctrl+R`** untuk me-refresh browser (tetap aman di GitHub Pages tanpa error 404 karena memakai *hash routing* `#/...`).
   - **Hasil:** Sesi pengguna, `SO-005`, `PO-005`, `INV-004`, stok terbaru, dan ledger keuangan tetap bertahan di `localStorage` browser pada domain tersebut.

### 10.2 Tampilan Responsif & Konsistensi UI
1. Buka Developer Tools browser dan uji lebar **`1440px`**, **`768px`**, dan **`375px`** (mobile):
   - Di `375px`: sidebar tersembunyi menjadi *hamburger drawer* (`Escape` atau klik backdrop menutup drawer), t   abel lebar menggulir horizontal di dalam panel kartu putih tanpa keluar dari sudut membulat (`12px`), grafik tidak menembus garis *ikat edge* di paling atas saat digulir, serta info user/tombol logout hanya ada satu di topbar.
2. Uji toggle **`EN | ID`** pada halaman Dashboard, Orders, Inventory, dan Finance untuk memastikan seluruh label UI dan status badge berganti bahasa tanpa error di console.

### 10.3 Export Snapshot & Reset Demo Data (`#/settings`, khusus Owner)
1. Buka **System -> Demo Settings** (`#/settings`).
2. Periksa panel **Database Diagnostics** yang menghitung jumlah record pada seluruh 14 tabel (`erp_endek_*`).
3. Klik **Export Data as JSON** -> browser mengunduh file cadangan snapshot seluruh data demo.
4. Klik **"Reset Demo Data to Initial State"**, lalu konfirmasi pada modal dialog:
   - **Hasil:** Seluruh tabel kembali ke kondisi awal *seed data* (`4` orders, `4` production orders, `3` invoices, Indigo Dye kembali `5.375 kg Low`), dan aplikasi kembali ke `#/dashboard`. (Preferensi bahasa `ui_lang` tetap dipertahankan).
