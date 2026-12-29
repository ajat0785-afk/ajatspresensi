export interface HolidayInfo {
  tanggal: string;
  dayOfWeek: number;
  dayName: string;
  isWeekend: boolean;
  isNationalHoliday: boolean;
  isHoliday: boolean;
  holidayName: string | null;
  label: string;
}

const DAY_NAMES_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

// Hari Libur Nasional Indonesia (2025 - 2030)
const INDONESIA_HOLIDAYS: Record<string, string> = {
  // 2025
  "2025-01-01": "Tahun Baru 2025 Masehi",
  "2025-01-27": "Isra Mikraj Nabi Muhammad SAW",
  "2025-01-29": "Tahun Baru Imlek 2576 Kongzili",
  "2025-03-29": "Hari Suci Nyepi (Tahun Baru Saka 1947)",
  "2025-03-31": "Hari Raya Idul Fitri 1446 H",
  "2025-04-01": "Hari Raya Idul Fitri 1446 H",
  "2025-04-18": "Wafat Yesus Kristus",
  "2025-04-20": "Kebangkitan Yesus Kristus (Paskah)",
  "2025-05-01": "Hari Buruh Internasional",
  "2025-05-12": "Hari Raya Waisak 2569 BE",
  "2025-05-29": "Kenaikan Yesus Kristus",
  "2025-06-01": "Hari Lahir Pancasila",
  "2025-06-06": "Hari Raya Idul Adha 1446 H",
  "2025-06-27": "Tahun Baru Islam 1447 H",
  "2025-08-17": "Hari Kemerdekaan Republik Indonesia",
  "2025-09-05": "Maulid Nabi Muhammad SAW",
  "2025-12-25": "Kelahiran Yesus Kristus (Natal)",

  // 2026
  "2026-01-01": "Tahun Baru 2026 Masehi",
  "2026-01-16": "Isra Mikraj Nabi Muhammad SAW",
  "2026-02-17": "Tahun Baru Imlek 2577 Kongzili",
  "2026-03-19": "Hari Suci Nyepi (Tahun Baru Saka 1948)",
  "2026-03-21": "Hari Raya Idul Fitri 1447 H",
  "2026-03-22": "Hari Raya Idul Fitri 1447 H",
  "2026-04-03": "Wafat Yesus Kristus",
  "2026-04-05": "Kebangkitan Yesus Kristus (Paskah)",
  "2026-05-01": "Hari Buruh Internasional",
  "2026-05-14": "Kenaikan Yesus Kristus",
  "2026-05-27": "Hari Raya Idul Adha 1447 H",
  "2026-05-31": "Hari Raya Waisak 2570 BE",
  "2026-06-01": "Hari Lahir Pancasila",
  "2026-06-16": "Tahun Baru Islam 1448 H",
  "2026-08-17": "Hari Kemerdekaan Republik Indonesia",
  "2026-08-25": "Maulid Nabi Muhammad SAW",
  "2026-12-25": "Kelahiran Yesus Kristus (Natal)",

  // 2027
  "2027-01-01": "Tahun Baru 2027 Masehi",
  "2027-01-05": "Isra Mikraj Nabi Muhammad SAW",
  "2027-02-06": "Tahun Baru Imlek 2578 Kongzili",
  "2027-03-08": "Hari Suci Nyepi (Tahun Baru Saka 1949)",
  "2027-03-10": "Hari Raya Idul Fitri 1448 H",
  "2027-03-11": "Hari Raya Idul Fitri 1448 H",
  "2027-03-26": "Wafat Yesus Kristus",
  "2027-03-28": "Kebangkitan Yesus Kristus (Paskah)",
  "2027-05-01": "Hari Buruh Internasional",
  "2027-05-06": "Kenaikan Yesus Kristus",
  "2027-05-17": "Hari Raya Idul Adha 1448 H",
  "2027-05-20": "Hari Raya Waisak 2571 BE",
  "2027-06-01": "Hari Lahir Pancasila",
  "2027-06-06": "Tahun Baru Islam 1449 H",
  "2027-08-14": "Maulid Nabi Muhammad SAW",
  "2027-08-17": "Hari Kemerdekaan Republik Indonesia",
  "2027-12-25": "Kelahiran Yesus Kristus (Natal)",

  // 2028
  "2028-01-01": "Tahun Baru 2028 Masehi",
  "2028-01-26": "Tahun Baru Imlek 2579 Kongzili",
  "2028-02-27": "Hari Raya Idul Fitri 1449 H",
  "2028-02-28": "Hari Raya Idul Fitri 1449 H",
  "2028-03-26": "Hari Suci Nyepi (Tahun Baru Saka 1950)",
  "2028-04-14": "Wafat Yesus Kristus",
  "2028-04-16": "Kebangkitan Yesus Kristus (Paskah)",
  "2028-05-01": "Hari Buruh Internasional",
  "2028-05-05": "Hari Raya Idul Adha 1449 H",
  "2028-05-09": "Hari Raya Waisak 2572 BE",
  "2028-05-25": "Kenaikan Yesus Kristus",
  "2028-06-01": "Hari Lahir Pancasila",
  "2028-08-17": "Hari Kemerdekaan Republik Indonesia",
  "2028-12-25": "Kelahiran Yesus Kristus (Natal)",
};

