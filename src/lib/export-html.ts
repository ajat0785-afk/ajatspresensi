import { formatBulanIndo } from "@/lib/date";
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
}): string {
  const p = params.pengaturan;
  const blnLabel = formatBulanIndo(params.bulanTahun);

  let html = '<html><head><meta charset="utf-8"><style>';
  html += "@page { size: landscape; margin: 12mm; }";
  html += "body { font-family: Arial, sans-serif; color: #000; font-size: 9px; }";
  html += "h2, h3 { margin: 2px 0; text-align: center; }";
  html += "table { width: 100%; border-collapse: collapse; margin-top: 8px; }";
  html +=
    "th, td { border: 1px solid #000; padding: 3px 2px; text-align: center; }";
  html += "td.left { text-align: left; padding-left: 4px; }";
  html += "th { background-color: #f0f0f0; font-weight: bold; }";
  html += ".meta { margin-top: 6px; font-size: 10px; }";
  html += ".sign { width: 100%; border: none; margin-top: 18px; }";
  html +=
    ".sign td { border: none; text-align: left; font-size: 10px; vertical-align: top; }";
  html += "</style></head><body>";
  html += "<h2>DAFTAR HADIR GURU DAN KARYAWAN</h2>";
  html += "<h3>" + esc(p.Nama_Sekolah) + "</h3>";
  html +=
    '<div class="meta"><strong>Bulan/Tahun:</strong> ' +
    esc(blnLabel) +
    "<br>";
  html +=
    "Keterangan: S = Sakit | I = Izin | A = Alpa/Tanpa Keterangan</div>";
  html += "<table><thead><tr>";
  html +=
    "<th>No</th><th>Nama dan NIP Pegawai</th><th>Pangkat</th><th>Guru Kelas/Mapel</th><th>Golongan</th>";
  for (let d = 1; d <= 31; d++) {
    html += "<th>" + d + "</th>";
  }
  html += "<th>S</th><th>I</th><th>A</th><th>Jml</th>";
  html += "</tr></thead><tbody>";

  for (const r of params.rows) {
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
    for (let day = 1; day <= 31; day++) {
      const st = r.days[day] || "";
      html += "<td>" + (st === "H" ? "&bull;" : esc(st)) + "</td>";
    }
    html +=
      "<td>" +
      r.S +
      "</td><td>" +
      r.I +
      "</td><td>" +
      r.A +
      "</td><td>" +
      r.jml +
      "</td>";
    html += "</tr>";
  }

  html += "</tbody></table>";
  html += '<table class="sign"><tr>';
  html +=
    '<td style="width:65%;"><strong>Catatan:</strong><br><br><br>' +
    esc(p.Instansi) +
    "<br>" +
    esc(p.Nama_Sekolah) +
    "</td>";
  html +=
    '<td style="width:35%;">Kepala Sekolah,<br><br><br><br><strong><u>' +
    esc(p.Nama_Kepsek) +
    "</u></strong><br>NIP: " +
    esc(p.NIP_Kepsek) +
    "</td>";
  html += "</tr></table>";
  html += "</body></html>";
  return html;
}
