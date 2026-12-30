import crypto from "crypto";
import { count } from "drizzle-orm";
import { db } from "./index";
import { masterPegawai, pengaturanSekolah } from "./schema";

export function hashPinHex(plainText: string): string {
  return crypto.createHash("sha256").update(String(plainText), "utf8").digest("hex");
}

const SEED_PEGAWAI = [
  {
    idPegawai: "PEG-001",
    no: 1,
    namaLengkap: "TEDI PRIATNA, S.Pd.",
    nip: "197307252007011010",
    pangkat: "Pembina",
    guruKelasMapel: "Kepala Sekolah",
    golongan: "IV/b",
    statusAktif: "Aktif",
    role: "Admin",
  },
  {
    idPegawai: "PEG-002",
    no: 2,
    namaLengkap: "Patimah, S.Pd.",
    nip: "19910612 202221 2 029",
    pangkat: "PPPK",
    guruKelasMapel: "Gurlas 1 & 2",
    golongan: "IX",
    statusAktif: "Aktif",
    role: "Guru",
  },
  {
    idPegawai: "PEG-003",
    no: 3,
    namaLengkap: "Muhamad Yamin, S.Pd.",
    nip: "19880109 202221 1 021",
    pangkat: "PPPK",
    guruKelasMapel: "Gurlas 5",
    golongan: "IX",
    statusAktif: "Aktif",
    role: "Guru",
  },
  {
    idPegawai: "PEG-004",
    no: 4,
    namaLengkap: "Ahmad Gunawan, S.Pd.",
    nip: "19780212 202221 1008",
    pangkat: "PPPK",
    guruKelasMapel: "Gurlas 3",
    golongan: "IX",
    statusAktif: "Aktif",
    role: "Guru",
  },
  {
    idPegawai: "PEG-005",
    no: 5,
    namaLengkap: "Irpan Hidayat, S.Pd.",
    nip: "19890209202521 1071",
    pangkat: "PPPKPW",
    guruKelasMapel: "Gurlas 6",
    golongan: "IX",
    statusAktif: "Aktif",
    role: "Guru",
  },
  {
    idPegawai: "PEG-006",
    no: 6,
    namaLengkap: "Ajat Sudrajat, S.Pd.I.",
    nip: "19831110202321 1004",
    pangkat: "PPPK",
    guruKelasMapel: "GPAI 1,2,4,5,6",
    golongan: "IX",
    statusAktif: "Aktif",
    role: "Admin",
  },
  {
    idPegawai: "PEG-007",
    no: 7,
    namaLengkap: "Yuyun Yuningsih, S.Pd.I.",
    nip: "1985041720251 2 052",
    pangkat: "PPPKPW",
    guruKelasMapel: "GPAI & kls 3",
    golongan: "IX",
    statusAktif: "Aktif",
    role: "Guru",
  },
  {
    idPegawai: "PEG-008",
    no: 8,
    namaLengkap: "Indriyani",
    nip: "-",
    pangkat: "Honorer",
    guruKelasMapel: "Gurlas 4",
    golongan: "-",
    statusAktif: "Aktif",
    role: "Guru",
  },
  {
    idPegawai: "PEG-009",
    no: 9,
    namaLengkap: "Abdul Pakih",
    nip: "-",
    pangkat: "Honorer",
    guruKelasMapel: "GPJOK 1-6",
    golongan: "-",
    statusAktif: "Aktif",
    role: "Guru",
  },
  {
    idPegawai: "PEG-010",
    no: 10,
    namaLengkap: "Siti Aisah",
    nip: "-",
    pangkat: "Honorer",
    guruKelasMapel: "Penjaga",
    golongan: "-",
    statusAktif: "Aktif",
    role: "Guru",
  },
];

const SEED_PENGATURAN = [
  { kunci: "Nama_Sekolah", nilai: "SD NEGERI 2 CIMAREL" },
  {
    kunci: "Instansi",
    nilai: "PEMERINTAH KABUPATEN BANDUNG BARAT / DINAS PENDIDIKAN",
  },
  { kunci: "Nama_Kepsek", nilai: "TEDI PRIATNA, S.Pd." },
  { kunci: "NIP_Kepsek", nilai: "197307252007011010" },
  { kunci: "Titimangsa_Tempat", nilai: "Cimarel" },
];

export async function ensureDatabaseSeeded(): Promise<void> {
  const defaultHash = hashPinHex("123456");

  const [{ total: pegawaiCount }] = await db
    .select({ total: count() })
    .from(masterPegawai);

  if (Number(pegawaiCount) === 0) {
    await db
      .insert(masterPegawai)
      .values(
        SEED_PEGAWAI.map((p) => ({
          ...p,
          pinHash: defaultHash,
        }))
      )
      .onConflictDoNothing();
  }

  const [{ total: settingCount }] = await db
    .select({ total: count() })
    .from(pengaturanSekolah);

  if (Number(settingCount) === 0) {
    await db
      .insert(pengaturanSekolah)
      .values(SEED_PENGATURAN)
      .onConflictDoNothing();
  }
}