// Libur tetap tahunan jika tahun di luar tabel eksplisit di atas
const FIXED_ANNUAL_HOLIDAYS: Record<string, string> = {
  "01-01": "Tahun Baru Masehi",
  "05-01": "Hari Buruh Internasional",
  "06-01": "Hari Lahir Pancasila",
  "08-17": "Hari Kemerdekaan Republik Indonesia",
  "12-25": "Kelahiran Yesus Kristus (Natal)",
};

export function getDaysInMonth(bulanTahun: string): number {
  const parts = String(bulanTahun || "").split("-");
  if (parts.length !== 2) return 31;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  if (Number.isNaN(year) || Number.isNaN(month) || month < 1 || month > 12) {
    return 31;
  }
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getHolidayInfo(tanggalIso: string): HolidayInfo {
  const clean = String(tanggalIso || "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (!match) {
    return {
      tanggal: clean,
      dayOfWeek: 1,
      dayName: "",
      isWeekend: false,
      isNationalHoliday: false,
      isHoliday: false,
      holidayName: null,
      label: "",
    };
  }

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  const dt = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = dt.getUTCDay();
  const dayName = DAY_NAMES_ID[dayOfWeek] ?? "";
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const mmdd = `${match[2]}-${match[3]}`;
  const holidayName =
    INDONESIA_HOLIDAYS[clean] ?? FIXED_ANNUAL_HOLIDAYS[mmdd] ?? null;
  const isNationalHoliday = Boolean(holidayName);
  const isHoliday = isWeekend || isNationalHoliday;

  let label = `${dayName} — Hari Kerja Aktif`;
  if (isWeekend && isNationalHoliday) {
    label = `Libur Akhir Pekan (${dayName}) & Libur Nasional: ${holidayName}`;
  } else if (isNationalHoliday) {
    label = `Hari Libur Nasional (${dayName}): ${holidayName}`;
  } else if (isWeekend) {
    label = `Hari Libur Akhir Pekan (${dayName})`;
  }

  return {
    tanggal: clean,
    dayOfWeek,
    dayName,
    isWeekend,
    isNationalHoliday,
    isHoliday,
    holidayName,
    label,
  };
}

export interface MonthDayCellInfo extends HolidayInfo {
  day: number;
  isValidDay: boolean;
}

export function getMonthDayInfos(bulanTahun: string): MonthDayCellInfo[] {
  const maxDay = getDaysInMonth(bulanTahun);
  const result: MonthDayCellInfo[] = [];

  for (let d = 1; d <= 31; d++) {
    const isValidDay = d <= maxDay;
    const tgl = `${bulanTahun}-${String(d).padStart(2, "0")}`;
    if (!isValidDay) {
      result.push({
        day: d,
        isValidDay: false,
        tanggal: tgl,
        dayOfWeek: -1,
        dayName: "",
        isWeekend: false,
        isNationalHoliday: false,
        isHoliday: false,
        holidayName: null,
        label: "Tidak ada tanggal pada bulan ini",
      });
    } else {
      result.push({
        day: d,
        isValidDay: true,
        ...getHolidayInfo(tgl),
      });
    }
  }
  return result;
}
