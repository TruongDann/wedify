/** Đọc User-Agent của phiên đăng nhập thành nhãn dễ hiểu: "Chrome 158 · Windows 10/11". */
export type DeviceKind = "desktop" | "mobile" | "tablet";

export interface DeviceInfo {
  label: string;
  kind: DeviceKind;
}

const BROWSERS: [RegExp, string][] = [
  [/Edg(?:e|A|iOS)?\/(\d+)/, "Edge"],
  [/OPR\/(\d+)/, "Opera"],
  [/coc_coc_browser\/(\d+)|CocCoc\/?(\d+)?/i, "Cốc Cốc"],
  [/SamsungBrowser\/(\d+)/, "Samsung Internet"],
  [/Zalo/i, "Zalo"],
  [/FBAN|FBAV\/(\d+)/, "Facebook"],
  [/Firefox\/(\d+)|FxiOS\/(\d+)/, "Firefox"],
  [/CriOS\/(\d+)|Chrome\/(\d+)/, "Chrome"],
  [/Version\/(\d+)[^ ]* (?:Mobile\/\S+ )?Safari/, "Safari"],
];

function browserOf(ua: string) {
  for (const [pattern, name] of BROWSERS) {
    const match = pattern.exec(ua);
    if (match) {
      const version = match.slice(1).find(Boolean);
      return version ? `${name} ${version}` : name;
    }
  }
  return "Trình duyệt";
}

function osOf(ua: string) {
  if (/Windows NT 10/.test(ua)) return "Windows 10/11";
  if (/Windows NT/.test(ua)) return "Windows";
  if (/iPad/.test(ua)) return "iPadOS";
  if (/iPhone|iPod/.test(ua)) return "iOS";
  const android = /Android (\d+)/.exec(ua);
  if (android) return `Android ${android[1]}`;
  if (/Mac OS X/.test(ua)) return "macOS";
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/Linux/.test(ua)) return "Linux";
  return "";
}

export function describeDevice(userAgent?: string | null): DeviceInfo {
  if (!userAgent) return { label: "Thiết bị không xác định", kind: "desktop" };
  const kind: DeviceKind = /iPad|Tablet/i.test(userAgent)
    ? "tablet"
    : /Mobi|iPhone|Android/i.test(userAgent)
      ? "mobile"
      : "desktop";
  const os = osOf(userAgent);
  return { label: os ? `${browserOf(userAgent)} · ${os}` : browserOf(userAgent), kind };
}
