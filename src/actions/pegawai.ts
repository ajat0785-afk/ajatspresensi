"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { masterPegawai } from "@/db/schema";
import { getSessionUser, hashPin } from "@/lib/auth";
import { backupToSheetViaGasBridge } from "@/lib/gas-bridge";

export interface SimpanPegawaiPayload {
  id_pegawai?: string;
  nama_lengkap: string;
  nip?: string;
  pangkat?: string;
  guru_kelas_mapel?: string;
  golongan?: string;
  status_aktif?: string;
  role?: string;
  pin_baru?: string;
}

export async function simpanPegawaiAction(payload: SimpanPegawaiPayload) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return { success: false, authError: true, message: "Sesi berakhir." };
    }
    if (user.role !== "Admin") {
      return { success: false, message: "Akses ditolak." };
    }

    const idPeg = String(payload.id_pegawai || "").trim();
    const nama = String(payload.nama_lengkap || "").trim();
    const nip = String(payload.nip || "-").trim() || "-";
    const pangkat = String(payload.pangkat || "-").trim() || "-";
    const mapel = String(payload.guru_kelas_mapel || "-").trim() || "-";
    const gol = String(payload.golongan || "-").trim() || "-";
    const aktif = payload.status_aktif === "Nonaktif" ? "Nonaktif" : "Aktif";
    const role = payload.role === "Admin" ? "Admin" : "Guru";
    const resetPin = String(payload.pin_baru || "").trim();

    if (!nama) {
      return { success: false, message: "Nama lengkap wajib diisi." };
    }

    let savedRow: typeof masterPegawai.$inferSelect | null = null;

    if (idPeg) {
      const [existing] = await db
        .select()
        .from(masterPegawai)
        .where(eq(masterPegawai.idPegawai, idPeg))
        .limit(1);

      if (existing) {
        const [updated] = await db
          .update(masterPegawai)
          .set({
            namaLengkap: nama,
            nip,
            pangkat,
            guruKelasMapel: mapel,
            golongan: gol,
            statusAktif: aktif,
            role,
            pinHash: resetPin ? hashPin(resetPin) : existing.pinHash,
            updatedAt: new Date(),
          })
          .where(eq(masterPegawai.idPegawai, idPeg))
          .returning();
        savedRow = updated;
      }
    }

    if (!savedRow) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const rows = await db
          .select({
            idPegawai: masterPegawai.idPegawai,
            no: masterPegawai.no,
          })
          .from(masterPegawai);

        let maxNo = 0;
        let maxCode = 0;
        for (const r of rows) {
          if (r.no > maxNo) maxNo = r.no;
          if (r.idPegawai.startsWith("PEG-")) {
            const n = parseInt(r.idPegawai.slice(4), 10);
            if (!Number.isNaN(n) && n > maxCode) maxCode = n;
          }
        }

        const nextNo = maxNo + 1;
        const newId = `PEG-${String(Math.max(nextNo, maxCode + 1)).padStart(3, "0")}`;
        const pinHash = hashPin(resetPin || "123456");

        try {
          const [inserted] = await db
            .insert(masterPegawai)
            .values({
              idPegawai: newId,
              no: nextNo,
              namaLengkap: nama,
              nip,
              pangkat,
              guruKelasMapel: mapel,
              golongan: gol,
              statusAktif: aktif,
              role,
              pinHash,
            })
            .returning();
          savedRow = inserted;
          break;
        } catch (err) {
          if (attempt === 2) throw err;
        }
      }
    }

    if (savedRow) {
      void backupToSheetViaGasBridge("backup_pegawai", {
        id_pegawai: savedRow.idPegawai,
        no: savedRow.no,
        nama_lengkap: savedRow.namaLengkap,
        nip: savedRow.nip,
        pangkat: savedRow.pangkat,
        guru_kelas_mapel: savedRow.guruKelasMapel,
        golongan: savedRow.golongan,
        status_aktif: savedRow.statusAktif,
        role: savedRow.role,
        pin_hash: savedRow.pinHash,
      });
    }

    return { success: true, message: "Data pegawai berhasil disimpan." };
  } catch (err) {
    return {
      success: false,
      message:
        "Gagal menyimpan pegawai: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}
