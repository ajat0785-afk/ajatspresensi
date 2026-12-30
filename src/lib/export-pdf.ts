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
  titimangsa?: string;
}): string {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const blnLabel = formatBulanIndo(params.bulanTahun);
  const dayInfos = getMonthDayInfos(params.bulanTahun);
  const titimangsaText = String(params.titimangsa || "").trim();

  // Margin: Atas 3.5 cm (35 mm), Kiri/Kanan/Bawah 1 cm (10 mm)
  const leftMargin = 10;
  const topStart = 35;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("DAFTAR HADIR GURU DAN KARYAWAN", 148.5, topStart + 2, {
    align: "center",
  });
  doc.setFontSize(11);
  doc.text(params.pengaturan.Nama_Sekolah, 148.5, topStart + 7.5, {
    align: "center",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`Bulan/Tahun: ${blnLabel}`, leftMargin, topStart + 14);

  const legendPrefix = "Keterangan: ";
  const legendSuffix =
    "    = Hadir  |  S = Sakit  |  I = Izin  |  A = Alpa / Tanpa Keterangan  |  Kolom Merah = Hari Libur";
  doc.text(legendPrefix, leftMargin, topStart + 18.8);
  const prefixW = doc.getTextWidth(legendPrefix);
  drawCheckmark(doc, leftMargin + prefixW + 1.8, topStart + 17.9, 0.95, 0.35);
  doc.text(legendSuffix, leftMargin + prefixW + 2.6, topStart + 18.8);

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
    Array<
      | string
      | { content: string; colSpan?: number; styles?: Record<string, unknown> }
    >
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
    startY: topStart + 21.5,
    head: [headRow],
    body: bodyRows,
    margin: { top: 35, right: 10, bottom: 10, left: 10 },
    theme: "grid",
    styles: {
      fontSize: 6.7,
      cellPadding: { top: 1.3, right: 0.8, bottom: 1.3, left: 0.8 },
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
      fontSize: 6.7,
      halign: "center",
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: 6.5 },
      1: { cellWidth: 46, halign: "left" },
      2: { cellWidth: 17 },
      3: { cellWidth: 23 },
      4: { cellWidth: 9.5 },
      ...dayColStyles,
      36: { cellWidth: 7.8 },
      37: { cellWidth: 7.8 },
      38: { cellWidth: 7.8 },
      39: { cellWidth: 9.0 },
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
          data.cell.styles.fillColor = [252, 165, 165];
          if (data.section === "head") {
            data.cell.styles.textColor = [127, 29, 29];
          }
        } else if (info.isWeekend) {
          data.cell.styles.fillColor = [254, 202, 202];
          if (data.section === "head") {
            data.cell.styles.textColor = [153, 27, 27];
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
      ?.finalY ?? 150;

  let signY = finalY + 7.5;
  const neededSignHeight = titimangsaText ? 27 : 23;
  // Batas bawah 1 cm (210 - 10 = 200 mm)
  if (signY + neededSignHeight > 200) {
    doc.addPage();
    signY = 38;
  }

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text("Catatan:", leftMargin, signY);

  const rightX = 208;
  let cursorY = signY;
  doc.setFont("helvetica", "normal");
  if (titimangsaText) {
    doc.text(titimangsaText, rightX, cursorY);
    cursorY += 4.5;
  }
  doc.text("Kepala Sekolah,", rightX, cursorY);
  doc.setFont("helvetica", "bold");
  doc.text(params.pengaturan.Nama_Kepsek, rightX, cursorY + 16);
  const kepsekW = doc.getTextWidth(params.pengaturan.Nama_Kepsek);
  doc.setLineWidth(0.25);
  doc.line(rightX, cursorY + 16.8, rightX + kepsekW, cursorY + 16.8);
  doc.setFont("helvetica", "normal");
  doc.text(`NIP: ${params.pengaturan.NIP_Kepsek}`, rightX, cursorY + 21);

  const fileName = `Daftar_Hadir_${params.bulanTahun}_SDN2_Cimarel.pdf`;
  doc.save(fileName);
  return fileName;
}
