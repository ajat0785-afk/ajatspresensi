import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatBulanIndo } from "@/lib/date";
import { getMonthDayInfos } from "@/lib/holidays";
import type { PengaturanMap, RekapRow } from "@/types/presensi";

function drawCheckmark(
  doc: jsPDF,
  cx: number,
  cy: number,
  size = 1,
  lineWidth = 0.38
) {
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(lineWidth);
  doc.line(cx - 1.15 * size, cy + 0.05 * size, cx - 0.3 * size, cy + 0.9 * size);
  doc.line(cx - 0.3 * size, cy + 0.9 * size, cx + 1.25 * size, cy - 0.95 * size);
}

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
  const dayInfos = getMonthDayInfos(params.bulanTahun);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("DAFTAR HADIR GURU DAN KARYAWAN", 148.5, 13, { align: "center" });
  doc.setFontSize(11);
  doc.text(params.pengaturan.Nama_Sekolah, 148.5, 18.5, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`Bulan/Tahun: ${blnLabel}`, 8, 25);

  const legendPrefix = "Keterangan: ";
  const legendSuffix =
    "    = Hadir  |  S = Sakit  |  I = Izin  |  A = Alpa / Tanpa Keterangan  |  Kolom Berwarna = Hari Libur";
  doc.text(legendPrefix, 8, 29.8);
  const prefixW = doc.getTextWidth(legendPrefix);
  drawCheckmark(doc, 8 + prefixW + 1.8, 28.9, 0.95, 0.35);
  doc.text(legendSuffix, 8 + prefixW + 2.6, 29.8);

  const headRow: string[] = [
    "No",
    "Nama & NIP Pegawai",
    "Pangkat",
    "Kelas/Mapel",
    "Gol",
  ];
  for (let d = 1; d <= 31; d++) headRow.push(String(d));
  headRow.push("S", "I", "A", "Jml");

  const hadirMatrix: boolean[][] = [];
  let totalS = 0;
  let totalI = 0;
  let totalA = 0;
  let totalJml = 0;

  const bodyRows: Array<
    Array<string | { content: string; colSpan?: number; styles?: Record<string, unknown> }>
  > = params.rows.map((r) => {
    const rowHadir: boolean[] = [];
    const row: Array<string> = [
      String(r.no),
      `${r.nama_lengkap}\nNIP: ${r.nip}`,
      r.pangkat,
      r.guru_kelas_mapel,
      r.golongan,
    ];
    for (let d = 1; d <= 31; d++) {
      const st = r.days[d] || "";
      const isHadir = st === "H";
      rowHadir.push(isHadir);
      row.push(isHadir ? "" : st);
    }
    hadirMatrix.push(rowHadir);
    totalS += r.S;
    totalI += r.I;
    totalA += r.A;
    totalJml += r.jml;

    row.push(String(r.S), String(r.I), String(r.A), String(r.jml));
    return row;
  });

  // Baris Total Rekap Sebulan
  bodyRows.push([
    {
      content: "TOTAL REKAP BULAN INI",
      colSpan: 36,
      styles: {
        halign: "right",
        fontStyle: "bold",
        fillColor: [241, 245, 249],
      },
    },
    {
      content: String(totalS),
      styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
    },
    {
      content: String(totalI),
      styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
    },
    {
      content: String(totalA),
      styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
    },
    {
      content: String(totalJml),
      styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
    },
  ]);

  const dayColStyles: Record<number, { cellWidth: number }> = {};
  for (let c = 5; c <= 35; c++) {
    dayColStyles[c] = { cellWidth: 4.6 };
  }

  autoTable(doc, {
    startY: 32.5,
    head: [headRow],
    body: bodyRows,
    margin: { left: 8, right: 8 },
    theme: "grid",
    styles: {
      fontSize: 6.8,
      cellPadding: { top: 1.4, right: 0.9, bottom: 1.4, left: 0.9 },
      textColor: [15, 23, 42],
      lineColor: [71, 85, 105],
      lineWidth: 0.18,
      halign: "center",
      valign: "middle",
    },
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: "bold",
      fontSize: 6.8,
      halign: "center",
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: 7 },
      1: { cellWidth: 48, halign: "left" },
      2: { cellWidth: 18 },
      3: { cellWidth: 24 },
      4: { cellWidth: 10 },
      ...dayColStyles,
      36: { cellWidth: 7.6 },
      37: { cellWidth: 7.6 },
      38: { cellWidth: 7.6 },
      39: { cellWidth: 8.6 },
    },
    didParseCell: (data) => {
      const col = data.column.index;
      if (col >= 5 && col <= 35) {
        const info = dayInfos[col - 5];
        if (!info) return;
        const isTotalRow =
          data.section === "body" && data.row.index === params.rows.length;
        if (isTotalRow) return;

        if (!info.isValidDay) {
          data.cell.styles.fillColor = [226, 232, 240];
          data.cell.styles.textColor = [148, 163, 184];
        } else if (info.isNationalHoliday) {
          data.cell.styles.fillColor = [254, 226, 226];
          if (data.section === "head") {
            data.cell.styles.textColor = [153, 27, 27];
          }
        } else if (info.isWeekend) {
          data.cell.styles.fillColor = [255, 241, 242];
          if (data.section === "head") {
            data.cell.styles.textColor = [159, 18, 57];
          }
        }
      }
    },
    didDrawCell: (data) => {
      if (
        data.section === "body" &&
        data.row.index < params.rows.length &&
        data.column.index >= 5 &&
        data.column.index <= 35
      ) {
        if (hadirMatrix[data.row.index]?.[data.column.index - 5]) {
          const cx = data.cell.x + data.cell.width / 2;
          const cy = data.cell.y + data.cell.height / 2;
          drawCheckmark(doc, cx, cy, 0.9, 0.36);
        }
      }
    },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
      ?.finalY ?? 155;

  let signY = finalY + 9;
  if (signY > 180) {
    doc.addPage();
    signY = 20;
  }

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text("Catatan:", 8, signY);

  const rightX = 210;
  doc.setFont("helvetica", "normal");
  doc.text("Kepala Sekolah,", rightX, signY);
  doc.setFont("helvetica", "bold");
  doc.text(params.pengaturan.Nama_Kepsek, rightX, signY + 17);
  const kepsekW = doc.getTextWidth(params.pengaturan.Nama_Kepsek);
  doc.setLineWidth(0.25);
  doc.line(rightX, signY + 17.8, rightX + kepsekW, signY + 17.8);
  doc.setFont("helvetica", "normal");
  doc.text(`NIP: ${params.pengaturan.NIP_Kepsek}`, rightX, signY + 22);

  const fileName = `Daftar_Hadir_${params.bulanTahun}_SDN2_Cimarel.pdf`;
  doc.save(fileName);
  return fileName;
}
