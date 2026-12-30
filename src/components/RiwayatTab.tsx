"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Image as ImageIcon,
  Pencil,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  hapusPresensiAction,
  updateStatusPresensiAction,
} from "@/actions/presensi";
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
  isAdmin,
  defaultBulan,
  items,
  hasMore,
  loading,
  onFilter,
  onLoadMore,
  onPreviewPhoto,
  onMutated,
  onAuthError,
  showToast,
}: {
  isAdmin: boolean;
  defaultBulan: string;
  items: PresensiRecord[];
  hasMore: boolean;
  loading: boolean;
  onFilter: (bulan: string, keyword: string) => void;
  onLoadMore: (bulan: string, keyword: string) => void;
  onPreviewPhoto: (url: string, title: string) => void;
  onMutated: () => void;
  onAuthError: () => void;
  showToast: (msg: string, tone?: "info" | "error") => void;
}) {
  const [filterBulan, setFilterBulan] = useState(defaultBulan);
  const [keyword, setKeyword] = useState("");

  // Modal Edit Status (Khusus Admin)
  const [editingRecord, setEditingRecord] = useState<PresensiRecord | null>(
    null
  );
  const [editStatus, setEditStatus] = useState<"H" | "S" | "I" | "A">("H");
  const [editCatatan, setEditCatatan] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Modal Konfirmasi Hapus (Khusus Admin)
  const [deletingRecord, setDeletingRecord] = useState<PresensiRecord | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  function handleApply(e: React.FormEvent) {
    e.preventDefault();
    onFilter(filterBulan, keyword);
  }

  function openEditModal(record: PresensiRecord) {
    setEditingRecord(record);
    setEditStatus(record.status);
    setEditCatatan(record.catatan || "");
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingRecord || savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await updateStatusPresensiAction({
        idTransaksi: editingRecord.id_transaksi,
        status: editStatus,
        catatan: editCatatan,
      });
      if (!res.success) {
        if ("authError" in res && res.authError) onAuthError();
        showToast(res.message || "Gagal memperbarui status.", "error");
        return;
      }
      setEditingRecord(null);
      showToast(res.message || "Status presensi diperbarui.");
      onMutated();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memperbarui status.",
        "error"
      );
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingRecord || deleting) return;
    setDeleting(true);
    try {
      const res = await hapusPresensiAction(deletingRecord.id_transaksi);
      if (!res.success) {
        if ("authError" in res && res.authError) onAuthError();
        showToast(res.message || "Gagal menghapus data.", "error");
        return;
      }
      setDeletingRecord(null);
      showToast(res.message || "Data presensi dihapus.");
      onMutated();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus data.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="surface-panel rounded-2xl p-4 sm:p-6">
      <h2 className="text-theme-primary mb-3 text-lg sm:text-xl font-bold">
        Riwayat Presensi
      </h2>

      <form
        onSubmit={handleApply}
        className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <label
            htmlFor="filterBulanRiwayat"
            className="text-theme-muted mb-1 block text-xs sm:text-sm font-medium"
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
            className="text-theme-muted mb-1 block text-xs sm:text-sm font-medium"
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
            className="btn-outline-theme inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            Terapkan Filter
          </button>
        </div>
      </form>

      <div className="table-shell mt-4 overflow-x-auto rounded-xl">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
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
              {isAdmin && (
                <th className="thead-cell px-3 py-3 font-semibold text-center whitespace-nowrap">
                  Aksi
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={isAdmin ? 7 : 6}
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
                  <td className="text-theme-primary px-3 py-3 font-medium break-words min-w-[155px] align-middle">
                    {r.nama_lengkap}
                  </td>
                  <td className="px-3 py-3 text-center align-middle">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass(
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
                        className="badge-brand mt-1 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        Lihat Foto
                      </button>
                    )}
                  </td>
                  <td className="text-theme-secondary px-3 py-3 align-middle">
                    {r.metode_input}
                  </td>
                  <td className="text-theme-muted px-3 py-3 font-mono text-xs whitespace-nowrap align-middle">
                    {r.timestamp}
                  </td>
                  {isAdmin && (
                    <td className="px-3 py-3 text-center align-middle">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(r)}
                          title="Edit Status"
                          className="btn-outline-theme inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingRecord(r)}
                          title="Hapus Presensi"
                          className="badge-status-A inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium hover:opacity-85"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  )}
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

      {/* Modal Edit Status (Khusus Admin) */}
      {editingRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setEditingRecord(null)}
        >
          <div
            className="surface-panel w-full max-w-md rounded-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-theme-primary text-base font-bold">
                Edit Status Presensi
              </h3>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                aria-label="Tutup modal edit"
                className="text-theme-muted hover:text-theme-primary rounded-lg p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="surface-sub mb-4 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm">
              <div className="text-theme-primary font-semibold">
                {editingRecord.nama_lengkap}
              </div>
              <div className="text-theme-muted mt-0.5 font-mono text-xs">
                Tanggal: {editingRecord.tanggal} ({editingRecord.id_transaksi})
              </div>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="text-theme-muted mb-1 block text-xs font-medium">
                  Ubah Status Kehadiran
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as "H" | "S" | "I" | "A")
                  }
                  className="input-control w-full rounded-xl px-3 py-2.5 text-sm"
                >
                  <option value="H">H - Hadir</option>
                  <option value="S">S - Sakit</option>
                  <option value="I">I - Izin</option>
                  <option value="A">A - Alpa / Tanpa Keterangan</option>
                </select>
              </div>

              <div>
                <label className="text-theme-muted mb-1 block text-xs font-medium">
                  Catatan
                </label>
                <input
                  type="text"
                  value={editCatatan}
                  onChange={(e) => setEditCatatan(e.target.value)}
                  placeholder="Catatan opsional..."
                  className="input-control w-full rounded-xl px-3 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="btn-outline-theme rounded-xl px-4 py-2 text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {savingEdit ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus (Khusus Admin) */}
      {deletingRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setDeletingRecord(null)}
        >
          <div
            className="surface-panel w-full max-w-md rounded-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center gap-2.5 text-rose-500">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h3 className="text-theme-primary text-base font-bold">
                Hapus Data Presensi?
              </h3>
            </div>

            <p className="text-theme-secondary text-sm leading-relaxed">
              Apakah Anda yakin ingin menghapus data presensi{" "}
              <strong className="text-theme-primary">
                {deletingRecord.nama_lengkap}
              </strong>{" "}
              pada tanggal{" "}
              <strong className="font-mono">{deletingRecord.tanggal}</strong>{" "}
              (Status: <strong>{deletingRecord.status}</strong>)? Tindakan ini
              juga memperbarui statistik dan rekap bulanan.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingRecord(null)}
                className="btn-outline-theme rounded-xl px-4 py-2 text-sm font-medium"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
