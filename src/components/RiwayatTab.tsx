"use client";

import { useState } from "react";
import { Image as ImageIcon, Search } from "lucide-react";
import type { PresensiRecord } from "@/types/presensi";

function statusBadgeClass(status: string): string {
  switch (status) {
    case "H":
      return "bg-emerald-400/15 text-emerald-300 border-emerald-400/30";
    case "S":
      return "bg-amber-400/15 text-amber-300 border-amber-400/30";
    case "I":
      return "bg-sky-400/15 text-sky-300 border-sky-400/30";
    default:
      return "bg-rose-400/15 text-rose-300 border-rose-400/30";
  }
}

export function RiwayatTab({
  defaultBulan,
  items,
  hasMore,
  loading,
  onFilter,
  onLoadMore,
  onPreviewPhoto,
}: {
  defaultBulan: string;
  items: PresensiRecord[];
  hasMore: boolean;
  loading: boolean;
  onFilter: (bulan: string, keyword: string) => void;
  onLoadMore: (bulan: string, keyword: string) => void;
  onPreviewPhoto: (url: string, title: string) => void;
}) {
  const [filterBulan, setFilterBulan] = useState(defaultBulan);
  const [keyword, setKeyword] = useState("");

  function handleApply(e: React.FormEvent) {
    e.preventDefault();
    onFilter(filterBulan, keyword);
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#151b26]/85 p-4 sm:p-6 shadow-xl backdrop-blur-md">
      <h2 className="mb-3 text-base sm:text-lg font-semibold text-white">
        Riwayat Presensi
      </h2>

      <form
        onSubmit={handleApply}
        className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <label
            htmlFor="filterBulanRiwayat"
            className="mb-1 block text-xs font-medium text-slate-400"
          >
            Filter Bulan
          </label>
          <input
            id="filterBulanRiwayat"
            type="month"
            value={filterBulan}
            onChange={(e) => setFilterBulan(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
          />
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor="filterKeyword"
            className="mb-1 block text-xs font-medium text-slate-400"
          >
            Cari Nama / Catatan
          </label>
          <input
            id="filterKeyword"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Ketik kata kunci..."
            className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0d1320] px-4 py-2 text-sm font-medium text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            Terapkan Filter
          </button>
        </div>
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full border-collapse text-left text-[11px] sm:text-xs md:text-sm">
          <thead>
            <tr className="bg-[#0b0f19]/90 text-slate-400">
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Tanggal
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Nama Pegawai
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Status
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Catatan &amp; Bukti
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Sumber
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Waktu Input
              </th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-6 text-center text-slate-400"
                >
                  {loading
                    ? "Memuat riwayat presensi..."
                    : "Belum ada data presensi."}
                </td>
              </tr>
            ) : (
              items.map((r) => (
                <tr
                  key={r.id_transaksi}
                  className="border-b border-white/5 hover:bg-white/[0.02]"
                >
                  <td className="px-2.5 py-2.5 font-mono text-slate-200 whitespace-nowrap">
                    {r.tanggal}
                  </td>
                  <td className="px-2.5 py-2.5 font-medium text-slate-100 break-words min-w-[140px]">
                    {r.nama_lengkap}
                  </td>
                  <td className="px-2.5 py-2.5">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-2.5 py-2.5 text-slate-300 break-words min-w-[150px]">
                    <div>{r.catatan || "-"}</div>
                    {r.lampiran_url && (
                      <button
                        type="button"
                        onClick={() =>
                          onPreviewPhoto(
                            r.lampiran_url!,
                            `Lampiran ${r.nama_lengkap} (${r.tanggal})`
                          )
                        }
                        className="mt-1 inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-400/20"
                      >
                        <ImageIcon className="h-3 w-3" />
                        Lihat Foto
                      </button>
                    )}
                  </td>
                  <td className="px-2.5 py-2.5 text-slate-300">
                    {r.metode_input}
                  </td>
                  <td className="px-2.5 py-2.5 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {r.timestamp}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className="mt-4 text-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => onLoadMore(filterBulan, keyword)}
            className="rounded-xl border border-white/15 px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300 disabled:opacity-60"
          >
            {loading ? "Memuat..." : "Muat Lebih Banyak"}
          </button>
        </div>
      )}
    </section>
  );
}
