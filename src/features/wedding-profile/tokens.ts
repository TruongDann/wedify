import type { EditorElement, TextElement, WidgetElement } from "@/types/editor";
import { mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { lunarText } from "@/utils/lunarDate";
import type { WeddingProfile } from "./profile";

/**
 * Mã hồ sơ cưới trong chữ trên thiệp, cùng kiểu với `{khách mời}`: `{cô dâu}`, `{ngày cưới}`, `{giờ lễ 2}`…
 * Viết hoa mã (`{CÔ DÂU}`) thì giá trị cũng viết hoa.
 * Thiệp mẫu giữ chữ mẫu trong `content` và khuôn trong `bindText`; người dùng gõ mã thẳng vào chữ cũng được.
 */

const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DDTHH:mm" → các phần ngày giờ (giờ địa phương), null nếu trống / sai dạng. */
const parseLocal = (value: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const [year, month, day, hour, minute] = m.slice(1).map(Number);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  return { year, month, day, hour, minute, weekday };
};

/** Các mã của một mốc thời gian, `suffix` = "" (ngày cưới) hoặc " lễ 1"… */
const dateTokens = (value: string, prefix: string, suffix: string): Record<string, string> => {
  const d = parseLocal(value);
  if (!d) return {};
  const date = `${pad(d.day)}.${pad(d.month)}.${d.year}`;
  const time = `${pad(d.hour)}:${pad(d.minute)}`;
  return {
    [`${prefix}${suffix}`]: date,
    [`giờ${suffix}`]: time,
    [`thứ${suffix}`]: d.weekday,
    [`âm lịch${suffix}`]: lunarText(date) ?? "",
    ...(suffix === ""
      ? { ngày: pad(d.day), tháng: pad(d.month), năm: String(d.year) }
      : {}),
  };
};

/** Tên gọi (chữ cuối của họ tên) và chữ cái đầu của tên gọi, dùng cho chữ lồng: "Phan Đức Huy" → "Huy", "H". */
const shortName = (role: string, name: string): Record<string, string> => {
  const last = name.trim().split(/\s+/).at(-1) ?? "";
  return { [`tên gọi ${role}`]: last, [`chữ cái ${role}`]: last.charAt(0).toLocaleUpperCase("vi") };
};

/** Giá trị cho mọi mã (khoá viết thường). Mã không có giá trị thì không có trong bảng. */
export const profileTokenValues = (profile: WeddingProfile): Record<string, string> => {
  const values: Record<string, string> = {
    "cô dâu": profile.brideName,
    "chú rể": profile.groomName,
    ...shortName("cô dâu", profile.brideName),
    ...shortName("chú rể", profile.groomName),
    "bố cô dâu": profile.brideFather,
    "mẹ cô dâu": profile.brideMother,
    "bố chú rể": profile.groomFather,
    "mẹ chú rể": profile.groomMother,
    ...dateTokens(profile.weddingDate, "ngày cưới", ""),
  };
  profile.ceremonies.forEach((c, i) => {
    const n = ` lễ ${i + 1}`;
    Object.assign(values, {
      [`tên${n}`]: c.name,
      [`địa điểm${n}`]: c.place,
      [`địa chỉ${n}`]: c.address,
      ...dateTokens(c.time, "ngày", n),
    });
  });
  for (const a of profile.giftAccounts) {
    const side = a.side === "bride" ? "cô dâu" : "chú rể";
    Object.assign(values, {
      [`stk ${side}`]: a.accountNumber,
      [`chủ tk ${side}`]: a.accountName,
      [`ngân hàng ${side}`]: a.bankCode,
    });
  }
  return Object.fromEntries(Object.entries(values).filter(([, v]) => v.trim() !== "").map(([k, v]) => [k, v.trim()]));
};

/** Danh sách mã để hiện trong hộp "Hồ sơ cưới" (người dùng chép vào chữ). */
export const PROFILE_TOKEN_GROUPS: { title: string; tokens: string[] }[] = [
  { title: "Tên", tokens: ["cô dâu", "chú rể", "bố cô dâu", "mẹ cô dâu", "bố chú rể", "mẹ chú rể", "tên gọi cô dâu", "tên gọi chú rể", "chữ cái cô dâu", "chữ cái chú rể"] },
  { title: "Ngày cưới", tokens: ["ngày cưới", "thứ", "giờ", "ngày", "tháng", "năm", "âm lịch"] },
  { title: "Các lễ (đổi số theo thứ tự lễ)", tokens: ["tên lễ 1", "giờ lễ 1", "ngày lễ 1", "thứ lễ 1", "âm lịch lễ 1", "địa điểm lễ 1", "địa chỉ lễ 1"] },
  { title: "Tài khoản mừng", tokens: ["stk cô dâu", "chủ tk cô dâu", "ngân hàng cô dâu", "stk chú rể", "chủ tk chú rể", "ngân hàng chú rể"] },
];

const TOKEN_RE = /\{([^{}\n]{1,30})\}/g;
const KNOWN_TOKEN = /^(cô dâu|chú rể|(bố|mẹ|tên gọi|chữ cái) (cô dâu|chú rể)|ngày cưới|thứ|ngày|tháng|năm|giờ|âm lịch|(tên|giờ|ngày|thứ|âm lịch|địa điểm|địa chỉ) lễ [1-6]|(stk|chủ tk|ngân hàng) (cô dâu|chú rể))$/;

const isUpper = (s: string) => s === s.toLocaleUpperCase("vi") && s !== s.toLocaleLowerCase("vi");

/** Chữ có chứa mã hồ sơ (không tính `{khách mời}`). */
export const hasProfileTokens = (text: string) =>
  [...text.matchAll(TOKEN_RE)].some(([, name]) => KNOWN_TOKEN.test(name.toLocaleLowerCase("vi")));

/** Thay mã bằng giá trị; trả null nếu có mã hồ sơ chưa có giá trị (giữ chữ cũ thay vì để trống). */
export const fillTokens = (template: string, values: Record<string, string>): string | null => {
  let missing = false;
  const out = template.replace(TOKEN_RE, (whole, name: string) => {
    const key = name.toLocaleLowerCase("vi");
    if (!KNOWN_TOKEN.test(key)) return whole;
    const value = values[key];
    if (value === undefined) {
      missing = true;
      return whole;
    }
    return isUpper(name) ? value.toLocaleUpperCase("vi") : value;
  });
  return missing ? null : out;
};

export interface FillResult {
  patches: { id: string; changes: Partial<EditorElement> }[];
  /** Số chữ được điền / số chữ có mã nhưng hồ sơ còn thiếu */
  filledTexts: number;
  skippedTexts: number;
  filledWidgets: number;
}

/** Nội dung chuyển khoản: không dấu (nhiều ngân hàng bỏ dấu), vd. "Mung cuoi Lan Chi Quoc Bao". */
const giftNote = (profile: WeddingProfile) =>
  `Mung cuoi ${[profile.brideName, profile.groomName].filter(Boolean).join(" ")}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim();

const ceremonyIndex = (bind: string | undefined) => {
  const m = /^ceremony:(\d+)$/.exec(bind ?? "");
  return m ? Number(m[1]) - 1 : null;
};

/** Tính các thay đổi để điền hồ sơ vào thiệp (chưa áp dụng). */
export const fillFromProfile = (elements: EditorElement[], profile: WeddingProfile): FillResult => {
  const values = profileTokenValues(profile);
  const result: FillResult = { patches: [], filledTexts: 0, skippedTexts: 0, filledWidgets: 0 };
  // Lễ có địa chỉ, ưu tiên lễ cuối (thường là tiệc cưới) cho bản đồ không chỉ định lễ
  const mainCeremony = [...profile.ceremonies].reverse().find((c) => c.address.trim());

  for (const el of elements) {
    if (el.type === "text") {
      const text = el as TextElement;
      // Nút "Xem chỉ đường" gắn với một lễ: trỏ liên kết tới địa chỉ lễ đó
      const linked = ceremonyIndex(text.bindProfile);
      const address = linked !== null ? profile.ceremonies[linked]?.address.trim() : "";
      if (address && text.clickAction?.type === "link") {
        result.filledWidgets += 1;
        result.patches.push({ id: el.id, changes: { clickAction: { type: "link", url: mapDirectionsUrl(address) } } });
      }
      // Chữ gõ tay có mã: lưu khuôn để lần sau đổi hồ sơ vẫn điền lại được
      const template = text.bindText ?? (hasProfileTokens(text.content) ? text.content : null);
      if (!template) continue;
      const filled = fillTokens(template, values);
      if (filled === null) {
        result.skippedTexts += 1;
        continue;
      }
      result.filledTexts += 1;
      if (filled !== text.content || text.bindText !== template) {
        result.patches.push({ id: el.id, changes: { content: filled, bindText: template } as Partial<TextElement> });
      }
      continue;
    }
    if (el.type !== "widget") continue;
    const widget = el as WidgetElement;
    let changes: Partial<WidgetElement> | null = null;
    if ((widget.widget === "countdown" || widget.widget === "calendar") && profile.weddingDate) {
      changes = { eventDate: profile.weddingDate };
    } else if (widget.widget === "map") {
      const idx = ceremonyIndex(widget.bindProfile);
      const ceremony = idx !== null ? profile.ceremonies[idx] : mainCeremony;
      if (ceremony?.address.trim()) {
        changes = {
          map: { ...widget.map, address: ceremony.address.trim(), placeName: ceremony.place.trim() || widget.map.placeName },
        };
      }
    } else if (widget.widget === "giftQr" && widget.gift) {
      const side = widget.bindProfile === "gift:groom" ? "groom" : widget.bindProfile === "gift:bride" ? "bride" : null;
      const account =
        profile.giftAccounts.find((a) => (side ? a.side === side : true) && a.accountNumber.trim()) ?? null;
      if (account) {
        changes = {
          gift: {
            ...widget.gift,
            bankCode: account.bankCode,
            accountNumber: account.accountNumber.trim(),
            accountName: account.accountName.trim(),
            // Chỉ thay lời nhắn mặc định "Mung cuoi …", giữ lời nhắn người dùng tự viết
            note: /^mung cuoi\b/i.test(widget.gift.note.trim()) || !widget.gift.note.trim() ? giftNote(profile) : widget.gift.note,
          },
        };
      }
    }
    if (changes) {
      result.filledWidgets += 1;
      result.patches.push({ id: el.id, changes: changes as Partial<EditorElement> });
    }
  }
  return result;
};
