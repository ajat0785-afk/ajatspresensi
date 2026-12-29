"use client";

import { useState } from "react";
import { FileDown, FileText, RefreshCw } from "lucide-react";
import { exportRekapWordAction } from "@/actions/rekap";
import { downloadRekapPdf } from "@/lib/export-pdf";
import { getMonthDayInfos } from "@/lib/holidays";
import type { RekapResponse } from "@/types/presensi";

export function RekapTab({
  defaultBulan,
  rekap,
  loading,
  onLoadRekap,
  onAuthError,
  showToast,
}: {
  defaultBulan: string;
  rekap: RekapResponse | null;
  loading: boolean;
  onLoadRekap: (bulan: string, force?: boolean) => Promise<RekapResponse | null>;
  onAuthError: () => void;
  showToast: (msg: string, tone?: "info" | "error") => void;
}) {
  const [bulan, setBulan] = useState(defaultBulan);
  const [exporting, setExporting] = useState<"pdf" | "word" | null>(null);

  const activeBulan = rekap?.bulanTahun || bulan;
  const dayInfos = getMonthDayInfos(activeBulan);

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
      const res = await exportRekapWordAction(bulan);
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
          <h2 className="text-theme-primary text-base sm:text-lg font-semibold">
            Rekap Bulanan Format Resmi
          </h2>
          <p className="text-theme-muted mt-0.5 text-[11px] sm:text-xs">
            Keterangan: <strong className="text-emerald-500">✓</strong> = Hadir
            | <strong className="text-amber-500">S</strong> = Sakit |{" "}
            <strong className="text-sky-500">I</strong> = Izin |{" "}
            <strong className="text-rose-500">A</strong> = Alpa |{" "}
            <span className="cell-natl rounded px-1.5 py-0.5 font-medium">
              Warna Merah
            </span>{" "}
            = Sabtu, Minggu &amp; Libur Nasional
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={bulan}
            onChange={(e) => setBulan(e.target.value)}
            className="input-control rounded-xl px-3 py-1.5 text-xs sm:text-sm"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void onLoadRekap(bulan, true)}
            className="btn-outline-theme inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Muat Rekap
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-400 disabled:opacity-60"
          >
            <FileDown className="h-3.5 w-3.5" />
            {exporting === "pdf" ? "Membuat..." : "Export PDF"}
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportWord}
            className="btn-outline-theme inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium disabled:opacity-60"
          >
            <FileText className="h-3.5 w-3.5" />
            {exporting === "word" ? "Membuat..." : "Export Word (.doc)"}
          </button>
        </div>
      </div>

      <div className="table-shell mt-4 overflow-x-auto rounded-xl">
        <table className="w-full border-collapse text-center text-[10px] sm:text-[11px]">
          <thead>
            <tr>
              <th className="thead-cell px-2 py-2.5 font-semibold">No</th>
              <th className="thead-cell px-2.5 py-2.5 text-left font-semibold min-w-[175px]">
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
                    className={`thead-cell px-1.5 py-2.5 font-semibold ${holidayClass}`}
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
                  className="text-theme-muted px-3 py-8 text-center"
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
