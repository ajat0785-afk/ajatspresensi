import { formatBulanIndo } from "@/lib/date";
import { getMonthDayInfos } from "@/lib/holidays";
import type { PengaturanMap, RekapRow } from "@/types/presensi";

function esc(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildFormalHtml(params: {
  bulanTahun: string;
  pengaturan: PengaturanMap;
  rows: RekapRow[];
  titimangsa?: string;
}): string {
  const p = params.pengaturan;
  const blnLabel = formatBulanIndo(params.bulanTahun);
  const dayInfos = getMonthDayInfos(params.bulanTahun);
  const titimangsaText = String(params.titimangsa || "").trim();

  let totalS = 0;
  let totalI = 0;
  let totalA = 0;
  let totalJml = 0;

  let html = '<html><head><meta charset="utf-8"><style>';
  html += "@page { size: landscape; margin: 35mm 10mm 10mm 10mm; }";
  html +=
    "body { font-family: Arial, sans-serif; color: #0f172a; font-size: 9px; line-height: 1.35; }";
  html += "h2 { margin: 0 0 2px 0; text-align: center; font-size: 13px; }";
  html += "h3 { margin: 0 0 8px 0; text-align: center; font-size: 11px; }";
  html +=
    "table.data { width: 100%; border-collapse: collapse; margin-top: 6px; table-layout: fixed; }";
  html +=
    "table.data th, table.data td { border: 1px solid #334155; padding: 4px 2px; text-align: center; vertical-align: middle; }";
  html +=
    "table.data td.left, table.data th.left { text-align: left; padding-left: 5px; padding-right: 4px; }";
  html += "table.data th { background-color: #f1f5f9; font-weight: bold; }";
  html += ".meta { margin-top: 4px; font-size: 9.5px; line-height: 1.5; }";
  html += ".wknd { background-color: #fecaca; color: #991b1b; }";
  html += ".natl { background-color: #fca5a5; color: #7f1d1d; }";
  html += ".inact { background-color: #e2e8f0; color: #94a3b8; }";
  html += ".tot { background-color: #f1f5f9; font-weight: bold; }";
  html += ".sign { width: 100%; border: none; margin-top: 18px; }";
  html +=
    ".sign td { border: none; text-align: left; font-size: 10px; vertical-align: top; padding: 0; }";
  html += "</style></head><body>";
  html += "<h2>DAFTAR HADIR GURU DAN KARYAWAN</h2>";
  html += "<h3>" + esc(p.Nama_Sekolah) + "</h3>";
  html +=
    '<div class="meta"><strong>Bulan/Tahun:</strong> ' +
    esc(blnLabel) +
    "<br>";
  html +=
    "Keterangan: &#10003; = Hadir | S = Sakit | I = Izin | A = Alpa / Tanpa Keterangan | Kolom Merah = Hari Libur</div>";
  html += '<table class="data"><thead><tr>';
  html += '<th style="width:24px;">No</th>';
  html += '<th class="left" style="width:165px;">Nama dan NIP Pegawai</th>';
  html += '<th style="width:58px;">Pangkat</th>';
  html += '<th style="width:78px;">Kelas/Mapel</th>';
  html += '<th style="width:32px;">Gol</th>';

  for (const info of dayInfos) {
    const cls = !info.isValidDay
      ? ' class="inact"'
      : info.isNationalHoliday
        ? ' class="natl"'
        : info.isWeekend
          ? ' class="wknd"'
          : "";
    html += `<th${cls}>${info.day}</th>`;
  }

  html += '<th style="width:24px;">S</th>';
  html += '<th style="width:24px;">I</th>';
  html += '<th style="width:24px;">A</th>';
  html += '<th style="width:28px;">Jml</th>';
  html += "</tr></thead><tbody>";

  for (const r of params.rows) {
    totalS += r.S;
    totalI += r.I;
    totalA += r.A;
    totalJml += r.jml;

    html += "<tr>";
    html += "<td>" + esc(r.no) + "</td>";
    html +=
      '<td class="left"><strong>' +
      esc(r.nama_lengkap) +
      "</strong><br>NIP: " +
      esc(r.nip) +
      "</td>";
    html += "<td>" + esc(r.pangkat) + "</td>";
    html += "<td>" + esc(r.guru_kelas_mapel) + "</td>";
    html += "<td>" + esc(r.golongan) + "</td>";

    for (const info of dayInfos) {
      const st = r.days[info.day] || "";
      const cls = !info.isValidDay
        ? ' class="inact"'
        : info.isNationalHoliday
          ? ' class="natl"'
          : info.isWeekend
            ? ' class="wknd"'
            : "";
      const cellContent = st === "H" ? "&#10003;" : esc(st);
      html += `<td${cls}>${cellContent}</td>`;
    }

    html +=
      "<td>" +
      r.S +
      "</td><td>" +
      r.I +
      "</td><td>" +
      r.A +
      "</td><td><strong>" +
      r.jml +
      "</strong></td>";
    html += "</tr>";
  }

  html += '<tr class="tot">';
  html +=
    '<td colspan="36" style="text-align:right;padding-right:8px;">TOTAL REKAP BULAN INI</td>';
  html += `<td>${totalS}</td><td>${totalI}</td><td>${totalA}</td><td>${totalJml}</td>`;
  html += "</tr>";

  html += "</tbody></table>";
  html += '<table class="sign"><tr>';
  html += '<td style="width:68%;"><strong>Catatan:</strong></td>';
  html +=
    '<td style="width:32%;">' +
    (titimangsaText ? esc(titimangsaText) + "<br>" : "") +
    "Kepala Sekolah,<br><br><br><br><strong><u>" +
    esc(p.Nama_Kepsek) +
    "</u></strong><br>NIP: " +
    esc(p.NIP_Kepsek) +
    "</td>";
  html += "</tr></table>";
  html += "</body></html>";
  return html;
}
