import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatBulanIndo } from "@/lib/date";
import type { PengaturanMap, RekapRow } from "@/types/presensi";

export function downloadRekapPdf(params: {
  bulanTahun: string;
  pengaturan: PengaturanMap;
  rows: RekapRow[];
}): string {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const blnLabel = formatBulanIndo(params.bulanTahun);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("DAFTAR HADIR GURU DAN KARYAWAN", 148.5, 13, { align: "center" });
  doc.setFontSize(11);
  doc.text(params.pengaturan.Nama_Sekolah, 148.5, 18.5, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`Bulan/Tahun: ${blnLabel}`, 10, 25);
  doc.text(
    "Keterangan: • = Hadir | S = Sakit | I = Izin | A = Alpa/Tanpa Keterangan",
    10,
    29.5
  );

  const headRow: string[] = [
    "No",
    "Nama & NIP Pegawai",
    "Pangkat",
    "Kelas/Mapel",
    "Gol",
  ];
  for (let d = 1; d <= 31; d++) headRow.push(String(d));
  headRow.push("S", "I", "A", "Jml");

  const bodyRows = params.rows.map((r) => {
    const row: string[] = [
      String(r.no),
      `${r.nama_lengkap}\nNIP: ${r.nip}`,
      r.pangkat,
      r.guru_kelas_mapel,
      r.golongan,
    ];
    for (let d = 1; d <= 31; d++) {
      const st = r.days[d] || "";
      row.push(st === "H" ? "•" : st);
    }
    row.push(String(r.S), String(r.I), String(r.A), String(r.jml));
    return row;
  });

  autoTable(doc, {
    startY: 32,
    head: [headRow],
    body: bodyRows,
    margin: { left: 8, right: 8 },
    theme: "grid",
    styles: {
      fontSize: 6.5,
      cellPadding: 1,
      textColor: [0, 0, 0],
      lineColor: [0, 0, 0],
      lineWidth: 0.15,
      halign: "center",
      valign: "middle",
    },
    headStyles: {
      fillColor: [238, 240, 243],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      fontSize: 6.5,
    },
    columnStyles: {
      0: { cellWidth: 6 },
      1: { cellWidth: 42, halign: "left" },
      2: { cellWidth: 16 },
      3: { cellWidth: 22 },
      4: { cellWidth: 10 },
    },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
      ?.finalY ?? 155;
  const signY = Math.min(finalY + 8, 178);

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text("Catatan:", 10, signY);
  doc.setFont("helvetica", "normal");
  doc.text(params.pengaturan.Instansi, 10, signY + 11);
  doc.text(params.pengaturan.Nama_Sekolah, 10, signY + 15.5);

  const rightX = 205;
  doc.text("Kepala Sekolah,", rightX, signY);
  doc.setFont("helvetica", "bold");
  doc.text(params.pengaturan.Nama_Kepsek, rightX, signY + 16);
  doc.setFont("helvetica", "normal");
  doc.text(`NIP: ${params.pengaturan.NIP_Kepsek}`, rightX, signY + 20.5);

  const fileName = `Daftar_Hadir_${params.bulanTahun}_SDN2_Cimarel.pdf`;
  doc.save(fileName);
  return fileName;
}
