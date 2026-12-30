export type UserRole = "Admin" | "Guru";

export interface SessionUser {
  id_pegawai: string;
  no: number;
  nama_lengkap: string;
  nip: string;
  pangkat: string;
  guru_kelas_mapel: string;
  golongan: string;
  role: UserRole;
}

export interface PegawaiItem {
  id_pegawai: string;
  no: number;
  nama_lengkap: string;
  nip: string;
  pangkat: string;
  guru_kelas_mapel: string;
  golongan: string;
  status_aktif: string;
  role: UserRole;
}

export interface PresensiRecord {
  id_transaksi: string;
  tanggal: string;
  bulan_tahun: string;
  id_pegawai: string;
  nama_lengkap: string;
  status: "H" | "S" | "I" | "A";
  catatan: string;
  metode_input: string;
  lampiran_url: string | null;
  timestamp: string;
}

export interface StatsSummary {
  total: number;
  H: number;
  S: number;
  I: number;
  A: number;
}

export interface PengaturanMap {
  Nama_Sekolah: string;
  Instansi: string;
  Nama_Kepsek: string;
  NIP_Kepsek: string;
  Titimangsa_Tempat: string;
  [key: string]: string;
}

export interface RekapRow {
  id_pegawai: string;
  no: number;
  nama_lengkap: string;
  nip: string;
  pangkat: string;
  guru_kelas_mapel: string;
  golongan: string;
  days: Record<number, string>;
  S: number;
  I: number;
  A: number;
  H: number;
  jml: number;
}

export interface RekapResponse {
  success: boolean;
  authError?: boolean;
  message?: string;
  bulanTahun?: string;
  pengaturan?: PengaturanMap;
  rows?: RekapRow[];
}
