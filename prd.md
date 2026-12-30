# Product Requirements Document (PRD): Presensi Guru & Karyawan SD Negeri 2 Cimarel

---
## ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT MIGRASI)

### 1. Nama Projek & Problem Statement
- **Nama Aplikasi:** Presensi Guru & Karyawan — SD Negeri 2 Cimarel
- **Domain Publik:** `https://ajatspresensi.vercel.app`
- **Repository GitHub:** `ajat0785-afk/ajatspresensi` (Public — dengan `.env*` dikecualikan lewat `.gitignore`)
- **Problem Statement:**
  Aplikasi presensi eksisting berjalan di Google Apps Script + Google Sheets (`Script ID: 12NqqL_IfE5Euf0SmZwxLepn7xdUUhL2dvUDHWCrFKmP8jpohYBcq6DBq`). Untuk meningkatkan kecepatan akses, keandalan database transaksional, tampilan responsif modern di HP maupun PC, serta menambahkan dukungan unggah foto lampiran (misal surat sakit/izin) tanpa beban *iframe sandbox* GAS, aplikasi dimigrasi ke **Next.js (App Router) + Vercel + Neon PostgreSQL (Singapore)** dengan **Google Apps Script Bridge** untuk penyimpanan foto ke Google Drive (`lh3.googleusercontent.com`) dan backup otomatis ke Google Sheets.

### 2. Peran Pengguna (Role & Hak Akses)
1. **Guru / Karyawan (`Role: Guru`):**
   - Login menggunakan `ID_Pegawai` (misal `PEG-002`) atau `NIP` + `PIN` (default `123456`).
   - Mencatat / memperbarui presensi **mandiri** hanya untuk diri sendiri dan hanya pada tanggal hari ini (`Asia/Jakarta`), dengan status `H` (Hadir), `S` (Sakit), `I` (Izin), atau `A` (Alpa), catatan opsional, serta unggah foto lampiran opsional (misal foto surat keterangan sakit/izin).
   - Melihat statistik ringkas kehadiran hari ini dan riwayat presensi pribadi (filter bulan & pencarian kata kunci + *pagination*).
2. **Administrator (`Role: Admin`, misal Kepala Sekolah / Operator):**
   - Seluruh hak akses Guru.
   - Menginput / mengubah presensi untuk **pegawai mana pun** dan **tanggal berapa pun**.
   - Melihat riwayat presensi **seluruh pegawai** beserta pratinjau foto lampiran.
   - Mengakses tab **Rekap & Export**: matriks presensi bulanan (tanggal 1–31, ringkasan S/I/A/Jml) serta mengunduh laporan resmi format **PDF** dan **Word (`.doc`)**.
   - Mengakses tab **Master Pegawai**: menambah pegawai baru (kode otomatis `PEG-XXX`), mengedit biodata/role/status aktif, serta mengatur ulang (reset) PIN pegawai.

### 3. Arsitektur & Lingkungan Kerja
- **Frontend & Backend:** Next.js (App Router, TypeScript, Tailwind CSS) dengan Server Actions & API Routes, `export const dynamic = "force-dynamic";`.
- **Database Utama:** **Neon.tech (PostgreSQL Serverless)** region **Singapore (`aws-ap-southeast-1`)** diakses melalui Drizzle ORM (`@neondatabase/serverless`).
- **Autentikasi Sesi:** Verifikasi PIN menggunakan hash SHA-256 (`crypto`) kompatibel dengan hash eksisting, dan token sesi disimpan dalam cookie `HttpOnly` bertanda tangan HMAC-SHA256 (`SESSION_TTL = 6 jam`), menggantikan `CacheService`.
- **Storage Foto & Backup Sheets (Apps Script Bridge):**
  - Web App Apps Script eksisting (`Deployment ID: AKfycbxgzTB8lw1kZX2jpv13RJ_Splxy1yEO3Rghs2724eSDwZIuVJ_VOwrcbh-n_mEQ38DjIg`) diperbarui **di deployment ID yang sama** menjadi `doPost(e)` Bridge berproteksi `GAS_BRIDGE_SECRET`.
  - **Upload Foto:** Gambar dikompresi otomatis di browser (< 1,5 MB agar aman dari batas payload Vercel 4,5 MB), dikirim ke `/api/upload`, lalu disimpan ke Google Drive dengan izin `ANYONE_WITH_LINK` (`VIEW`) dan mengembalikan URL `https://lh3.googleusercontent.com/d/<fileId>`.
  - **Backup Google Sheets:** Setiap mutasi presensi/pegawai mengirimkan backup non-blocking ke Google Sheets lama (`Transaksi_Presensi` dan `Master_Pegawai`) agar arsip spreadsheet tetap sinkron.
