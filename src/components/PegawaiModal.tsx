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
        className="surface-panel w-full max-w-md rounded-2xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-theme-primary text-base font-semibold">
            {pegawai ? `Edit Pegawai (${pegawai.id_pegawai})` : "Tambah Pegawai"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="text-theme-muted hover:text-theme-primary rounded-lg p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-theme-muted mb-1 block text-xs font-medium">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              className="input-control w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-theme-muted mb-1 block text-xs font-medium">
              NIP
            </label>
            <input
              type="text"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              placeholder="-"
              className="input-control w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-theme-muted mb-1 block text-xs font-medium">
                Pangkat
              </label>
              <input
                type="text"
                value={pangkat}
                onChange={(e) => setPangkat(e.target.value)}
                placeholder="PPPK / Honorer"
                className="input-control w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-theme-muted mb-1 block text-xs font-medium">
                Golongan
              </label>
              <input
                type="text"
                value={golongan}
                onChange={(e) => setGolongan(e.target.value)}
                placeholder="IX / -"
                className="input-control w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-theme-muted mb-1 block text-xs font-medium">
              Guru Kelas / Mapel
            </label>
            <input
              type="text"
              value={mapel}
              onChange={(e) => setMapel(e.target.value)}
              required
              className="input-control w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-theme-muted mb-1 block text-xs font-medium">
                Role Akses
              </label>
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value === "Admin" ? "Admin" : "Guru")
                }
                className="input-control w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="Guru">Guru</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="text-theme-muted mb-1 block text-xs font-medium">
                Status
              </label>
              <select
                value={statusAktif}
                onChange={(e) => setStatusAktif(e.target.value)}
                className="input-control w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-theme-muted mb-1 block text-xs font-medium">
              Set / Reset PIN (kosongkan jika tidak diubah)
            </label>
            <input
              type="password"
              value={pinBaru}
              onChange={(e) => setPinBaru(e.target.value)}
              placeholder="Default: 123456"
              className="input-control w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline-theme rounded-xl px-4 py-2 text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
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
