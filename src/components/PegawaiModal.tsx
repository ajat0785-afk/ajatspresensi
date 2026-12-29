"use client";

import { useState } from "react";
import { X, Save } from "lucide-react";
import { simpanPegawaiAction } from "@/actions/pegawai";
import type { PegawaiItem } from "@/types/presensi";

export function PegawaiModal({
  pegawai,
  onClose,
  onSaved,
  onAuthError,
  showToast,
}: {
  pegawai: PegawaiItem | null;
  onClose: () => void;
  onSaved: () => void;
  onAuthError: () => void;
  showToast: (msg: string, tone?: "info" | "error") => void;
}) {
  const [nama, setNama] = useState(pegawai?.nama_lengkap ?? "");
  const [nip, setNip] = useState(pegawai?.nip ?? "-");
  const [pangkat, setPangkat] = useState(pegawai?.pangkat ?? "Honorer");
  const [golongan, setGolongan] = useState(pegawai?.golongan ?? "-");
  const [mapel, setMapel] = useState(pegawai?.guru_kelas_mapel ?? "");
  const [role, setRole] = useState<"Guru" | "Admin">(pegawai?.role ?? "Guru");
  const [statusAktif, setStatusAktif] = useState(
    pegawai?.status_aktif ?? "Aktif"
  );
  const [pinBaru, setPinBaru] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    try {
      const res = await simpanPegawaiAction({
        id_pegawai: pegawai?.id_pegawai ?? "",
        nama_lengkap: nama,
        nip,
        pangkat,
        golongan,
        guru_kelas_mapel: mapel,
        role,
        status_aktif: statusAktif,
        pin_baru: pinBaru,
      });

      if (!res.success) {
        if ("authError" in res && res.authError) onAuthError();
        showToast(res.message || "Gagal menyimpan pegawai.", "error");
        return;
      }

      showToast(res.message || "Data pegawai berhasil disimpan.");
      onSaved();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Terjadi kesalahan jaringan.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151b26] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            {pegawai ? `Edit Pegawai (${pegawai.id_pegawai})` : "Tambah Pegawai"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              NIP
            </label>
            <input
              type="text"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              placeholder="-"
              className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Pangkat
              </label>
              <input
                type="text"
                value={pangkat}
                onChange={(e) => setPangkat(e.target.value)}
                placeholder="PPPK / Honorer"
                className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Golongan
              </label>
              <input
                type="text"
                value={golongan}
                onChange={(e) => setGolongan(e.target.value)}
                placeholder="IX / -"
                className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Guru Kelas / Mapel
            </label>
            <input
              type="text"
              value={mapel}
              onChange={(e) => setMapel(e.target.value)}
              required
              className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Role Akses
              </label>
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value === "Admin" ? "Admin" : "Guru")
                }
                className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              >
                <option value="Guru">Guru</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Status
              </label>
              <select
                value={statusAktif}
                onChange={(e) => setStatusAktif(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Set / Reset PIN (kosongkan jika tidak diubah)
            </label>
            <input
              type="password"
              value={pinBaru}
              onChange={(e) => setPinBaru(e.target.value)}
              placeholder="Default: 123456"
              className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 hover:border-white/25 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
