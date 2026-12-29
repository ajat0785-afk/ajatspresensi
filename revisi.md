# Rencana Migrasi & Traceability Matrix (`revisi.md`)

> Dokumen ini memuat rencana migrasi lengkap beserta **Peta Pelacakan 1-ke-1 (Lapis 3 Zero-Missed-Function)** dari hasil scan `_gas_bridge/` (`setup.js` 124 baris, `code.js` 664 baris, `index.html` 867 baris) ke Next.js + Neon PostgreSQL + Google Drive `lh3` Bridge.

---

## Revisi #1: Migrasi Penuh Aplikasi Presensi Guru ke Next.js + Neon + Vercel + GAS Drive/Backup Bridge [Status: BELUM DITERAPKAN]
- **Akar Masalah / Tujuan:** Memindahkan aplikasi Presensi Guru & Karyawan SD Negeri 2 Cimarel dari Google Apps Script ke Next.js (App Router) di `https://ajatspresensi.vercel.app` dengan database Neon PostgreSQL (Singapore), repo GitHub Public `ajatspresensi`, serta fitur baru upload foto lampiran via Google Drive `lh3` + backup Google Sheets pada Deployment ID Apps Script yang sama.
- **File Target:**
  - Arsip & Bridge: `_legacy_apps_script/`, `_gas_bridge/code.js`, `.vercelignore`, `.gitignore`, `tsconfig.json`, `next.config.ts`
  - Database & Seed: `src/db/index.ts`, `src/db/schema.ts`, `src/db/seed.ts`, `drizzle.config.ts`
  - Auth & Utilities: `src/lib/auth.ts`, `src/lib/date.ts`, `src/lib/export-html.ts`, `src/lib/export-pdf.ts`, `src/lib/image-compress.ts`
  - Server Actions & API: `src/actions/auth.ts`, `src/actions/presensi.ts`, `src/actions/rekap.ts`, `src/actions/pegawai.ts`, `src/app/api/upload/route.ts`
  - Frontend UI: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/components/LoginView.tsx`, `src/components/PresensiApp.tsx`, `src/components/DashboardTab.tsx`, `src/components/RiwayatTab.tsx`, `src/components/RekapTab.tsx`, `src/components/PegawaiTab.tsx`, `src/components/PegawaiModal.tsx`, `src/components/PhotoPreviewModal.tsx`, `src/components/Toast.tsx`
- **Langkah Perubahan:**
  1. **Persiapan Workspace & Setup Fondasi:** Amankan salinan kode lama ke `_legacy_apps_script/`, backup `prd.md`/`revisi.md`/`ZettBOT.md`/`Zettbos - Migrasi GAS ke Next.js + Neon.md`, install Next.js + Drizzle + `@neondatabase/serverless` + `lucide-react` + `jspdf` + `jspdf-autotable`, buat DB Neon Singapore (`aws-ap-southeast-1`), pasang `.gitignore` & `.vercelignore` & `tsconfig.json` exclude.
  2. **Gelombang 1 — Skema Database & Seed:** Buat `src/db/schema.ts` (`master_pegawai`, `transaksi_presensi` + kolom `lampiran_url`, `pengaturan_sekolah`), push skema ke Neon (`drizzle-kit push`), dan jalankan seed idempoten 10 pegawai + 4 pengaturan sekolah.
  3. **Gelombang 2 — Backend Logic & GAS Bridge:**
     - Migrasi 100% fungsi `code.js` (Auth SHA-256 + cookie sesi HMAC, `getInitialData`, `simpanPresensi` + ID sekuensial dalam transaksi DB, `getRiwayatPresensi` pagination backend, `getRekapBulananData`, `simpanPegawai`, `exportRekapPdf`, `exportRekapWord`).
     - Update `_gas_bridge/code.js` (`doPost` upload Drive `lh3` + backup Sheet) → push & `clasp deploy -i AKfycbxgzTB8lw1kZX2jpv13RJ_Splxy1yEO3Rghs2724eSDwZIuVJ_VOwrcbh-n_mEQ38DjIg` (URL Web App lama tidak berubah).
     - Buat `/api/upload` terproteksi sesi & `GAS_BRIDGE_SECRET`.
  4. **Gelombang 3 — Frontend UI & UX:** Bangun komponen React responsif (Dark Mode Elegan, grid statistik 2–3 kolom di mobile, navigasi pintar, auto-kompresi foto < 1,5 MB, client-side cache + optimistic UI + toast/modal kustom).
  5. **Lapis 5 — Parity Check Gate, Build, GitHub & Vercel:** Verifikasi 100% checklist di bawah berstatus `[x]`, `npm run build` sukses, push ke repo GitHub Public `ajatspresensi`, deploy ke Vercel project `ajatspresensi` dengan semua env vars (`DATABASE_URL`, `AUTH_SECRET`, `GAS_BRIDGE_URL`, `GAS_BRIDGE_SECRET`) hingga live di `https://ajatspresensi.vercel.app`.
