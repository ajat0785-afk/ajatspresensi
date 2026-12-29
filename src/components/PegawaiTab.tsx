"use client";

import { Pencil, UserPlus } from "lucide-react";
import type { PegawaiItem } from "@/types/presensi";

export function PegawaiTab({
  pegawai,
  onAdd,
  onEdit,
}: {
  pegawai: PegawaiItem[];
  onAdd: () => void;
  onEdit: (peg: PegawaiItem) => void;
}) {
  return (
    <section className="surface-panel rounded-2xl p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-theme-primary text-base sm:text-lg font-semibold">
          Master Data Guru &amp; Karyawan
        </h2>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-400"
        >
          <UserPlus className="h-4 w-4" />
          Tambah Pegawai
        </button>
      </div>

      <div className="table-shell overflow-x-auto rounded-xl">
        <table className="w-full border-collapse text-left text-[11px] sm:text-xs md:text-sm">
          <thead>
            <tr>
              <th className="thead-cell px-3 py-3 font-semibold whitespace-nowrap">
                Kode
              </th>
              <th className="thead-cell px-3 py-3 font-semibold">
                Nama Lengkap
              </th>
              <th className="thead-cell px-3 py-3 font-semibold">NIP</th>
              <th className="thead-cell px-3 py-3 font-semibold">
                Pangkat / Gol
              </th>
              <th className="thead-cell px-3 py-3 font-semibold">
                Kelas / Mapel
              </th>
              <th className="thead-cell px-3 py-3 font-semibold text-center">
                Role
              </th>
              <th className="thead-cell px-3 py-3 font-semibold text-center">
                Status
              </th>
              <th className="thead-cell px-3 py-3 font-semibold text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {pegawai.map((p) => (
              <tr key={p.id_pegawai} className="tbody-row">
                <td className="px-3 py-3 font-mono font-semibold text-emerald-500 whitespace-nowrap align-middle">
                  {p.id_pegawai}
                </td>
                <td className="text-theme-primary px-3 py-3 font-medium break-words min-w-[155px] align-middle">
                  {p.nama_lengkap}
                </td>
                <td className="text-theme-secondary px-3 py-3 font-mono text-[11px] break-words min-w-[125px] align-middle">
                  {p.nip}
                </td>
                <td className="text-theme-secondary px-3 py-3 whitespace-nowrap align-middle">
                  {p.pangkat} / {p.golongan}
                </td>
                <td className="text-theme-secondary px-3 py-3 align-middle">
                  {p.guru_kelas_mapel}
                </td>
                <td className="px-3 py-3 text-center align-middle">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.role === "Admin"
                        ? "badge-brand"
                        : "surface-sub text-theme-secondary"
                    }`}
                  >
                    {p.role}
                  </span>
                </td>
                <td className="px-3 py-3 text-center align-middle">
                  <span
                    className={`text-xs font-semibold ${
                      p.status_aktif === "Aktif"
                        ? "text-emerald-500"
                        : "text-rose-500"
                    }`}
                  >
                    {p.status_aktif}
                  </span>
                </td>
                <td className="px-3 py-3 text-center align-middle">
                  <button
                    type="button"
                    onClick={() => onEdit(p)}
                    className="btn-outline-theme inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
