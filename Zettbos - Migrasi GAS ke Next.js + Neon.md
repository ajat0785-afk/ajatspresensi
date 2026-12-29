# 🚀 Panduan Migrasi: Google Apps Script + Sheets → Next.js + Vercel + Neon/Supabase
> **By Zettbos — Ekosistem `/zettbot` & Antigravity IDE (v2.4)**  
> Panduan ramah pemula khusus **Member Zettbos** untuk memindahkan aplikasi **Google Apps Script (`.gs` & `.html`) + Google Sheets** menjadi website modern **Next.js + GitHub + Vercel + PostgreSQL (Neon / Supabase)**—dengan sinkronisasi real-time **Google `clasp` (wajib)**, pilihan **Storage Foto (Google Drive `lh3`, Vercel Blob, atau Supabase Storage)**, dan **Protokol Zero-Missed-Function** untuk proyek skala besar (>50rb karakter).

---

> [!IMPORTANT]  
> 📸 **ATURAN EMAS ZETTBOS: BINGUNG ATAU ERROR? LANGSUNG SCREENSHOT!**  
> Kamu tidak perlu paham bahasa koding atau istilah terminal yang rumit. Kalau di tengah jalan muncul pesan error, bingung cari letak Script ID, atau tampilannya beda dari panduan:  
> **Ambil screenshot layar/terminalmu, lalu kirimkan langsung ke chat Antigravity.** AI akan langsung membaca gambarmu dan memandu solusinya!

---

