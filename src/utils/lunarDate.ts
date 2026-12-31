/**
 * Đổi ngày dương sang ngày âm lịch Việt Nam (múi giờ GMT+7).
 * Tính theo điểm sóc và trung khí bằng công thức thiên văn rút gọn (Jean Meeus),
 * đúng cho khoảng năm 1900–2100.
 */

const RAD = Math.PI / 180;
const TIME_ZONE = 7;

/** Số ngày Julius của ngày dương lịch */
const julianDay = (day: number, month: number, year: number) => {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
};

/** Ngày (Julius, theo giờ Việt Nam) có điểm sóc thứ k tính từ 1/1/1900 */
const newMoonDay = (k: number) => {
  const t = k / 1236.85;
  const t2 = t * t;
  const t3 = t2 * t;
  const mean = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3 + 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * RAD);
  const sun = (359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3) * RAD;
  const moon = (306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3) * RAD;
  const node = (21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3) * RAD;
  const shift =
    (0.1734 - 0.000393 * t) * Math.sin(sun) +
    0.0021 * Math.sin(2 * sun) -
    0.4068 * Math.sin(moon) +
    0.0161 * Math.sin(2 * moon) -
    0.0004 * Math.sin(3 * moon) +
    0.0104 * Math.sin(2 * node) -
    0.0051 * Math.sin(sun + moon) -
    0.0074 * Math.sin(sun - moon) +
    0.0004 * Math.sin(2 * node + sun) -
    0.0004 * Math.sin(2 * node - sun) -
    0.0006 * Math.sin(2 * node + moon) +
    0.001 * Math.sin(2 * node - moon) +
    0.0005 * Math.sin(2 * moon + sun);
  const deltaT =
    t < -11 ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3 : -0.000278 + 0.000265 * t + 0.000262 * t2;
  return Math.floor(mean + shift - deltaT + 0.5 + TIME_ZONE / 24);
};

/** Cung hoàng đạo (0–11) của mặt trời lúc 0 giờ Việt Nam ngày `jd` */
const sunSector = (jd: number) => {
  const t = (jd - 2451545.5 - TIME_ZONE / 24) / 36525;
  const t2 = t * t;
  const anomaly = (357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2) * RAD;
  const mean = 280.46645 + 36000.76983 * t + 0.0003032 * t2;
  const center =
    (1.9146 - 0.004817 * t - 0.000014 * t2) * Math.sin(anomaly) + (0.019993 - 0.000101 * t) * Math.sin(2 * anomaly) + 0.00029 * Math.sin(3 * anomaly);
  const longitude = (((mean + center) % 360) + 360) % 360;
  return Math.floor(longitude / 30);
};

/** Ngày đầu tháng 11 âm (tháng chứa Đông chí) của năm dương `year` */
const month11Start = (year: number) => {
  const k = Math.floor((julianDay(31, 12, year) - 2415021) / 29.530588853);
  const start = newMoonDay(k);
  return sunSector(start) >= 9 ? newMoonDay(k - 1) : start;
};

/** Tháng nhuận đứng thứ mấy sau tháng 11: tháng đầu tiên không có trung khí */
const leapOffset = (start11: number) => {
  const k = Math.floor((start11 - 2415021.076998695) / 29.530588853 + 0.5);
  let index = 1;
  let sector = sunSector(newMoonDay(k + index));
  let last: number;
  do {
    last = sector;
    index += 1;
    sector = sunSector(newMoonDay(k + index));
  } while (sector !== last && index < 14);
  return index - 1;
};

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  leap: boolean;
}

export const toLunar = (day: number, month: number, year: number): LunarDate => {
  const jd = julianDay(day, month, year);
  const k = Math.floor((jd - 2415021.076998695) / 29.530588853);
  let start = newMoonDay(k + 1);
  if (start > jd) start = newMoonDay(k);
  let from = month11Start(year);
  let to = from;
  let lunarYear: number;
  if (from >= start) {
    lunarYear = year;
    from = month11Start(year - 1);
  } else {
    lunarYear = year + 1;
    to = month11Start(year + 1);
  }
  const diff = Math.floor((start - from) / 29);
  let lunarMonth = diff + 11;
  let leap = false;
  if (to - from > 365) {
    const offset = leapOffset(from);
    if (diff >= offset) {
      lunarMonth = diff + 10;
      leap = diff === offset;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  return { day: jd - start + 1, month: lunarMonth, year: lunarYear, leap };
};

const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

/** Tên năm âm lịch: 2026 -> "Bính Ngọ" */
export const lunarYearName = (year: number) => `${CAN[(year + 6) % 10]} ${CHI[(year + 8) % 12]}`;

/** "20.12.2026" -> "Tức ngày 12 tháng 11 năm Bính Ngọ"; null nếu không đọc được ngày */
export const lunarText = (date: string): string | null => {
  const match = /(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{4})/.exec(date);
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || year > 2100 || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  const lunar = toLunar(day, month, year);
  return `Tức ngày ${lunar.day} tháng ${lunar.month}${lunar.leap ? " nhuận" : ""} năm ${lunarYearName(lunar.year)}`;
};
