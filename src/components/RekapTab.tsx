"use client";

import { useState } from "react";
import { FileDown, FileText, RefreshCw } from "lucide-react";
import { exportRekapWordAction } from "@/actions/rekap";
import { downloadRekapPdf } from "@/lib/export-pdf";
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

  const days = Array.from({ length: 31 }, (_, i) => i + 1);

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

  return (
    <section className="rounded-2xl border border-white/10 bg-[#151b26]/85 p-4 sm:p-6 shadow-xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Rekap Bulanan Format Resmi
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={bulan}
            onChange={(e) => setBulan(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0d1320] px-3 py-1.5 text-xs sm:text-sm text-slate-100 outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void onLoadRekap(bulan, true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Muat Rekap
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-60"
          >
            <FileDown className="h-3.5 w-3.5" />
            {exporting === "pdf" ? "Membuat..." : "Export PDF"}
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportWord}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300 disabled:opacity-60"
          >
            <FileText className="h-3.5 w-3.5" />
            {exporting === "word" ? "Membuat..." : "Export Word (.doc)"}
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full border-collapse text-center text-[10px] sm:text-[11px]">
          <thead>
            <tr className="bg-[#0b0f19]/90 text-slate-400">
              <th className="border-b border-white/10 px-1.5 py-2">No</th>
              <th className="border-b border-white/10 px-2 py-2 text-left min-w-[160px]">
                Nama &amp; NIP
              </th>
              <th className="border-b border-white/10 px-1.5 py-2">Pangkat</th>
              <th className="border-b border-white/10 px-1.5 py-2">
                Kelas/Mapel
              </th>
              <th className="border-b border-white/10 px-1.5 py-2">Gol</th>
              {days.map((d) => (
                <th key={d} className="border-b border-white/10 px-1 py-2">
                  {d}
                </th>
              ))}
              <th className="border-b border-white/10 px-1.5 py-2 text-amber-300">
                S
              </th>
              <th className="border-b border-white/10 px-1.5 py-2 text-sky-300">
                I
              </th>
              <th className="border-b border-white/10 px-1.5 py-2 text-rose-300">
                A
              </th>
              <th className="border-b border-white/10 px-1.5 py-2">Jml</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={40}
                  className="px-3 py-6 text-center text-slate-400"
                >
                  {loading
                    ? "Menyusun matriks rekap..."
                    : "Belum ada data rekap untuk bulan ini."}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr
                  key={r.id_pegawai}
                  className="border-b border-white/5 hover:bg-white/[0.02]"
                >
                  <td className="px-1.5 py-2 text-slate-300">{r.no}</td>
                  <td className="px-2 py-2 text-left">
                    <div className="font-semibold text-slate-100">
                      {r.nama_lengkap}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {r.nip}
                    </div>
                  </td>
                  <td className="px-1.5 py-2 text-slate-300">{r.pangkat}</td>
                  <td className="px-1.5 py-2 text-slate-300">
                    {r.guru_kelas_mapel}
                  </td>
                  <td className="px-1.5 py-2 text-slate-300">{r.golongan}</td>
                  {days.map((d) => {
                    const v = r.days[d] || "";
                    return (
                      <td
                        key={d}
                        className={`px-1 py-2 font-semibold ${
                          v === "H"
                            ? "text-emerald-300"
                            : v === "S"
                              ? "text-amber-300"
                              : v === "I"
                                ? "text-sky-300"
                                : v === "A"
                                  ? "text-rose-300"
                                  : "text-slate-600"
                        }`}
                      >
                        {v === "H" ? "•" : v}
                      </td>
                    );
                  })}
                  <td className="px-1.5 py-2 font-semibold text-amber-300">
                    {r.S}
                  </td>
                  <td className="px-1.5 py-2 font-semibold text-sky-300">
                    {r.I}
                  </td>
                  <td className="px-1.5 py-2 font-semibold text-rose-300">
                    {r.A}
                  </td>
                  <td className="px-1.5 py-2 font-bold text-slate-100">
                    {r.jml}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
