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
    <section className="rounded-2xl border border-white/10 bg-[#151b26]/85 p-4 sm:p-6 shadow-xl backdrop-blur-md">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Master Data Guru &amp; Karyawan
        </h2>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-300"
        >
          <UserPlus className="h-4 w-4" />
          Tambah Pegawai
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full border-collapse text-left text-[11px] sm:text-xs md:text-sm">
          <thead>
            <tr className="bg-[#0b0f19]/90 text-slate-400">
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Kode
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Nama Lengkap
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                NIP
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Pangkat/Gol
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Kelas/Mapel
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Role
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Status
              </th>
              <th className="border-b border-white/10 px-2.5 py-2.5 font-semibold">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {pegawai.map((p) => (
              <tr
                key={p.id_pegawai}
                className="border-b border-white/5 hover:bg-white/[0.02]"
              >
                <td className="px-2.5 py-2.5 font-mono text-emerald-300 whitespace-nowrap">
                  {p.id_pegawai}
                </td>
                <td className="px-2.5 py-2.5 font-medium text-slate-100 break-words min-w-[140px]">
                  {p.nama_lengkap}
                </td>
                <td className="px-2.5 py-2.5 font-mono text-[11px] text-slate-300 break-words">
                  {p.nip}
                </td>
                <td className="px-2.5 py-2.5 text-slate-300">
                  {p.pangkat} / {p.golongan}
                </td>
                <td className="px-2.5 py-2.5 text-slate-300">
                  {p.guru_kelas_mapel}
                </td>
                <td className="px-2.5 py-2.5">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      p.role === "Admin"
                        ? "bg-emerald-400/15 text-emerald-300"
                        : "bg-slate-700/60 text-slate-300"
                    }`}
                  >
                    {p.role}
                  </span>
                </td>
                <td className="px-2.5 py-2.5">
                  <span
                    className={`text-xs font-medium ${
                      p.status_aktif === "Aktif"
                        ? "text-emerald-300"
                        : "text-rose-300"
                    }`}
                  >
                    {p.status_aktif}
                  </span>
                </td>
                <td className="px-2.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => onEdit(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300"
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
