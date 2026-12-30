"use server";

import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { masterPegawai, pengaturanSekolah, transaksiPresensi } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { getNowJakartaInfo } from "@/lib/date";
import { buildFormalHtml } from "@/lib/export-html";
import { getPengaturanSekolah } from "@/lib/settings";
import type { RekapResponse, RekapRow } from "@/types/presensi";

export async function getRekapBulananDataAction(
  bulanTahun?: string
): Promise<RekapResponse> {
  try {
    const user = await getSessionUser();
    if (!user) {
      return { success: false, authError: true, message: "Sesi berakhir." };
    }
    if (user.role !== "Admin") {
      return { success: false, message: "Akses ditolak." };
    }

    const targetBulan = String(bulanTahun || getNowJakartaInfo().bulanTahun);

    const [pRows, tRows, pengaturan] = await Promise.all([
      db.select().from(masterPegawai).orderBy(asc(masterPegawai.no)),
      db
        .select()
        .from(transaksiPresensi)
        .where(eq(transaksiPresensi.bulanTahun, targetBulan)),
      getPengaturanSekolah(),
    ]);

    const statusMap: Record<string, Record<number, string>> = {};
    for (const tr of tRows) {
      const parts = tr.tanggal.split("-");
      if (parts.length === 3) {
        const day = parseInt(parts[2], 10);
        if (!statusMap[tr.idPegawai]) statusMap[tr.idPegawai] = {};
        statusMap[tr.idPegawai][day] = tr.status;
      }
    }

    const matrix: RekapRow[] = [];
    for (const p of pRows) {
      if (p.statusAktif.toLowerCase() !== "aktif") continue;
      const days: Record<number, string> = {};
      let sCount = 0;
      let iCount = 0;
      let aCount = 0;
      let hCount = 0;
      const pegMap = statusMap[p.idPegawai] || {};

      for (let d = 1; d <= 31; d++) {
        const val = pegMap[d] || "";
        days[d] = val;
        if (val === "S") sCount++;
        else if (val === "I") iCount++;
        else if (val === "A") aCount++;
        else if (val === "H") hCount++;
      }

      matrix.push({
        id_pegawai: p.idPegawai,
        no: p.no,
        nama_lengkap: p.namaLengkap,
        nip: p.nip,
        pangkat: p.pangkat,
        guru_kelas_mapel: p.guruKelasMapel,
        golongan: p.golongan,
        days,
        S: sCount,
        I: iCount,
        A: aCount,
        H: hCount,
        jml: sCount + iCount + aCount,
      });
    }

    return {
      success: true,
      bulanTahun: targetBulan,
      pengaturan,
      rows: matrix,
    };
  } catch (err) {
    return {
      success: false,
      message:
        "Gagal menyusun rekap: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}

export async function simpanTitimangsaTempatAction(tempat: string) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return { success: false, authError: true, message: "Sesi berakhir." };
    }
    if (user.role !== "Admin") {
      return { success: false, message: "Akses ditolak." };
    }

    const cleanTempat = String(tempat || "").trim();
    if (!cleanTempat) {
      return { success: false, message: "Nama tempat titimangsa wajib diisi." };
    }

    await db
      .insert(pengaturanSekolah)
      .values({ kunci: "Titimangsa_Tempat", nilai: cleanTempat })
      .onConflictDoUpdate({
        target: pengaturanSekolah.kunci,
        set: { nilai: cleanTempat },
      });

    return {
      success: true,
      tempat: cleanTempat,
      message: "Nama tempat titimangsa disimpan ke database.",
    };
  } catch (err) {
    return {
      success: false,
      message:
        "Gagal menyimpan titimangsa: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}

export async function exportRekapWordAction(
  bulanTahun?: string,
  titimangsa?: string
) {
  try {
    const rekap = await getRekapBulananDataAction(bulanTahun);
    if (!rekap.success || !rekap.rows || !rekap.pengaturan || !rekap.bulanTahun) {
      return {
        success: false,
        message: rekap.message || "Gagal menyusun rekap Word.",
      };
    }

    const html = buildFormalHtml({
      bulanTahun: rekap.bulanTahun,
      pengaturan: rekap.pengaturan,
      rows: rekap.rows,
      titimangsa,
    });
    const fileName = `Daftar_Hadir_${rekap.bulanTahun}_SDN2_Cimarel.doc`;
    return {
      success: true,
      fileName,
      mimeType: "application/msword",
      base64: Buffer.from(html, "utf8").toString("base64"),
    };
  } catch (err) {
    return {
      success: false,
      message:
        "Gagal export Word: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
}