- **Arsip Kode Lama:** Disimpan aman di `_legacy_apps_script/` dan `_gas_bridge/` (dikecualikan di `.vercelignore` & `tsconfig.json`).

### 4. Alur Kerja Aplikasi (User Flow)
1. Buka `https://ajatspresensi.vercel.app` → tampil halaman login (`ID Pegawai / NIP` dan `PIN`).
2. Setelah login sukses, masuk Dashboard dengan kartu ringkasan kehadiran hari ini (grid kompak 2–3 kolom), bilah navigasi responsif (mobile-friendly + menu lainnya bila perlu), dan tab aktif:
   - **Presensi Harian:** pilih status (`H`/`S`/`I`/`A`), isi catatan, opsional pilih/ambil foto lampiran (auto-kompres), klik **Simpan Presensi** → tersimpan ke Neon Postgres (ID `PRS-YYYYMMDD-0001`), UI diperbarui instan (*Optimistic UI*), dan backup dikirim ke Google Sheets.
   - **Riwayat Presensi:** filter bulan (`YYYY-MM`) dan kata kunci pencarian dieksekusi murni di PostgreSQL dengan tombol **Muat Lebih Banyak** (*limit/offset pagination*) + lihat foto lampiran bila ada.
   - **Rekap & Export (Admin):** pilih bulan → tampil matriks tanggal 1–31 → klik **Export PDF** atau **Export Word (.doc)** untuk mengunduh daftar hadir resmi bertanda tangan Kepala Sekolah.
   - **Master Pegawai (Admin):** lihat daftar pegawai, klik **+ Tambah Pegawai** atau **Edit** pada baris tertentu melalui modal kustom.

### 5. Desain Basis Data (PostgreSQL — Drizzle Schema)
Semua nama tabel menggunakan *snake_case* standar Postgres (tanpa merusak struktur logis 3 sheet asal):

1. **`master_pegawai`** (migrasi dari `Master_Pegawai`):
   - `id_pegawai` (`varchar`, PK — misal `PEG-001`)
   - `no` (`integer`, urut tampilan)
   - `nama_lengkap` (`text`, not null)
   - `nip` (`text`, default `'-'`)
   - `pangkat` (`text`, default `'-'`)
   - `guru_kelas_mapel` (`text`, default `'-'`)
   - `golongan` (`text`, default `'-'`)
   - `status_aktif` (`varchar`, default `'Aktif'`)
   - `role` (`varchar`, default `'Guru'` — `'Admin'` | `'Guru'`)
   - `pin_hash` (`text`, not null — SHA-256 hex, default `'123456'`)
   - `created_at`, `updated_at` (`timestamp`)
   - *Seed awal:* 10 pegawai dari `setup_gs.js` (`PEG-001` s.d. `PEG-010`).

2. **`transaksi_presensi`** (migrasi dari `Transaksi_Presensi`):
   - `id_transaksi` (`varchar`, PK — format `PRS-YYYYMMDD-0001`)
   - `tanggal` (`varchar(10)`, not null — `YYYY-MM-DD`)
   - `bulan_tahun` (`varchar(7)`, not null — `YYYY-MM`)
   - `id_pegawai` (`varchar`, FK → `master_pegawai.id_pegawai`, not null)
   - `nama_lengkap` (`text`, not null)
   - `status` (`varchar(2)`, not null — `'H'` | `'S'` | `'I'` | `'A'`)
   - `catatan` (`text`, default `''`)
   - `metode_input` (`varchar(20)`, not null — `'Mandiri'` | `'Admin'`)
   - `lampiran_url` (`text`, nullable — URL `https://lh3.googleusercontent.com/d/...` untuk foto surat/bukti)
   - `timestamp_label` (`varchar(30)`, not null — `dd/MM/yyyy HH:mm:ss` Asia/Jakarta)
   - `created_at`, `updated_at` (`timestamp`)
   - *Unique constraint:* `(tanggal, id_pegawai)` agar 1 pegawai per tanggal melakukan *upsert* aman (sesuai perilaku `code.gs` baris 324–333).