- **Risiko / Catatan:**
  - Karena repo GitHub diset **Public**, `.env*` dan `.clasprc.json` WAJIB dicek ketat di `.gitignore` sebelum `git add` & `git push`.
  - Pastikan `lh3.googleusercontent.com` terdaftar di `next.config.ts` (`images.remotePatterns`).
- **Cara Verifikasi:** Cek rapor kelengkapan 100%, `npm run build` lulus tanpa error, verifikasi seluruh alur (login, simpan presensi + upload foto, riwayat, rekap + export PDF/Word, CRUD pegawai) di produksi `https://ajatspresensi.vercel.app`.

---

## Peta Pelacakan 1-ke-1 (Traceability Matrix — Protokol 5-Lapis)

### A. Inventaris Fungsi `setup.js` (`_gas_bridge/setup.js`)
| Sumber Asli | Fungsi / Entitas | Target Next.js / Neon | Status |
| :--- | :--- | :--- | :---: |
| `setup.js:L13` | `hashPinSetup_(plainText)` | `src/lib/auth.ts` (`hashPin`) | [ ] |
| `setup.js:L30` | `setupDatabase()` → `Master_Pegawai` (10 seed) | `src/db/schema.ts` + `src/db/seed.ts` (`master_pegawai`) | [ ] |
| `setup.js:L75` | `setupDatabase()` → `Transaksi_Presensi` (+ `lampiran_url`) | `src/db/schema.ts` (`transaksi_presensi`) | [ ] |
| `setup.js:L97` | `setupDatabase()` → `Pengaturan_Sekolah` (4 seed) | `src/db/schema.ts` + `src/db/seed.ts` (`pengaturan_sekolah`) | [ ] |

### B. Inventaris Fungsi `code.js` (`_gas_bridge/code.js`)
| Sumber Asli | Fungsi Backend | Target Next.js | Status |
| :--- | :--- | :--- | :---: |
| `code.js:L14` | `doGet(e)` | `src/app/page.tsx` (+ fallback info di `_gas_bridge/code.js`) | [ ] |
| `code.js:L25` | `include(filename)` | Komposisi komponen `src/components/*` | [ ] |
| `code.js:L32` | `hashPin_(plainText)` | `src/lib/auth.ts` (`hashPin`) | [ ] |
| `code.js:L48` | `getNowInfo_()` | `src/lib/date.ts` (`getNowJakartaInfo`) | [ ] |
| `code.js:L61` | `cleanId_(str)` | `src/lib/auth.ts` (`cleanId`) | [ ] |
| `code.js:L68` | `verifySession_(token)` | `src/lib/auth.ts` (`getSessionUser` via signed cookie) | [ ] |
| `code.js:L83` | `loginPegawai(identifier, pin)` | `src/actions/auth.ts` (`loginPegawaiAction`) | [ ] |
| `code.js:L140` | `logoutPegawai(token)` | `src/actions/auth.ts` (`logoutPegawaiAction`) | [ ] |
| `code.js:L154` | `getPengaturanSekolah_()` | `src/lib/settings.ts` (`getPengaturanSekolah`) | [ ] |
| `code.js:L175` | `getInitialData(token, bulanTahun)` | `src/actions/presensi.ts` (`getInitialDataAction`) | [ ] |
| `code.js:L261` | `generateNextTransaksiId_(rows, kodeTanggal)` | `src/actions/presensi.ts` (DB `MAX + 1` dlm transaksi) | [ ] |
| `code.js:L279` | `simpanPresensi(token, idPegawai, tanggal, status, catatan)` | `src/actions/presensi.ts` (`simpanPresensiAction` + `lampiranUrl` + backup Sheet) | [ ] |
| `code.js:L366` | `getRiwayatPresensi(token, filterBulan, keyword, limit, offset)` | `src/actions/presensi.ts` (`getRiwayatPresensiAction`) | [ ] |
| `code.js:L421` | `getRekapBulananData(token, bulanTahun)` | `src/actions/rekap.ts` (`getRekapBulananDataAction`) | [ ] |
| `code.js:L500` | `simpanPegawai(token, payload)` | `src/actions/pegawai.ts` (`simpanPegawaiAction` + backup Sheet) | [ ] |
| `code.js:L558` | `formatBulanIndo_(bulanTahun)` | `src/lib/date.ts` (`formatBulanIndo`) | [ ] |
| `code.js:L569` | `buildFormalHtml_(rekap)` | `src/lib/export-html.ts` (`buildFormalHtml`) | [ ] |
| `code.js:L624` | `exportRekapPdf(token, bulanTahun)` | `src/lib/export-pdf.ts` + handler di `RekapTab.tsx` (download `.pdf` resmi) | [ ] |
| `code.js:L647` | `exportRekapWord(token, bulanTahun)` | `src/actions/rekap.ts` (`exportRekapWordAction`, download `.doc` resmi) | [ ] |

