"use client";

import { useState } from "react";
import {
  CalendarClock,
  Check,
  FileDown,
  FileText,
  RefreshCw,
  Save,
} from "lucide-react";
import {
  exportRekapWordAction,
  simpanTitimangsaTempatAction,
} from "@/actions/rekap";
import { downloadRekapPdf } from "@/lib/export-pdf";
import { getDaysInMonth, getMonthDayInfos } from "@/lib/holidays";
import type { RekapResponse } from "@/types/presensi";

const NAMA_BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function getDefaultTitimangsaParts(bulanTahun: string) {
  const parts = String(bulanTahun || "").split("-");
  const year = parts[0] || String(new Date().getFullYear());
  const monthIdx = parseInt(parts[1] || "1", 10) - 1;
  const monthName = NAMA_BULAN_ID[monthIdx] ?? NAMA_BULAN_ID[0];
  const lastDay = String(getDaysInMonth(bulanTahun));
  return {
    tanggal: lastDay,
    bulan: monthName,
    tahun: year,
  };
}

export function RekapTab({
  defaultBulan,
  defaultTempat,
  rekap,
  loading,
  onLoadRekap,
  onTempatSaved,
  onAuthError,
  showToast,
}: {
  defaultBulan: string;
  defaultTempat: string;
  rekap: RekapResponse | null;
  loading: boolean;
  onLoadRekap: (bulan: string, force?: boolean) => Promise<RekapResponse | null>;
  onTempatSaved: (tempat: string) => void;
  onAuthError: () => void;
  showToast: (msg: string, tone?: "info" | "error") => void;
}) {
  const [bulan, setBulan] = useState(defaultBulan);
  const [exporting, setExporting] = useState<"pdf" | "word" | null>(null);

  // Menu Edit Titimangsa
  const initParts = getDefaultTitimangsaParts(defaultBulan);
  const [showTitimangsa, setShowTitimangsa] = useState(false);
  const [tmTempat, setTmTempat] = useState(defaultTempat || "Cimarel");
  const [tmTanggal, setTmTanggal] = useState(initParts.tanggal);
  const [tmBulan, setTmBulan] = useState(initParts.bulan);
  const [tmTahun, setTmTahun] = useState(initParts.tahun);
  const [savingTempat, setSavingTempat] = useState(false);

  const activeBulan = rekap?.bulanTahun || bulan;
  const dayInfos = getMonthDayInfos(activeBulan);

  const formattedTitimangsa = [
    tmTempat.trim(),
    [tmTanggal.trim(), tmBulan.trim(), tmTahun.trim()].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  function handleBulanChange(newBulan: string) {
    setBulan(newBulan);
    const nextParts = getDefaultTitimangsaParts(newBulan);
    setTmTanggal(nextParts.tanggal);
    setTmBulan(nextParts.bulan);
    setTmTahun(nextParts.tahun);
  }

  async function handleSaveTempat() {
    if (savingTempat) return;
    setSavingTempat(true);
    try {
      const res = await simpanTitimangsaTempatAction(tmTempat);
      if (!res.success) {
        if ("authError" in res && res.authError) onAuthError();
        showToast(res.message || "Gagal menyimpan nama tempat.", "error");
        return;
      }
      if (res.tempat) {
        setTmTempat(res.tempat);
        onTempatSaved(res.tempat);
      }
      showToast(res.message || "Nama tempat disimpan.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan nama tempat.",
        "error"
      );
    } finally {
      setSavingTempat(false);
    }
  }

  async function handleExportPdf() {
    if (exporting) return;
    setExporting("pdf");
    showToast("Menyiapkan dokumen PDF...");
    try {
      const data =
        rekap && rekap.bulanTahun === bulan && rekap.rows && rekap.pengaturan
          ? rekap
          : await onLoadRekap(bulan, false);

      if (!data || !data.success || !data.rows || !data.pengaturan) {
        showToast(data?.message || "Gagal memuat data rekap.", "error");
        return;
      }

      const fileName = downloadRekapPdf({
        bulanTahun: data.bulanTahun || bulan,
        pengaturan: data.pengaturan,
        rows: data.rows,
        titimangsa: formattedTitimangsa,
      });
      showToast(`Berhasil mengunduh ${fileName}`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal export PDF.",
        "error"
      );
    } finally {
      setExporting(null);
    }
  }

  async function handleExportWord() {
    if (exporting) return;
    setExporting("word");
    showToast("Menyiapkan dokumen WORD...");
    try {
      const res = await exportRekapWordAction(bulan, formattedTitimangsa);
      if (!res.success || !res.base64 || !res.fileName) {
        showToast(res.message || "Gagal export Word.", "error");
        return;
      }
      const link = document.createElement("a");
      link.href = `data:${res.mimeType};base64,${res.base64}`;
      link.download = res.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Berhasil mengunduh ${res.fileName}`);
    } catch (err) {
      if (String(err).includes("Sesi")) onAuthError();
      showToast(
        err instanceof Error ? err.message : "Gagal export Word.",
        "error"
      );
    } finally {
      setExporting(null);
    }
  }

  const rows = rekap?.rows ?? [];
  const totalS = rows.reduce((sum, r) => sum + r.S, 0);
  const totalI = rows.reduce((sum, r) => sum + r.I, 0);
  const totalA = rows.reduce((sum, r) => sum + r.A, 0);
  const totalJml = rows.reduce((sum, r) => sum + r.jml, 0);

  return (
    <section className="surface-panel rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-theme-primary text-lg sm:text-xl font-bold">
            Rekap Bulanan Format Resmi
          </h2>
          <p className="text-theme-muted mt-1 text-xs sm:text-sm">
            Keterangan: <strong className="text-emerald-500">✓</strong> = Hadir
            | <strong className="text-amber-500">S</strong> = Sakit |{" "}
            <strong className="text-sky-500">I</strong> = Izin |{" "}
            <strong className="text-rose-500">A</strong> = Alpa |{" "}
            <span className="cell-natl rounded px-1.5 py-0.5 font-semibold">
              Kolom Merah
            </span>{" "}
            = Sabtu, Minggu &amp; Libur Nasional
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={bulan}
            onChange={(e) => handleBulanChange(e.target.value)}
            className="input-control rounded-xl px-3 py-2 text-sm"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void onLoadRekap(bulan, true)}
            className="btn-outline-theme inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Muat Rekap
          </button>
          <button
            type="button"
            onClick={() => setShowTitimangsa((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold ${
              showTitimangsa ? "badge-brand" : "btn-outline-theme"
            }`}
          >
            <CalendarClock className="h-4 w-4" />
            Edit Titimangsa
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-400 disabled:opacity-60"
          >
            <FileDown className="h-4 w-4" />
            {exporting === "pdf" ? "Membuat..." : "Export PDF"}
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportWord}
            className="btn-outline-theme inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold disabled:opacity-60"
          >
            <FileText className="h-4 w-4" />
            {exporting === "word" ? "Membuat..." : "Export Word (.doc)"}
          </button>
        </div>
      </div>

      {/* Panel Edit Titimangsa */}
      {showTitimangsa && (
        <div className="surface-sub mt-4 rounded-xl p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-theme-primary text-sm sm:text-base font-semibold">
                Pengaturan Titimangsa Dokumen
              </h3>
              <p className="text-theme-muted text-xs">
                Pratinjau di atas Kepala Sekolah:{" "}
                <strong className="text-theme-primary">
                  {formattedTitimangsa || "-"}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleBulanChange(bulan)}
              className="btn-outline-theme rounded-lg px-2.5 py-1 text-xs font-medium"
            >
              Reset ke Akhir Bulan
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-4">
              <label className="text-theme-muted mb-1 block text-xs font-medium">
                Nama Tempat (Disimpan di Database)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tmTempat}
                  onChange={(e) => setTmTempat(e.target.value)}
                  placeholder="Contoh: Cimarel"
                  className="input-control w-full rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={savingTempat}
                  onClick={() => void handleSaveTempat()}
                  title="Simpan Nama Tempat ke Database"
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-400 disabled:opacity-60"
                >
                  {savingTempat ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Simpan
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="text-theme-muted mb-1 block text-xs font-medium">
                Tanggal
              </label>
              <input
                type="text"
                value={tmTanggal}
                onChange={(e) => setTmTanggal(e.target.value)}
                placeholder="31"
                className="input-control w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="text-theme-muted mb-1 block text-xs font-medium">
                Bulan
              </label>
              <select
                value={tmBulan}
                onChange={(e) => setTmBulan(e.target.value)}
                className="input-control w-full rounded-xl px-3 py-2 text-sm"
              >
                {NAMA_BULAN_ID.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="text-theme-muted mb-1 block text-xs font-medium">
                Tahun
              </label>
              <input
                type="text"
                value={tmTahun}
                onChange={(e) => setTmTahun(e.target.value)}
                placeholder="2026"
                className="input-control w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="text-theme-muted mt-2.5 flex items-center gap-1.5 text-xs">
            <Check className="h-3.5 w-3.5 text-emerald-500" />
            Titimangsa otomatis dipakai saat Anda klik <strong>Export PDF</strong> atau{" "}
            <strong>Export Word (.doc)</strong>.
          </div>
        </div>
      )}

      <div className="table-shell mt-4 overflow-x-auto rounded-xl">
        <table className="w-full border-collapse text-center text-[11px] sm:text-xs">
          <thead>
            <tr>
              <th className="thead-cell px-2 py-2.5 font-semibold">No</th>
              <th className="thead-cell px-2.5 py-2.5 text-left font-semibold min-w-[180px]">
                Nama &amp; NIP
              </th>
              <th className="thead-cell px-2 py-2.5 font-semibold">Pangkat</th>
              <th className="thead-cell px-2 py-2.5 font-semibold">
                Kelas/Mapel
              </th>
              <th className="thead-cell px-2 py-2.5 font-semibold">Gol</th>
              {dayInfos.map((info) => {
                const holidayClass = !info.isValidDay
                  ? "cell-inact"
                  : info.isNationalHoliday
                    ? "cell-natl"
                    : info.isWeekend
                      ? "cell-wknd"
                      : "";
                return (
                  <th
                    key={info.day}
                    title={info.label}
                    className={`thead-cell px-1.5 py-2.5 font-bold ${holidayClass}`}
                  >
                    {info.day}
                  </th>
                );
              })}
              <th className="thead-cell px-2 py-2.5 font-bold text-amber-500">
                S
              </th>
              <th className="thead-cell px-2 py-2.5 font-bold text-sky-500">
                I
              </th>
              <th className="thead-cell px-2 py-2.5 font-bold text-rose-500">
                A
              </th>
              <th className="thead-cell px-2 py-2.5 font-bold">Jml</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={40}
                  className="text-theme-muted px-3 py-8 text-center text-sm"
                >
                  {loading
                    ? "Menyusun matriks rekap..."
                    : "Belum ada data rekap untuk bulan ini."}
                </td>
              </tr>
            ) : (
              <>
                {rows.map((r) => (
                  <tr key={r.id_pegawai} className="tbody-row">
                    <td className="text-theme-secondary px-2 py-2.5 align-middle">
                      {r.no}
                    </td>
                    <td className="px-2.5 py-2.5 text-left align-middle">
                      <div className="text-theme-primary font-semibold">
                        {r.nama_lengkap}
                      </div>
                      <div className="text-theme-muted font-mono text-[10px]">
                        {r.nip}
                      </div>
                    </td>
                    <td className="text-theme-secondary px-2 py-2.5 whitespace-nowrap align-middle">
                      {r.pangkat}
                    </td>
                    <td className="text-theme-secondary px-2 py-2.5 whitespace-nowrap align-middle">
                      {r.guru_kelas_mapel}
                    </td>
                    <td className="text-theme-secondary px-2 py-2.5 align-middle">
                      {r.golongan}
                    </td>
                    {dayInfos.map((info) => {
                      const v = r.days[info.day] || "";
                      const holidayClass = !info.isValidDay
                        ? "cell-inact"
                        : info.isNationalHoliday
                          ? "cell-natl"
                          : info.isWeekend
                            ? "cell-wknd"
                            : "";
                      return (
                        <td
                          key={info.day}
                          title={info.label}
                          className={`px-1 py-2.5 font-bold align-middle ${holidayClass} ${
                            v === "H"
                              ? "text-emerald-500"
                              : v === "S"
                                ? "text-amber-500"
                                : v === "I"
                                  ? "text-sky-500"
                                  : v === "A"
                                    ? "text-rose-500"
                                    : ""
                          }`}
                        >
                          {v === "H" ? "✓" : v}
                        </td>
                      );
                    })}
                    <td className="px-2 py-2.5 font-semibold text-amber-500 align-middle">
                      {r.S}
                    </td>
                    <td className="px-2 py-2.5 font-semibold text-sky-500 align-middle">
                      {r.I}
                    </td>
                    <td className="px-2 py-2.5 font-semibold text-rose-500 align-middle">
                      {r.A}
                    </td>
                    <td className="text-theme-primary px-2 py-2.5 font-bold align-middle">
                      {r.jml}
                    </td>
                  </tr>
                ))}

                {/* Baris Total Sebulan Penuh */}
                <tr className="thead-cell">
                  <td
                    colSpan={36}
                    className="text-theme-primary px-3 py-2.5 text-right font-bold"
                  >
                    TOTAL REKAP BULAN INI
                  </td>
                  <td className="px-2 py-2.5 font-bold text-amber-500">
                    {totalS}
                  </td>
                  <td className="px-2 py-2.5 font-bold text-sky-500">
                    {totalI}
                  </td>
                  <td className="px-2 py-2.5 font-bold text-rose-500">
                    {totalA}
                  </td>
                  <td className="text-theme-primary px-2 py-2.5 font-bold">
                    {totalJml}
                  </td>
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