3. **`pengaturan_sekolah`** (migrasi dari `Pengaturan_Sekolah`):
   - `kunci` (`varchar`, PK)
   - `nilai` (`text`, not null)
   - *Seed awal:* `Nama_Sekolah` (`SD NEGERI 2 CIMAREL`), `Instansi` (`PEMERINTAH KABUPATEN BANDUNG BARAT / DINAS PENDIDIKAN`), `Nama_Kepsek` (`TEDI PRIATNA, S.Pd.`), `NIP_Kepsek` (`197307252007011010`).

### 6. Aturan Validasi & Logika Khusus
- **Penomoran Kode Unik Anti-Tabrakan:**
  - `id_transaksi` (`PRS-YYYYMMDD-XXXX`) dan `id_pegawai` (`PEG-XXX`) dihitung via pemindaian `MAX + 1` di dalam **Database Transaction** PostgreSQL (bukan `COUNT(*) + 1`).
- **Normalisasi Login:** Pencocokan `ID_Pegawai` atau `NIP` mengabaikan spasi dan huruf besar/kecil (`cleanId`), hanya pegawai berstatus `'Aktif'` yang dapat login.
- **Role Enforcement di Server:** Role `'Guru'` selalu dipaksa `targetPegId = user.id_pegawai`, `targetTgl = today (Asia/Jakarta)`, dan `metode_input = 'Mandiri'` di backend.
- **Client-Side In-Memory Cache & Optimistic UI:** Perpindahan antar tab tidak memuat ulang data server berulang kali; mutasi presensi/pegawai langsung meng-invalidate cache terkait + menyediakan tombol Refresh kecil.
- **Kompresi & Keamanan Upload Foto:** Browser mengompresi foto (< 1,5 MB) sebelum POST ke `/api/upload`; server Next.js memvalidasi sesi user sebelum meneruskan ke GAS Bridge dengan `GAS_BRIDGE_SECRET`.
- **Anti-Leak Kredensial di Repo Public:** `.env*` dan `.clasprc.json` wajib berada di `.gitignore`; tidak ada secret/URL pribadi di source code.

### 7. Rencana Antarmuka (UI/UX — Dark Mode Elegan, Anti-AI, Mobile-Friendly)
- Mempertahankan identitas **Dark Mode Elegan** (deep slate/navy `#0b0f19` dengan aksen emerald `#00ffaa` yang dirapikan agar lebih modern, bersih, kontras terbaca jelas, tanpa emoticon berlebihan, memakai ikon SVG minimalis).
- **Dashboard Grid Kompak:** 5 kartu statistik (`Total Aktif`, `Hadir`, `Sakit`, `Izin`, `Alpa`) disusun grid responsif 2–3 kolom di HP dan 5 kolom di desktop (tidak menumpuk 1 kolom ke bawah).
- **Tabel Responsif & Baris Rapi:** Data penting (tanggal, nama, NIP) tidak dipotong paksa dengan `...`; font tabel menyesuaikan lebar layar HP secara proporsional.
- **Komponen UI:**
  1. Halaman Login (`LoginView`)
  2. Header & Navigasi Tab + Tombol Refresh & Logout (`PresensiApp`)
  3. Tab Presensi Harian + Upload Foto Kompresi (`DashboardTab`)
  4. Tab Riwayat Presensi + Filter Bulan/Keyword + Load More + Modal Pratinjau Foto (`RiwayatTab`)
  5. Tab Rekap & Export PDF/Word (`RekapTab`)
  6. Tab Master Pegawai + Modal Tambah/Edit/Reset PIN (`PegawaiTab` & `PegawaiModal`)
  7. Toast Notification & Modal Konfirmasi Kustom (tanpa `alert()`/`confirm()`).