### C. Inventaris Kontrak UI & Panggilan `google.script.run` (`_gas_bridge/index.html`)
| Sumber Asli | Elemen UI / Panggilan `google.script.run` | Target Komponen & Action | Status |
| :--- | :--- | :--- | :---: |
| `index.html:L197` | `#loginView` + `handleLogin` (`loginPegawai`) | `src/components/LoginView.tsx` → `loginPegawaiAction` | [ ] |
| `index.html:L218` | `#appView` + `handleLogout` (`logoutPegawai`) | `src/components/PresensiApp.tsx` → `logoutPegawaiAction` | [ ] |
| `index.html:L232-259` | Tabs (`dashboard`, `riwayat`, `rekap`, `pegawai`) & Stats Grid (5 kartu) | `src/components/PresensiApp.tsx` (navbar responsif + grid 2–3 kolom mobile) | [ ] |
| `index.html:L555` | `loadInitialData()` (`getInitialData`) | `src/components/PresensiApp.tsx` → `getInitialDataAction` | [ ] |
| `index.html:L263, L657` | `#tabDashboard` + `handleSimpanPresensi` (`simpanPresensi`) | `src/components/DashboardTab.tsx` → `simpanPresensiAction` | [ ] |
| `index.html:L296, L691` | `#tabRiwayat` + `loadRiwayat` (`getRiwayatPresensi` + pagination `btnLoadMore`) | `src/components/RiwayatTab.tsx` → `getRiwayatPresensiAction` | [ ] |
| `index.html:L332, L740, L783` | `#tabRekap` + `loadRekap` (`getRekapBulananData`) + `handleExport('pdf'|'word')` | `src/components/RekapTab.tsx` → `getRekapBulananDataAction` & export PDF/Word | [ ] |
| `index.html:L351, L377, L812, L834` | `#tabPegawai` + `#pegawaiModal` + `handleSimpanPegawai` (`simpanPegawai`) | `src/components/PegawaiTab.tsx` + `PegawaiModal.tsx` → `simpanPegawaiAction` | [ ] |
| `index.html:L451` | `#toast` (`showToast`) | `src/components/Toast.tsx` | [ ] |

### D. Fitur Tambahan Migrasi (Google Drive `lh3` + Backup Sheet Bridge)
| Fitur Baru | Komponen / File Target | Status |
| :--- | :--- | :---: |
| Kompresi foto otomatis di browser (< 1,5 MB) | `src/lib/image-compress.ts` | [ ] |
| Endpoint upload aman (`/api/upload` → GAS Bridge) | `src/app/api/upload/route.ts` | [ ] |
| Pratinjau foto lampiran di Riwayat (`lh3.googleusercontent.com`) | `src/components/PhotoPreviewModal.tsx` | [ ] |
| `doPost(e)` Drive `lh3` Upload + Sheet Backup di Apps Script (`manage deployment` ID tetap) | `_gas_bridge/code.js` | [ ] |
