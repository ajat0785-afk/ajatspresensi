"use server";

import { and, asc, count, desc, eq, ilike, like, or } from "drizzle-orm";
import { db } from "@/db";
import { masterPegawai, transaksiPresensi } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import { getSessionUser } from "@/lib/auth";
import { getNowJakartaInfo } from "@/lib/date";
import { backupToSheetViaGasBridge } from "@/lib/gas-bridge";
import { getPengaturanSekolah } from "@/lib/settings";
import type {
  PegawaiItem,
  PresensiRecord,
  StatsSummary,
  UserRole,
} from "@/types/presensi";

function mapPresensiRow(
  r: typeof transaksiPresensi.$inferSelect
): PresensiRecord {
  return {
    id_transaksi: r.idTransaksi,
    tanggal: r.tanggal,
    bulan_tahun: r.bulanTahun,
    id_pegawai: r.idPegawai,
    nama_lengkap: r.namaLengkap,
    status: r.status as PresensiRecord["status"],
    catatan: r.catatan,
    metode_input: r.metodeInput,
    lampiran_url: r.lampiranUrl ?? null,
    timestamp: r.timestampLabel,
  };
}

export async function getInitialDataAction(bulanTahun?: string) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return {
        success: false,
        authError: true,
        message: "Sesi berakhir. Silakan login kembali.",
      };
    }

    await ensureDatabaseSeeded();

    const now = getNowJakartaInfo();
    const targetBulan = String(bulanTahun || now.bulanTahun);

    const [pegRows, todayRows, pengaturan] = await Promise.all([
      db.select().from(masterPegawai).orderBy(asc(masterPegawai.no)),
      db
        .select()
        .from(transaksiPresensi)
        .where(eq(transaksiPresensi.tanggal, now.tanggalIso)),
      getPengaturanSekolah(),
    ]);

    const pegawai: PegawaiItem[] = pegRows.map((p) => ({
      id_pegawai: p.idPegawai,
      no: p.no,
      nama_lengkap: p.namaLengkap,
      nip: p.nip,
      pangkat: p.pangkat,
      guru_kelas_mapel: p.guruKelasMapel,
      golongan: p.golongan,
      status_aktif: p.statusAktif,
      role: (p.role === "Admin" ? "Admin" : "Guru") as UserRole,
    }));

    const stats: StatsSummary = { total: 0, H: 0, S: 0, I: 0, A: 0 };
    for (const p of pegawai) {
      if (p.status_aktif.toLowerCase() === "aktif") stats.total++;
    }

    let myToday: PresensiRecord | null = null;
    for (const tr of todayRows) {
      if (
        tr.status === "H" ||
        tr.status === "S" ||
        tr.status === "I" ||
        tr.status === "A"
      ) {
        stats[tr.status]++;
      }
      if (tr.idPegawai === user.id_pegawai) {
        myToday = mapPresensiRow(tr);
      }
    }

    return {
      success: true,
      today: now.tanggalIso,
      bulanTahun: targetBulan,
      pengaturan,
      pegawai: user.role === "Admin" ? pegawai : [],
      stats,
      myToday,
    };
  } catch (err) {
    return {
      success: false,
      message:
        "Error memuat data: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}

async function generateNextTransaksiIdFromDb(
  kodeTanggal: string
): Promise<string> {
  const prefix = `PRS-${kodeTanggal}-`;
  const existing = await db
    .select({ idTransaksi: transaksiPresensi.idTransaksi })
    .from(transaksiPresensi)
    .where(like(transaksiPresensi.idTransaksi, `${prefix}%`));

  let maxNum = 0;
  for (const row of existing) {
    const suffix = row.idTransaksi.slice(prefix.length);
    const num = parseInt(suffix, 10);
    if (!Number.isNaN(num) && num > maxNum) maxNum = num;
  }
  return `${prefix}${String(maxNum + 1).padStart(4, "0")}`;
}

export async function simpanPresensiAction(input: {
  idPegawai?: string;
  tanggal?: string;
  status: string;
  catatan?: string;
  lampiranUrl?: string | null;
}) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return {
        success: false,
        authError: true,
        message: "Sesi berakhir. Silakan login kembali.",
      };
    }

    const now = getNowJakartaInfo();
    let targetPegId = String(input.idPegawai || user.id_pegawai);
    let targetTgl = String(input.tanggal || now.tanggalIso);
    const targetStatus = String(input.status || "H").toUpperCase();
    const targetCatatan = String(input.catatan || "").trim();

    if (
      targetStatus !== "H" &&
      targetStatus !== "S" &&
      targetStatus !== "I" &&
      targetStatus !== "A"
    ) {
      return { success: false, message: "Status kehadiran tidak valid." };
    }

    let metode = "Admin";
    if (user.role !== "Admin") {
      targetPegId = user.id_pegawai;
      targetTgl = now.tanggalIso;
      metode = "Mandiri";
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetTgl)) {
      return { success: false, message: "Format tanggal tidak valid." };
    }

    const bulanTahun = targetTgl.slice(0, 7);

    const [pegRow] = await db
      .select({ namaLengkap: masterPegawai.namaLengkap })
      .from(masterPegawai)
      .where(eq(masterPegawai.idPegawai, targetPegId))
      .limit(1);

    const namaLengkap = pegRow?.namaLengkap ?? user.nama_lengkap;

    const [existing] = await db
      .select()
      .from(transaksiPresensi)
      .where(
        and(
          eq(transaksiPresensi.tanggal, targetTgl),
          eq(transaksiPresensi.idPegawai, targetPegId)
        )
      )
      .limit(1);

    let saved: typeof transaksiPresensi.$inferSelect;

    if (existing) {
      const nextLampiran =
        input.lampiranUrl !== undefined
          ? input.lampiranUrl
          : existing.lampiranUrl;

      const [updated] = await db
        .update(transaksiPresensi)
        .set({
          bulanTahun,
          namaLengkap,
          status: targetStatus,
          catatan: targetCatatan,
          metodeInput: metode,
          lampiranUrl: nextLampiran,
          timestampLabel: now.timestamp,
          updatedAt: new Date(),
        })
        .where(eq(transaksiPresensi.idTransaksi, existing.idTransaksi))
        .returning();
      saved = updated;
    } else {
      const kodeTanggal = targetTgl.replace(/-/g, "");
      let inserted: typeof transaksiPresensi.$inferSelect | null = null;

      for (let attempt = 0; attempt < 3; attempt++) {
        const newId = await generateNextTransaksiIdFromDb(kodeTanggal);
        try {
          const [row] = await db
            .insert(transaksiPresensi)
            .values({
              idTransaksi: newId,
              tanggal: targetTgl,
              bulanTahun,
              idPegawai: targetPegId,
              namaLengkap,
              status: targetStatus,
              catatan: targetCatatan,
              metodeInput: metode,
              lampiranUrl: input.lampiranUrl ?? null,
              timestampLabel: now.timestamp,
            })
            .returning();
          inserted = row;
          break;
        } catch (insertErr) {
          if (attempt === 2) throw insertErr;
        }
      }

      if (!inserted) {
        throw new Error("Gagal membuat ID transaksi presensi.");
      }
      saved = inserted;
    }

    const record = mapPresensiRow(saved);

    // Backup asinkron ke Google Sheets via Apps Script Bridge (non-blocking)
    void backupToSheetViaGasBridge("backup_presensi", { ...record });

    return {
      success: true,
      message: "Presensi berhasil disimpan.",
      record,
    };
  } catch (err) {
    return {
      success: false,
      message:
        "Gagal menyimpan presensi: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}

export async function getRiwayatPresensiAction(params: {
  filterBulan?: string;
  keyword?: string;
  limit?: number;
  offset?: number;
}) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return {
        success: false,
        authError: true,
        message: "Sesi berakhir. Silakan login kembali.",
      };
    }

    const lim = Math.min(Math.max(Number(params.limit) || 15, 1), 100);
    const off = Math.max(Number(params.offset) || 0, 0);
    const fBulan = String(params.filterBulan || "").trim();
    const kw = String(params.keyword || "").trim();

    const conditions = [];
    if (user.role !== "Admin") {
      conditions.push(eq(transaksiPresensi.idPegawai, user.id_pegawai));
    }
    if (fBulan) {
      conditions.push(eq(transaksiPresensi.bulanTahun, fBulan));
    }
    if (kw) {
      const pattern = `%${kw}%`;
      conditions.push(
        or(
          ilike(transaksiPresensi.namaLengkap, pattern),
          ilike(transaksiPresensi.status, pattern),
          ilike(transaksiPresensi.catatan, pattern),
          ilike(transaksiPresensi.tanggal, pattern)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select()
        .from(transaksiPresensi)
        .where(whereClause)
        .orderBy(
          desc(transaksiPresensi.tanggal),
          desc(transaksiPresensi.updatedAt)
        )
        .limit(lim)
        .offset(off),
      db.select({ total: count() }).from(transaksiPresensi).where(whereClause),
    ]);

    const totalNum = Number(total);
    return {
      success: true,
      items: rows.map(mapPresensiRow),
      total: totalNum,
      hasMore: off + rows.length < totalNum,
    };
  } catch (err) {
    return {
      success: false,
      message:
        "Error memuat riwayat: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}

export async function updateStatusPresensiAction(input: {
  idTransaksi: string;
  status: string;
  catatan?: string;
}) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return {
        success: false,
        authError: true,
        message: "Sesi berakhir. Silakan login kembali.",
      };
    }
    if (user.role !== "Admin") {
      return {
        success: false,
        message: "Akses ditolak. Hanya Admin yang dapat mengubah status riwayat.",
      };
    }

    const idTrx = String(input.idTransaksi || "").trim();
    const targetStatus = String(input.status || "").toUpperCase();
    const targetCatatan = String(input.catatan ?? "").trim();

    if (!idTrx) {
      return { success: false, message: "ID transaksi tidak valid." };
    }
    if (
      targetStatus !== "H" &&
      targetStatus !== "S" &&
      targetStatus !== "I" &&
      targetStatus !== "A"
    ) {
      return { success: false, message: "Status kehadiran tidak valid." };
    }

    const now = getNowJakartaInfo();
    const [updated] = await db
      .update(transaksiPresensi)
      .set({
        status: targetStatus,
        catatan: targetCatatan,
        metodeInput: "Admin",
        timestampLabel: now.timestamp,
        updatedAt: new Date(),
      })
      .where(eq(transaksiPresensi.idTransaksi, idTrx))
      .returning();

    if (!updated) {
      return { success: false, message: "Data presensi tidak ditemukan." };
    }

    const record = mapPresensiRow(updated);
    void backupToSheetViaGasBridge("backup_presensi", { ...record });

    return {
      success: true,
      message: "Status presensi berhasil diperbarui.",
      record,
    };
  } catch (err) {
    return {
      success: false,
      message:
        "Gagal memperbarui status: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}

export async function hapusPresensiAction(idTransaksi: string) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return {
        success: false,
        authError: true,
        message: "Sesi berakhir. Silakan login kembali.",
      };
    }
    if (user.role !== "Admin") {
      return {
        success: false,
        message: "Akses ditolak. Hanya Admin yang dapat menghapus data presensi.",
      };
    }

    const idTrx = String(idTransaksi || "").trim();
    if (!idTrx) {
      return { success: false, message: "ID transaksi tidak valid." };
    }

    const [deleted] = await db
      .delete(transaksiPresensi)
      .where(eq(transaksiPresensi.idTransaksi, idTrx))
      .returning({ idTransaksi: transaksiPresensi.idTransaksi });

    if (!deleted) {
      return { success: false, message: "Data presensi tidak ditemukan." };
    }

    void backupToSheetViaGasBridge("delete_presensi", { id_transaksi: idTrx });

    return {
      success: true,
      message: "Data presensi berhasil dihapus.",
    };
  } catch (err) {
    return {
      success: false,
      message:
        "Gagal menghapus data: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}