### 8. Kriteria Pengujian
1. Login sebagai `PEG-001` (Admin, PIN `123456`) dan `PEG-002` (Guru, PIN `123456`) berhasil; password salah ditolak.
2. Input presensi sebagai Guru hanya dapat untuk diri sendiri & hari ini; Admin dapat memilih pegawai & tanggal bebas.
3. Unggah foto lampiran (surat sakit/izin) sukses terkompres, tampil via `https://lh3.googleusercontent.com/d/...` di Riwayat, dan data tersinkron ke Google Sheets backup.
4. Pencarian keyword, filter bulan, dan tombol "Muat Lebih Banyak" berjalan di backend PostgreSQL.
5. Tambah/Edit pegawai dan Reset PIN berfungsi; pegawai baru langsung mendapat kode `PEG-011` dan dapat login.
6. Rekap bulanan menampilkan matriks 1–31; tombol **Export PDF** dan **Export Word (.doc)** mengunduh dokumen resmi SD Negeri 2 Cimarel.
7. Tampilan di layar HP (360px–414px) rapi, grid metrik tidak menumpuk 1 kolom, tidak ada teks terpotong, serta `npm run build` bebas error.

---
## ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)

- **Status Proyek:** Selesai migrasi & pembaruan terkini — aplikasi Next.js live di `https://ajatspresensi.vercel.app`, database aktif di Neon PostgreSQL Singapore, dan GAS Drive/Backup Bridge aktif di Deployment ID tetap (`@3`).
- **Target Deployment:**
  - Website: `https://ajatspresensi.vercel.app`
  - GitHub: `https://github.com/ajat0785-afk/ajatspresensi` (Public)
  - Database: Neon PostgreSQL `ajatspresensi-db` (`hidden-dust-42323718`, Region `aws-ap-southeast-1` Singapore)
  - GAS Bridge Script ID: `12NqqL_IfE5Euf0SmZwxLepn7xdUUhL2dvUDHWCrFKmP8jpohYBcq6DBq`
  - GAS Bridge Deployment ID (Tetap): `AKfycbxgzTB8lw1kZX2jpv13RJ_Splxy1yEO3Rghs2724eSDwZIuVJ_VOwrcbh-n_mEQ38DjIg`
- **Skema Database Terkini (Aktif di Neon):**
  - `master_pegawai` (`id_pegawai` PK, `no`, `nama_lengkap`, `nip`, `pangkat`, `guru_kelas_mapel`, `golongan`, `status_aktif`, `role`, `pin_hash`, `created_at`, `updated_at`) — auto-seed 10 pegawai (PIN default `123456`)
  - `transaksi_presensi` (`id_transaksi` PK `PRS-YYYYMMDD-0001`, `tanggal`, `bulan_tahun`, `id_pegawai` FK, `nama_lengkap`, `status`, `catatan`, `metode_input`, `lampiran_url`, `timestamp_label`, `created_at`, `updated_at`) — unique `(tanggal, id_pegawai)`
  - `pengaturan_sekolah` (`kunci` PK, `nilai`) — auto-seed 5 kunci sekolah SD Negeri 2 Cimarel (termasuk `Titimangsa_Tempat`)
- **Log Pembaruan Resmi:**
  - Migrasi penuh frontend & backend GAS ke Next.js 16 + Drizzle + Neon PostgreSQL (`export const dynamic = "force-dynamic"`).
  - Penambahan kompresi foto browser + endpoint `/api/upload` menuju Google Drive `lh3` & backup Google Sheets via GAS Bridge (termasuk sinkron hapus presensi).
  - Export Rekap Bulanan ke PDF (`jspdf` + `jspdf-autotable` posisi landscape margin atas `3,5 cm` & kiri/kanan/bawah `1 cm`) dan Word (`.doc`) resmi: simbol Hadir `✓` (vektor di PDF), baris Total bulanan S/I/A/Jml, tanpa teks instansi di bawah `Catatan:`, warna merah libur tegas, dan **Titimangsa** di atas `Kepala Sekolah,`.
  - Menu **Edit Titimangsa** di tab `Rekap & Export`: `Nama Tempat` disimpan ke DB `pengaturan_sekolah`, `Tanggal`/`Bulan`/`Tahun` otomatis ke akhir bulan terpilih dan bisa diedit bebas.
  - Penambahan detektor akhir pekan & Hari Libur Nasional Indonesia (`src/lib/holidays.ts`) di halaman Presensi Harian (tetap dapat input presensi) dan tabel Rekap.
  - Penambahan kolom **Aksi** (**Edit Status** `H`/`S`/`I`/`A` + catatan, dan **Hapus** via modal konfirmasi) pada `Riwayat Presensi` khusus role `Admin`.
  - Penambahan tombol **Siang / Malam** (Light / Dark Mode) sejajar dengan tombol `Refresh` dan `Keluar`, perbesaran ukuran teks menu, dan perapian seluruh tabel.
