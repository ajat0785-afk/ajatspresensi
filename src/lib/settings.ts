import { db } from "@/db";
import { pengaturanSekolah } from "@/db/schema";
import type { PengaturanMap } from "@/types/presensi";

export async function getPengaturanSekolah(): Promise<PengaturanMap> {
  const def: PengaturanMap = {
    Nama_Sekolah: "SD NEGERI 2 CIMAREL",
    Instansi: "PEMERINTAH KABUPATEN BANDUNG BARAT / DINAS PENDIDIKAN",
    Nama_Kepsek: "TEDI PRIATNA, S.Pd.",
    NIP_Kepsek: "197307252007011010",
    Titimangsa_Tempat: "Cimarel",
  };

  try {
    const rows = await db.select().from(pengaturanSekolah);
    for (const row of rows) {
      if (row.kunci) {
        def[row.kunci] = row.nilai;
      }
    }
  } catch {
    // Fallback aman ke default jika query gagal
  }

  return def;
}
