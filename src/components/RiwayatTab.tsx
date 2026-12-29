"use client";

import { useState } from "react";
import { Image as ImageIcon, Search } from "lucide-react";
import type { PresensiRecord } from "@/types/presensi";

function statusBadgeClass(status: string): string {
  switch (status) {
    case "H":
      return "badge-status-H";
    case "S":
      return "badge-status-S";
    case "I":
      return "badge-status-I";
    default:
      return "badge-status-A";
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
    <section className="surface-panel rounded-2xl p-4 sm:p-6">
      <h2 className="text-theme-primary mb-3 text-base sm:text-lg font-semibold">
        Riwayat Presensi
      </h2>

      <form
        onSubmit={handleApply}
        className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <label
            htmlFor="filterBulanRiwayat"
            className="text-theme-muted mb-1 block text-xs font-medium"
          >
            Filter Bulan
          </label>
          <input
            id="filterBulanRiwayat"
            type="month"
            value={filterBulan}
            onChange={(e) => setFilterBulan(e.target.value)}
            className="input-control w-full rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor="filterKeyword"
            className="text-theme-muted mb-1 block text-xs font-medium"
          >
            Cari Nama / Catatan
          </label>
          <input
            id="filterKeyword"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Ketik kata kunci..."
            className="input-control w-full rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="btn-outline-theme inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            Terapkan Filter
          </button>
        </div>
      </form>

      <div className="table-shell mt-4 overflow-x-auto rounded-xl">
        <table className="w-full border-collapse text-left text-[11px] sm:text-xs md:text-sm">
          <thead>
            <tr>
              <th className="thead-cell px-3 py-3 font-semibold whitespace-nowrap">
                Tanggal
              </th>
              <th className="thead-cell px-3 py-3 font-semibold">
                Nama Pegawai
              </th>
              <th className="thead-cell px-3 py-3 font-semibold text-center">
                Status
              </th>
              <th className="thead-cell px-3 py-3 font-semibold">
                Catatan &amp; Bukti
              </th>
              <th className="thead-cell px-3 py-3 font-semibold">Sumber</th>
              <th className="thead-cell px-3 py-3 font-semibold whitespace-nowrap">
                Waktu Input
              </th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="text-theme-muted px-3 py-8 text-center"
                >
                  {loading
                    ? "Memuat riwayat presensi..."
                    : "Belum ada data presensi."}
                </td>
              </tr>
            ) : (
              items.map((r) => (
                <tr key={r.id_transaksi} className="tbody-row">
                  <td className="text-theme-secondary px-3 py-3 font-mono whitespace-nowrap align-middle">
                    {r.tanggal}
                  </td>
                  <td className="text-theme-primary px-3 py-3 font-medium break-words min-w-[150px] align-middle">
                    {r.nama_lengkap}
                  </td>
                  <td className="px-3 py-3 text-center align-middle">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                        r.status
                      )}`}
                    >
                      {r.status === "H" ? "✓ Hadir" : r.status}
                    </span>
                  </td>
                  <td className="text-theme-secondary px-3 py-3 break-words min-w-[160px] align-middle">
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
                        className="badge-brand mt-1 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium"
                      >
                        <ImageIcon className="h-3 w-3" />
                        Lihat Foto
                      </button>
                    )}
                  </td>
                  <td className="text-theme-secondary px-3 py-3 align-middle">
                    {r.metode_input}
                  </td>
                  <td className="text-theme-muted px-3 py-3 font-mono text-[11px] whitespace-nowrap align-middle">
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
            className="btn-outline-theme rounded-xl px-4 py-2 text-xs sm:text-sm font-medium disabled:opacity-60"
          >
            {loading ? "Memuat..." : "Muat Lebih Banyak"}
          </button>
        </div>
      )}
    </section>
  );
}
