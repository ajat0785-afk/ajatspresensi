"use server";

import { asc } from "drizzle-orm";
import { db } from "@/db";
import { masterPegawai } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import {
  cleanId,
  clearSessionCookie,
  getSessionUser,
  hashPin,
  setSessionCookie,
} from "@/lib/auth";
import type { SessionUser, UserRole } from "@/types/presensi";

export async function loginPegawaiAction(identifier: string, pin: string) {
  try {
    const idInput = cleanId(identifier);
    const pinInput = String(pin || "").trim();
    if (!idInput || !pinInput) {
      return {
        success: false,
        message: "ID Pegawai/NIP dan PIN wajib diisi.",
      };
    }

    await ensureDatabaseSeeded();

    const rows = await db
      .select()
      .from(masterPegawai)
      .orderBy(asc(masterPegawai.no));

    if (rows.length === 0) {
      return {
        success: false,
        message: "Database pegawai belum terisi.",
      };
    }

    const pinHash = hashPin(pinInput);
    let matched: SessionUser | null = null;

    for (const r of rows) {
      const idPeg = cleanId(r.idPegawai);
      const nipPeg = cleanId(r.nip);
      if (r.statusAktif.toLowerCase() !== "aktif") continue;

      if (idPeg === idInput || (nipPeg !== "-" && nipPeg === idInput)) {
        if (r.pinHash === pinHash) {
          matched = {
            id_pegawai: r.idPegawai,
            no: r.no,
            nama_lengkap: r.namaLengkap,
            nip: r.nip,
            pangkat: r.pangkat,
            guru_kelas_mapel: r.guruKelasMapel,
            golongan: r.golongan,
            role: (r.role === "Admin" ? "Admin" : "Guru") as UserRole,
          };
        }
        break;
      }
    }

    if (!matched) {
      return {
        success: false,
        message: "ID Pegawai/NIP atau PIN tidak sesuai.",
      };
    }

    await setSessionCookie(matched);
    return { success: true, user: matched };
  } catch (err) {
    return {
      success: false,
      message:
        "Error login: " + (err instanceof Error ? err.message : String(err)),
    };
  }
}

export async function logoutPegawaiAction() {
  try {
    await clearSessionCookie();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getCurrentUserAction(): Promise<SessionUser | null> {
  return getSessionUser();
}
