"use client";

import { useRef, useState } from "react";
import { Camera, CheckCircle2, ImagePlus, Trash2, Upload } from "lucide-react";
import { simpanPresensiAction } from "@/actions/presensi";
import { compressImageInBrowser } from "@/lib/image-compress";
import type {
  PegawaiItem,
  PresensiRecord,
  SessionUser,
} from "@/types/presensi";

export function DashboardTab({
  user,
  today,
  pegawai,
  myToday,
  onSaved,
  onAuthError,
  showToast,
}: {
  user: SessionUser;
  today: string;
  pegawai: PegawaiItem[];
  myToday: PresensiRecord | null;
  onSaved: (record: PresensiRecord) => void;
  onAuthError: () => void;
  showToast: (msg: string, tone?: "info" | "error") => void;
}) {
  const isAdmin = user.role === "Admin";
  const activePegawai = pegawai.filter(
    (p) => p.status_aktif.toLowerCase() === "aktif"
  );

  const [selectedPegId, setSelectedPegId] = useState(
    activePegawai[0]?.id_pegawai ?? user.id_pegawai
  );
  const [tanggal, setTanggal] = useState(today);
  const [status, setStatus] = useState<"H" | "S" | "I" | "A">("H");
  const [catatan, setCatatan] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadedDriveUrl, setUploadedDriveUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const compressed = await compressImageInBrowser(file);
      setPhotoPreview(compressed.previewUrl);

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base64Data: compressed.base64Data,
          mimeType: compressed.mimeType,
          fileName: compressed.fileName,
          idPegawai: isAdmin ? selectedPegId : user.id_pegawai,
          tanggal: isAdmin ? tanggal : today,
        }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        url?: string;
        authError?: boolean;
        message?: string;
      };

      if (!res.ok || !data.success || !data.url) {
        if (data.authError) onAuthError();
        showToast(data.message || "Gagal mengunggah foto ke Drive.", "error");
        setPhotoPreview(null);
        setUploadedDriveUrl(null);
        return;
      }

      setUploadedDriveUrl(data.url);
      showToast("Foto lampiran berhasil diunggah ke Google Drive.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memproses foto.",
        "error"
      );
      setPhotoPreview(null);
      setUploadedDriveUrl(null);
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleRemovePhoto() {
    setPhotoPreview(null);
    setUploadedDriveUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving || uploadingPhoto) return;

    setSaving(true);
    try {
      const res = await simpanPresensiAction({
        idPegawai: isAdmin ? selectedPegId : user.id_pegawai,
        tanggal: isAdmin ? tanggal : today,
        status,
        catatan,
        lampiranUrl: uploadedDriveUrl ?? undefined,
      });

      if (!res.success || !res.record) {
        if ("authError" in res && res.authError) onAuthError();
        showToast(res.message || "Gagal menyimpan presensi.", "error");
        return;
      }

      setCatatan("");
      setPhotoPreview(null);
      setUploadedDriveUrl(null);
      showToast(`Presensi tersimpan: ${res.record.status}`);
      onSaved(res.record);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#151b26]/85 p-5 sm:p-6 shadow-xl backdrop-blur-md">
      <div className="mb-4">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          Input Presensi Harian
        </h2>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
          {isAdmin
            ? "Mode Admin: dapat menginput presensi guru/karyawan mana pun."
            : "Mode Mandiri: catat atau perbarui presensi Anda hari ini."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {isAdmin && (
            <div>
              <label
                htmlFor="inputPegawai"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                Pilih Pegawai
              </label>
              <select
                id="inputPegawai"
                value={selectedPegId}
                onChange={(e) => setSelectedPegId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              >
                {activePegawai.map((p) => (
                  <option key={p.id_pegawai} value={p.id_pegawai}>
                    {p.no}. {p.nama_lengkap}
                  </option>
                ))}
              </select>
            </div>
          )}

          {isAdmin && (
            <div>
              <label
                htmlFor="inputTanggal"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                Tanggal
              </label>
              <input
                id="inputTanggal"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="inputStatus"
              className="mb-1.5 block text-xs font-medium text-slate-400"
            >
              Status Kehadiran
            </label>
            <select
              id="inputStatus"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "H" | "S" | "I" | "A")
              }
              className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
            >
              <option value="H">H - Hadir</option>
              <option value="S">S - Sakit</option>
              <option value="I">I - Izin</option>
              <option value="A">A - Alpa / Tanpa Keterangan</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="inputCatatan"
            className="mb-1.5 block text-xs font-medium text-slate-400"
          >
            Catatan (Opsional)
          </label>
          <input
            id="inputCatatan"
            type="text"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Keterangan tambahan jika perlu..."
            className="w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
          />
        </div>

        {/* Upload Foto Lampiran (Google Drive lh3) */}
        <div className="rounded-xl border border-dashed border-white/15 bg-[#0d1320]/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-200">
                Lampiran Foto (Opsional — misal Surat Sakit / Izin)
              </p>
              <p className="text-[11px] text-slate-400">
                Foto dikompresi otomatis sebelum disimpan ke Google Drive.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#151b26] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300 disabled:opacity-50"
              >
                {uploadingPhoto ? (
                  <Upload className="h-3.5 w-3.5 animate-pulse" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
                {uploadingPhoto ? "Mengunggah..." : "Pilih / Ambil Foto"}
              </button>
            </div>
          </div>

          {photoPreview && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-[#151b26] p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoPreview}
                alt="Pratinjau lampiran"
                className="h-14 w-14 rounded-lg object-cover border border-white/10"
              />
              <div className="flex-1 text-xs">
                {uploadedDriveUrl ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                    <ImagePlus className="h-3.5 w-3.5" />
                    Siap dilampirkan (Google Drive)
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Sedang mengunggah ke Drive...
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleRemovePhoto}
                aria-label="Hapus lampiran"
                className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving || uploadingPhoto}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/10 hover:bg-emerald-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" />
          {saving ? "Menyimpan..." : "Simpan Presensi"}
        </button>
      </form>

      <div className="mt-4 rounded-xl border border-white/5 bg-[#0d1320]/60 px-3.5 py-2.5 text-xs sm:text-sm text-slate-300">
        {myToday ? (
          <span>
            Status Anda hari ini:{" "}
            <strong className="text-emerald-300">{myToday.status}</strong>{" "}
            <span className="text-slate-400">({myToday.timestamp})</span>
          </span>
        ) : (
          <span className="text-slate-400">
            Belum ada catatan presensi Anda hari ini.
          </span>
        )}
      </div>
    </section>
  );
}
