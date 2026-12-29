export interface JakartaNowInfo {
  timestamp: string;
  tanggalIso: string;
  bulanTahun: string;
  kodeTanggal: string;
}

export function getNowJakartaInfo(dateInput?: Date): JakartaNowInfo {
  const now = dateInput ?? new Date();
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? "00";

  const year = get("year");
  const month = get("month");
  const day = get("day");
  const hour = get("hour") === "24" ? "00" : get("hour");
  const minute = get("minute");
  const second = get("second");

  return {
    timestamp: `${day}/${month}/${year} ${hour}:${minute}:${second}`,
    tanggalIso: `${year}-${month}-${day}`,
    bulanTahun: `${year}-${month}`,
    kodeTanggal: `${year}${month}${day}`,
  };
}

export function formatBulanIndo(bulanTahun: string): string {
  const names = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const parts = String(bulanTahun || "").split("-");
  if (parts.length !== 2) return bulanTahun;
  const idx = parseInt(parts[1], 10) - 1;
  return `${names[idx] ?? parts[1]} ${parts[0]}`;
}