> [!CAUTION]
> 🤖 **PROTOKOL WAJIB UNTUK AI ASSISTANT (`/zettbot` & ANTIGRAVITY):**  
> Saat user memasukkan file ini ke dalam folder projek bersama `/zettbot`, AI **WAJIB** mematuhi seluruh protokol di bawah ini:
>
> ### 1. Bahasa Ramah Pemula & Penjelasan di Setiap Pertanyaan (WAJIB!)
> - Gunakan bahasa Indonesia yang santai, membumi, dan hindari jargon teknis tanpa analogi sederhana (*Database* = gudang data pengganti Google Sheets; *GitHub* = brankas kode online; *Vercel* = tempat menayangkan website agar bisa dibuka lewat link).
> - **Setiap mengajukan pertanyaan pilihan ganda, AI WAJIB menyertakan penjelasan singkat kelebihan & kekurangan tiap opsi** agar pemula paham apa yang mereka pilih!
>
> ### 2. Syarat Wajib Pertama: Sambungkan Google `clasp` dengan Script ID!
> Meskipun user sudah menaruh file `.gs` atau `.html` di folder Antigravity, **koneksi Google `clasp` + Script ID WAJIB dilakukan dari awal** agar AI bisa membaca kode paling baru (*real-time*) langsung dari Google Apps Script user, tidak ada kode yang ketinggalan versi, dan AI bisa mengupdate Apps Script dengan aman nanti.
> - Di awal sesi, minta user menempelkan **Script ID** proyek Apps Script-nya dengan panduan super jelas:  
>   *"Buka proyekmu di `script.google.com` → klik ikon Gerigi ⚙️ **Project Settings** di menu kiri → copy kode panjang **Script ID** dan kirim ke chat ini! (Bingung? Screenshot aja layar Project Settings-nya ke sini)."*
> - Sebelum menarik kode, pastikan user sudah menyalakan toggle **Google Apps Script API → ON** di `https://script.google.com/home/usersettings`.
> - Jika di folder root user sudah ada file `.gs`/`.html` lokal, AI tetap menarik versi cloud ke `_gas_bridge/` via `clasp clone`, membandingkan keduanya kalau ada perubahan lokal yang belum di-push, dan mengamankan semuanya ke `_legacy_apps_script/`.
>
> ### 3. Pertanyaan Pilihan Wajib di Awal Sesi (Gunakan Pilihan Ganda Interaktif)
> Tanyakan poin-poin berikut dengan bahasa sederhana + jelaskan kelebihan/kekurangannya:
>
> **A. Cara Kerja (Mode Eksekusi):**
> - **Opsi 1 — Full Otomatis oleh AI (Direkomendasikan untuk Pemula):** AI yang mengurus semua perintah terminal, tarik kode Apps Script, bikin database, upload ke GitHub, sampai website jadi online. Kamu tinggal duduk santai, paling sesekali klik "Authorize/Izinkan" di browser saat login akun.
> - **Opsi 2 — Manual Sendiri:** AI menuliskan perintahnya di chat, lalu kamu yang copy-paste dan jalankan sendiri di terminal.
>
> **B. Pilih Rumah Database Baru (Pengganti Google Sheets):**
> - **Opsi 1 — Neon.tech (Direkomendasikan untuk Banyak Projek):**
>   * **Kelebihan:** Gratis sampai **100 proyek aplikasi** dalam 1 akun, sangat ringan, dan cepat.
>   * **Kekurangan:** Tidak punya tempat simpan foto bawaan (bisa digabung dengan Google Drive `lh3` atau Vercel Blob!), dan jika aplikasi nganggur >5 menit, database "tidur" sebentar (~1 detik untuk bangun).
> - **Opsi 2 — Supabase:**
>   * **Kelebihan:** Tampilan halaman admin punya **tabel mirip Google Sheets**, dan sudah punya tempat simpan foto & login bawaan.
>   * **Kekurangan:** Akun gratis hanya dibatasi **2 proyek aktif**, dan otomatis dijeda kalau tidak dipakai selama 7 hari (harus klik nyalakan ulang di web).
>
> **C. Pilih Penyimpanan Foto/File & Backup Data:**
> *(Jika aplikasi tidak memakai upload foto/file, AI tetap tanyakan apakah masih mau pakai backup Google Sheets atau tidak)*:
> - **Opsi 1 — Google Drive (`lh3`) + Backup Sheet via Apps Script Bridge *(Rekomendasi Utama — Paling Lega!)***
>   * **Kelebihan:** Gratis **15 GB** (kapasitas Drive akun Google-mu), cocok banget dipasangkan dengan Neon.tech (100 projek gratis!), foto tampil cepat via link `lh3`, dan datanya sekalian bisa otomatis di-backup ke Google Sheets!
>   * **Kekurangan:** Masih bergantung pada URL Web App Apps Script di balik layar (harus dijaga dengan aturan `manage deployment`).
> - **Opsi 2 — Vercel Blob *(1 Atap di Vercel, 100% Lepas dari Google Apps Script!)***
>   * **Kelebihan:** Tidak perlu Apps Script lagi sama sekali, proses upload super cepat pakai jaringan global Vercel, mudah dipasang langsung dari CLI Vercel (`create-store`), dan tidak ada batas jumlah store.
>   * **Kekurangan:** Di akun gratis (Hobby), dibatasi **1 GB kapasitas**, **10 GB transfer/bulan**, dan **2.000 kali operasi upload/kelola per bulan** (jika habis, sementara dijeda sampai siklus bulan berikutnya—aman tanpa tagihan).
> - **Opsi 3 — Supabase Storage *(Khusus jika memilih Database Supabase)***
>   * **Kelebihan:** Satu rumah dan satu dashboard dengan database Supabase (gratis 1 GB).
>   * **Kekurangan:** Terikat limit maksimal **2 proyek aktif** gratis di Supabase.
> - **Opsi 4 — Tidak Butuh Upload Foto/File:** Aplikasi hanya mengolah teks dan angka.
>
> **D. Nasib Data Lama dari Google Sheets & Sifat GitHub:**
> - **Data Lama:** Mulai dari **kosong/baru** vs **Pindahkan data lama** (user download Google Sheet jadi `.csv`, AI bantu import otomatis ke Neon/Supabase).
> - **GitHub:** **Private / Tertutup (Rekomendasi Bisnis)** agar kode tidak bisa dicontek orang lain, vs **Public / Terbuka**.
>
> ### 4. Aturan Anti-Ambigu & Zero-Placeholder (Khusus Mode Full Otomatis)
> - **Jangan Tulis Ulang Perintah Terminal di Chat:** Jika AI sudah mengeksekusi perintah terminal otomatis, **DILARANG** menampilkan ulang blok kode terminalnya di chat! Cukup laporkan status hasil nyatanya (`✅ Kode Apps Script berhasil disedot real-time via clasp...`).
> - **Zero-Placeholder:** Jangan menyuruh user mengetik nama proyek, password DB, atau copy-paste ID/URL ke `.env.local`. AI otomatis membuat slug nama proyek (`kasir-berkah`) untuk penamaan database, generate password kuat & `GAS_BRIDGE_SECRET`, dan menyuntikkan semuanya otomatis ke `.env.local` dan Vercel! *(Catatan: Khusus nama repo GitHub dan domain `*.vercel.app` WAJIB ikut Aturan #5 di bawah, jangan asal bikin sepihak!)*.
> - **Wajib Server Singapore (Anti Nyasar Region!):** Setiap membuat database baru—baik **Neon** (`--region-id aws-ap-southeast-1`) maupun **Supabase** (`--region ap-southeast-1`)—AI **WAJIB** memaksa region **Singapore** agar koneksi dari Indonesia cepat & tidak pernah nyasar ke server US/Eropa!
>
> ### 5. Wajib Tanya, Cek Ketersediaan, & Beri Pilihan Nama GitHub + Domain Vercel!
> **Sebelum membuat repo GitHub (`gh repo create`) atau menghubungkan proyek Vercel (`vercel link` — termasuk saat bikin Vercel Blob!)**, AI **WAJIB berhenti sejenak** dan mengikuti alur ini:
> 1. **Tanyakan Nama yang Diinginkan User:** Tanya user mau menamai apa **repository GitHub** dan **domain website (`https://<nama>.vercel.app`)** mereka (boleh sama, boleh beda).
> 2. **Cek Ketersediaan Otomatis di Belakang Layar:** Dari nama yang diajukan user (atau variasi nama aplikasinya), AI wajib mengecek:
>    - **GitHub User:** `gh repo view <nama>` (apakah sudah ada di akun GitHub user).
>    - **Vercel User:** `npx --yes vercel project ls` (apakah nama proyek sudah ada di akun Vercel user).
>    - **Domain Global `*.vercel.app`:** Jalankan cek HTTP (`curl -I -s https://<nama>.vercel.app`) untuk mendeteksi apakah subdomain tersebut sudah aktif dipakai orang lain di seluruh dunia.
> 3. **Berikan Pilihan Tersedia ke User (Pilihan Ganda):**
>    - Jika nama yang diminta tersedia, konfirmasi langsung ke user lalu lanjut eksekusi.
>    - Jika nama tersebut **sudah dipakai orang lain**, AI otomatis mengecek **3–5 variasi alternatif yang bersih & tersedia** (misal: `<nama>-app`, `<nama>-id`, `<nama>-web`, `app-<nama>`), lalu menawarkannya ke user dalam bentuk **pilihan ganda** (+ opsi ketik nama lain).
> 4. **Pengaman Akhiran Acak Vercel:** Karena di Vercel kadang ada subdomain yang di-booking proyek kosong (`404 DEPLOYMENT_NOT_FOUND`), jika setelah `vercel --prod` Vercel otomatis menambahkan kode acak (contoh: `namamu-x7y8.vercel.app`), AI **WAJIB langsung melapor ke user** dan membantu mengganti nama/domain proyek ke alternatif bersih pilihan user—jangan dibiarkan memakai link acak!
>
> ### 6. ATURAN KETAT `clasp` & `manage deployment` (WAJIB DIPATUHI!)
> 1. **Nyalakan API Google Apps Script:** Pastikan user sudah menyalakan toggle **Google Apps Script API → ON** di `https://script.google.com/home/usersettings`.
> 2. **Simpan di Folder Terpisah (`_gas_bridge/`):** Jalankan `clasp clone <SCRIPT_ID>` di dalam folder khusus `_gas_bridge/` (dan simpan salinan asli `.gs`/`.html` lama di `_legacy_apps_script/`) agar **tidak bentrok** dengan `create-next-app .` dan `next build`. Pastikan `_gas_bridge/` & `_legacy_apps_script/` masuk ke `.vercelignore` dan di-exclude di `tsconfig.json`.
> 3. **HARAM BIKIN DEPLOYMENT BARU SEMBARANGAN (`manage deployment`):**
>    - Jika memakai Apps Script sebagai Storage & Backup Bridge (Opsi 1), AI **DILARANG KERAS** menjalankan `clasp deploy` tanpa flag `-i <DEPLOYMENT_ID>` apabila sudah pernah ada deployment Web App!
>    - AI **WAJIB** menjalankan `npx --yes @google/clasp deployments` lebih dulu untuk mengambil `DEPLOYMENT_ID` aktif yang dipakai user (bukan `@HEAD`).
>    - Setiap kali push update (`npx --yes @google/clasp push --force`), AI **WAJIB** memperbarui deployment yang sama dengan:  
>      `npx --yes @google/clasp deploy -i <DEPLOYMENT_ID> -d "Zettbos Drive Storage & Backup Bridge"`  
>      agar **URL Web App (`/exec`) TIDAK PERNAH BERUBAH!** *(Hanya buat deployment baru kalau proyek belum pernah di-deploy sama sekali).*
> 4. **Keamanan, Kompresi, & `next.config.ts`:**
>    - **Untuk Google Drive Bridge:** Buat `GAS_BRIDGE_SECRET` acak di `.env.local` & Vercel, validasi di `doPost(e)`, set `file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW)`, return `https://lh3.googleusercontent.com/d/${file.getId()}`, pasang **auto-kompresi gambar di browser** (< 1.5 MB agar aman dari batas payload **4.5 MB** Vercel Hobby), dan daftarkan `lh3.googleusercontent.com` ke `images.remotePatterns` di `next.config.ts`.
>    - **Untuk Vercel Blob:** Gunakan `npx --yes vercel blob create-store <slug>-blob --access public` setelah `vercel link`, install `@vercel/blob`, pull token `BLOB_READ_WRITE_TOKEN` via `npx --yes vercel env pull .env.local`, dan daftarkan `*.public.blob.vercel-storage.com` ke `images.remotePatterns` di `next.config.ts`!
> 5. **Komunikasi Transparan Sebelum Timpa Apps Script:** Sebelum menjalankan `clasp push --force`, jelaskan ke user bahwa web UI lamanya sudah dipindah ke Vercel, dan sekarang Apps Script lama dirapikan khusus menjadi *Gudang Foto Drive + Backup* dengan link yang tetap sama.
>
> ### 7. Alur Wajib `/zettbot` (Reverse-PRD & Kualitas)
> 1. Bedah seluruh file `.gs` & `.html` yang ditarik dari `clasp` (dan file lokal bila ada): petakan semua sheet & `COL` mapping → tabel Postgres, fungsi `google.script.run` → Server Actions, UI → React + Tailwind, serta deteksi `DriveApp`, `Session.getActiveUser()`, `MailApp`, dan `ScriptApp.newTrigger`.
> 2. Tulis `prd.md` (Reverse-PRD) dan `revisi.md` (rencana migrasi + tabel checklist 1-ke-1) → tunggu user ketik **`OKE TERAPKAN`** sebelum menulis kode aplikasi baru.
> 3. Patuhi standar ZettBOT: **Desain Anti-AI, Mobile-Friendly First, Tanpa Data Dummy**, pakai `export const dynamic = "force-dynamic";`, dan **dilarang menjalankan browser localhost test sepihak tanpa izin user!**
>
> ### 8. PROTOKOL 5-LAPIS "ZERO-MISSED-FUNCTION" (Wajib untuk Proyek Besar >50rb Karakter / >500 Baris!)
> Agar tidak ada satu pun fungsi, tombol, modal, rumus, atau fitur kecil yang hilang saat memindahkan proyek raksasa, AI **WAJIB** menerapkan 5 lapis pengaman ini:
> 1. **Lapis 1 — Scan Inventaris Otomatis Pakai Mesin (Bukan Cuma Baca Mata):** Sebelum menulis kode Next.js, jalankan script/scan di terminal (`rg` / Node / PowerShell) ke folder `_gas_bridge/` untuk mengekstrak daftar pasti:
>    - Jumlah baris tiap file `.gs` dan `.html`.
>    - **100% deklarasi `function namaFungsi(...)`** di seluruh file `.gs` beserta nomor barisnya.
>    - **100% panggilan `google.script.run...`** di seluruh file `.html`/`.js` (kontrak mutlak antara tombol UI & backend).
>    - **100% halaman, tab navigasi, form, modal (`#modal-...`), tombol print/export Excel-PDF**, serta layanan tersembunyi (`ScriptApp.newTrigger` / cron terjadwal, `PropertiesService`, `CacheService`, `DriveApp`, `MailApp`).
> 2. **Lapis 2 — Wajib Baca Bertahap (*Chunked Reading*) Sampai Baris Akhir:** Untuk setiap file yang lebih dari 500 baris, AI **DILARANG** membaca sekali lalu menebak sisanya. Baca berurutan per potongan (baris 1–500, 501–1000, dst.) hingga menyentuh baris terakhir file.
> 3. **Lapis 3 — Peta Pelacakan 1-ke-1 (*Traceability Matrix*) di `revisi.md`:** Seluruh hasil scan Lapis 1 wajib ditulis sebagai **tabel checklist permanen di hard disk** dalam `revisi.md` (contoh: `code.gs:L45 simpanTransaksi()` → `src/actions/transaksi.ts` → `[ ]`; `index.html:L1220 #modalRetur` → `src/components/ReturModal.tsx` → `[ ]`). Karena tersimpan di disk, AI tidak akan lupa meski sesi chat sangat panjang!
> 4. **Lapis 4 — Migrasi Bertahap per Gelombang / Modul (*Anti Big-Bang*):** **DILARANG KERAS** mengonversi proyek besar dalam satu langkah sekaligus! Pecah menjadi gelombang:
>    - *Gelombang 1:* 100% Skema Database (`src/db/schema.ts`) + `drizzle-kit push`.
>    - *Gelombang 2:* Backend logic per modul (Auth → Master Data → Transaksi → Laporan/Export → Trigger/Cron). Tepat sebelum menulis tiap modul, AI wajib membuka ulang baris sumber aslinya di `_gas_bridge/` agar seluruh rumus, validasi, dan *edge case* terbawa 100%.
>    - *Gelombang 3:* Frontend UI per halaman/tab/modal (termasuk filter tanggal, print struk, dan tombol export).
> 5. **Lapis 5 — Gerbang Audit Kelengkapan (*Parity Check Gate*) Sebelum Build & Deploy:** Sebelum menjalankan `npm run build` dan deploy ke Vercel, AI **WAJIB** mencocokkan ulang isi folder `src/` dengan daftar inventaris di `revisi.md` (cross-check lewat `rg`/script) dan melaporkan **Rapor Kelengkapan** ke user (misal: *48/48 fungsi `.gs`, 35/35 panggilan `google.script.run`, 14/14 modal/tab selesai*). **Aturan Mati:** Jika masih ada 1 item pun berstatus `[ ]`, AI **DILARANG lanjut deploy** sampai tuntas!

---

## 📋 Gambaran Besar Perjalanan Migrasi (Untuk Pemula)

1. **Sambungkan `clasp` (Wajib) & Bedah Aplikasi Lama:** Kamu kasih **Script ID**, AI langsung menarik kode paling update (*real-time*) dari Google Apps Script dan membuat daftar periksa 1-ke-1 supaya tidak ada satu tombol atau fitur pun yang tertinggal saat pindah rumah.
2. **Pilih Rumah Database & Tempat Simpan Foto:** Pilih **Neon** (100 projek gratis) atau **Supabase** (2 projek gratis), plus tempat foto: **Google Drive `lh3` (15 GB gratis + Backup)**, **Vercel Blob (1 GB gratis, 1 atap Vercel)**, atau **Supabase Storage**.
3. **Bikin Rumah Website Baru (Next.js):** AI mengamankan salinan kode lama ke folder arsip, lalu memasang mesin website modern.
4. **Bangun Ulang Bertahap & Cek Kelengkapan:** Kode dibangun modul demi modul sampai rapor kelengkapan 100% beres, lalu diterbitkan online lewat **GitHub + Vercel**!

---

## 🛠️ Panduan Teknis Eksekusi (Referensi AI & Mode Manual)

> 🤖 **Mode Full Otomatis:** Kamu **TIDAK PERLU** mengetik perintah di bawah ini. AI yang menjalankan semuanya dan melaporkan progresnya di chat.  
> 🧑‍💻 **Mode Manual:** Ikuti langkah-langkah di bawah ini secara berurutan di terminal Antigravity (`Ctrl` + `` ` ``).

---

### Fase 1: Cek Alat Dasar & Login Semua Akun

#### A. Cek & Install Alat Dasar
```bash
node -v
git -v
gh --version
```
*(Jika belum ada di Windows, jalankan PowerShell: `winget install --accept-package-agreements --accept-source-agreements OpenJS.NodeJS.LTS`, `Git.Git`, `GitHub.cli`, lalu refresh PATH:*  
`$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")` *)*.

Jika PowerShell memblokir script (*"running scripts is disabled"*):
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
```
Cek identitas Git (`git config user.name` & `git config user.email`); jika kosong, isi dengan nama & email GitHub-mu.

#### B. Nyalakan API & Login `clasp` (Wajib!)
1. **Wajib Sekali Seumur Hidup:** Buka browser ke **`https://script.google.com/home/usersettings`** lalu ubah toggle **Google Apps Script API** menjadi **ON**.
2. Login `clasp` dari terminal:
   ```bash
   npx --yes @google/clasp login --status
   # Jika belum login:
   npx --yes @google/clasp login
   ```
   *(Klik **Izinkan/Allow** pada akun Google yang muncul di browser).*

#### C. Login GitHub, Vercel, & Database Pilihan
1. **GitHub:** Cek `gh auth status` → jika belum login: `gh auth login --hostname github.com --git-protocol https --web`
2. **Vercel:** Cek `npx --yes vercel whoami` → jika belum login: `npx --yes vercel login`
3. **Database:**
   - **Neon.tech:** Cek `npx --yes neonctl me` → jika belum login: `npx --yes neonctl auth`
   - **Supabase:** Cek `npx --yes supabase projects list` → jika belum login: `npx --yes supabase login`

> 📸 *Bingung nyalain toggle Google Apps Script API atau macet saat login? **Screenshot layarmu dan kirim ke chat sekarang!***

---

### Fase 2: Tarik Kode Real-Time via `clasp` & Pasang Next.js

1. **Tarik Kode Live dari Google Apps Script (Ke Folder Terpisah `_gas_bridge/`):**
   ```bash
   mkdir _gas_bridge
   cd _gas_bridge
   npx --yes @google/clasp clone <SCRIPT_ID_KAMU>
   cd ..
   ```
   *(Salin juga file asli ke `_legacy_apps_script/` sebagai arsip aman sebelum diubah).*

2. **Pasang Next.js (Amankan file `.md` sementara agar tidak bentrok):**
   ```bash
   npx --yes create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
   ```
   *(Tambahkan `_gas_bridge/` dan `_legacy_apps_script/` ke `.vercelignore`, dan pastikan `tsconfig.json` meng-exclude keduanya).*

3. **Install Drizzle ORM & Paket Storage:**
   - **Untuk Neon.tech:** `npm install drizzle-orm @neondatabase/serverless && npm install -D drizzle-kit dotenv`
   - **Untuk Supabase:** `npm install drizzle-orm postgres && npm install -D drizzle-kit dotenv`
   - **Jika pakai Vercel Blob:** `npm install @vercel/blob`
   - **Jika pakai Supabase Storage:** `npm install @supabase/supabase-js`

---

### Fase 3: Buat Database Baru, Storage, & `.env.local`

#### 1. Setup Database *(Wajib Server Singapore!)*
- **Jika Neon.tech:**
  ```bash
  npx --yes neonctl projects create --name <slug>-db --region-id aws-ap-southeast-1 --output json
  npx --yes neonctl connection-string
  ```
- **Jika Supabase:**
  ```bash
  npx --yes supabase orgs list --output json
  npx --yes supabase projects create <slug>-db --org-id <ORG_ID> --db-password <PASSWORD_KUAT> --region ap-southeast-1 --output json
  ```
  *(Ambil URL **Transaction Pooler IPv4** dari dashboard Supabase → tombol **Connect** agar cocok dengan Vercel Serverless, lalu gunakan `postgres(url, { prepare: false })` di Drizzle).*

#### 2. Setup Storage (Sesuai Pilihan)
- **Jika pilih Google Drive (`lh3`) + Backup Bridge:**  
  Simpan `GAS_BRIDGE_URL` dan `GAS_BRIDGE_SECRET` ke `.env.local`.
- **Jika pilih Vercel Blob:** *(Pastikan AI sudah menjalankan Aturan #5 — tanya & cek nama proyek/domain Vercel dulu sebelum `vercel link`!)*
  ```bash
  npx --yes vercel link --yes --project <nama_vercel_pilihan_user>
  npx --yes vercel blob create-store <nama_vercel_pilihan_user>-blob --access public
  npx --yes vercel env pull .env.local
  ```
  *(Perintah di atas otomatis membuat `BLOB_READ_WRITE_TOKEN` di Vercel dan menariknya ke `.env.local`!).*

Pastikan `.env*` selalu ada di `.gitignore`.

---

### Fase 4: Sulap Apps Script Jadi Drive `lh3` + Backup Bridge (Jika Memilih Opsi 1)

> ⚠️ **ATURAN KETAT DEPLOYMENT:** Jangan pernah buat link baru kalau link Web App lama sudah ada!

1. **Cek Deployment ID Aktif:**
   ```bash
   cd _gas_bridge
   npx --yes @google/clasp deployments
   ```
   Catat `<DEPLOYMENT_ID>` Web App aktif (bukan `@HEAD`).

2. **Pasang Kode Bridge di `_gas_bridge/code.gs`:**
   AI menuliskan `doPost(e)` yang memvalidasi `secret === GAS_BRIDGE_SECRET` dan mendukung:
   - `action === "upload"`: Simpan gambar base64 (sudah dikompres browser < 2 MB) ke Google Drive, set `ANYONE_WITH_LINK` (`VIEW`), kembalikan URL `https://lh3.googleusercontent.com/d/${file.getId()}`.
   - `action === "backup"`: Catat snapshot data JSON dari Next.js ke Google Sheets sebagai backup cadangan.

3. **Push & Update di Deployment ID yang SAMA (`manage deployment`):**
   ```bash
   npx --yes @google/clasp push --force
   npx --yes @google/clasp deploy -i <DEPLOYMENT_ID> -d "Zettbos Drive Storage & Backup Bridge"
   cd ..
   ```

4. **Konfigurasi `next.config.ts`:**
   Daftarkan `lh3.googleusercontent.com` (untuk Drive) dan/atau `*.public.blob.vercel-storage.com` (untuk Vercel Blob) ke dalam `images.remotePatterns`.

---

### Fase 5: Migrasi Bertahap Skema Database, Data CSV, & Kode Aplikasi

1. **Gelombang 1 — 100% Skema Database (`setup.gs` → `src/db/schema.ts`):**  
   Ubah seluruh tab sheet dan kolom menjadi tabel Postgres, lalu push ke Neon/Supabase:
   ```bash
   npx --yes drizzle-kit push --force
   ```
2. **Import Data CSV (Opsional):** Jika ada file `.csv` data lama Google Sheets, jalankan script importer untuk mengisi database baru.
3. **Gelombang 2 & 3 — Migrasi per Modul + Checklist 1-ke-1 (`revisi.md`):**  
   - Jika proyek besar (>50rb karakter / >500 baris), AI **wajib** menjalankan scan inventaris otomatis, membaca file per potongan (*chunked*), lalu membangun Backend Server Actions & Frontend UI secara bertahap per modul sambil mencentang daftar 1-ke-1 di `revisi.md`.
   - Patuhi standar Desain Anti-AI & Mobile-Friendly ZettBOT (termasuk `export const dynamic = "force-dynamic";`).
4. **Gerbang Audit Kelengkapan (*Parity Check Gate*):**  
   Sebelum lanjut ke Fase 6, AI wajib mencocokkan ulang `src/` dengan daftar di `revisi.md` dan menampilkan **Rapor Kelengkapan** ke user (0 fungsi/tombol terlewat!). *(Setelah beres, bersihkan `revisi.md` dan perbarui Zona Bawah `prd.md` sesuai protokol ZettBOT).*

---

### Fase 6: Tes Build, Cek Nama/Domain, Upload ke GitHub, & Live di Vercel

1. **Wajib Cek Build Lokal:**
   ```bash
   npm run build
   ```
2. **Tanya & Cek Ketersediaan Nama GitHub + Domain Vercel (Wajib!):**
   Sebelum membuat repo atau deploy, AI menanyakan nama yang diinginkan user, mengecek ketersediaan di GitHub (`gh repo view`), daftar proyek Vercel (`npx --yes vercel project ls`), dan domain global (`curl -I -s https://<nama>.vercel.app`), lalu memberi pilihan nama yang tersedia ke user.
3. **Upload ke GitHub:**
   ```bash
   git init
   git add .
   git commit -m "feat: migrate apps script to nextjs"
   gh repo create <nama_github_pilihan_user> --private --source=. --remote=origin --push
   ```
4. **Deploy ke Vercel & Suntikkan Semua Rahasia `.env.local`:**
   ```bash
   npx --yes vercel link --yes --project <nama_vercel_pilihan_user>
   # Suntikkan DATABASE_URL (serta GAS_BRIDGE_URL / GAS_BRIDGE_SECRET jika pakai Drive Bridge)
   npx --yes vercel env add DATABASE_URL production
   npx --yes vercel --prod --yes
   ```
5. **Selesai!** Pastikan domain `.vercel.app` bersih sesuai pilihan user (jika tiba-tiba dapat akhiran acak, AI bantu ganti ke alternatif bersih) — aplikasimu resmi live! 🎉

---

## 🆘 Troubleshooting Pemula, `clasp`, & Storage

| Kendala yang Sering Muncul | Penyebab | Solusi Cepat |
| :--- | :--- | :--- |
| **`User has not enabled the Apps Script API`** | Toggle API di akun Google belum ON | Buka `https://script.google.com/home/usersettings` lalu nyalakan **Google Apps Script API → ON**. |
| **Link Web App Apps Script berubah setelah update** | Menjalankan `clasp deploy` tanpa `-i <DEPLOYMENT_ID>` | Selalu cek `clasp deployments` dan wajib update pakai `clasp deploy -i <DEPLOYMENT_ID>`. |
| **Gambar Drive (`lh3`) / Vercel Blob gagal tampil di `<Image />`** | Domain gambar belum didaftarkan di Next.js | Daftarkan `lh3.googleusercontent.com` / `*.public.blob.vercel-storage.com` di `next.config.ts`. |
| **Upload foto gagal / error `413 Payload Too Large` di Vercel** | Ukuran foto HP terlalu besar (> 4.5 MB) | Pastikan auto-kompresi gambar di browser aktif sebelum dikirim ke server. |
| **Error koneksi `ENETUNREACH` / `prepared statement` di Supabase** | Salah pakai port Direct (IPv6) atau lupa `prepare: false` | Pakai URL **Transaction Pooler (port 6543)** dan set `postgres(url, { prepare: false })`. |

---

> [!TIP]  
> 📷 **Bingung di Langkah Mana Pun?**  
> Jangan membuang waktu menebak-nebak! **Screenshot terminal atau layar browsermu**, lalu kirim ke chat Antigravity. ZettBOT siap langsung memandu!

---
**Official Migration Playbook by Zettbos** — *Dibuat khusus untuk Ekosistem Member Zettbos & `/zettbot`.*
