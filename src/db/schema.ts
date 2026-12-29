import {
  pgTable,
  varchar,
  integer,
  text,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const masterPegawai = pgTable("master_pegawai", {
  idPegawai: varchar("id_pegawai", { length: 32 }).primaryKey(),
  no: integer("no").notNull(),
  namaLengkap: text("nama_lengkap").notNull(),
  nip: text("nip").notNull().default("-"),
  pangkat: text("pangkat").notNull().default("-"),
  guruKelasMapel: text("guru_kelas_mapel").notNull().default("-"),
  golongan: text("golongan").notNull().default("-"),
  statusAktif: varchar("status_aktif", { length: 20 }).notNull().default("Aktif"),
  role: varchar("role", { length: 20 }).notNull().default("Guru"),
  pinHash: text("pin_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const transaksiPresensi = pgTable(
  "transaksi_presensi",
  {
    idTransaksi: varchar("id_transaksi", { length: 40 }).primaryKey(),
    tanggal: varchar("tanggal", { length: 10 }).notNull(),
    bulanTahun: varchar("bulan_tahun", { length: 7 }).notNull(),
    idPegawai: varchar("id_pegawai", { length: 32 })
      .notNull()
      .references(() => masterPegawai.idPegawai),
    namaLengkap: text("nama_lengkap").notNull(),
    status: varchar("status", { length: 4 }).notNull(),
    catatan: text("catatan").notNull().default(""),
    metodeInput: varchar("metode_input", { length: 20 }).notNull(),
    lampiranUrl: text("lampiran_url"),
    timestampLabel: varchar("timestamp_label", { length: 32 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("transaksi_tanggal_pegawai_idx").on(
      table.tanggal,
      table.idPegawai
    ),
    index("transaksi_bulan_tahun_idx").on(table.bulanTahun),
    index("transaksi_tanggal_idx").on(table.tanggal),
  ]
);

export const pengaturanSekolah = pgTable("pengaturan_sekolah", {
  kunci: varchar("kunci", { length: 64 }).primaryKey(),
  nilai: text("nilai").notNull(),
});

export type MasterPegawaiRow = typeof masterPegawai.$inferSelect;
export type TransaksiPresensiRow = typeof transaksiPresensi.$inferSelect;
export type PengaturanSekolahRow = typeof pengaturanSekolah.$inferSelect;
