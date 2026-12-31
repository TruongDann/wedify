import type { EditorElement } from "@/types/editor";

/** Tên mặc định trên màn mở phong thư: lấy theo tên cô dâu, chú rể đang ghi trên thiệp. */
export const COUPLE_TITLE = "{chú rể} & {cô dâu}";

export interface LetterCover {
  /** Ảnh cưới đầu tiên trên thiệp: đổi ảnh trên thiệp thì màn mở đổi theo */
  photo?: string;
  groom?: string;
  bride?: string;
}

/** Lấy ảnh và tên cho màn mở phong thư ngay từ nội dung thiệp, để người dùng không phải nhập hai lần. */
export const letterCover = (elements: EditorElement[]): LetterCover => {
  const name = (token: string) => {
    const el = elements.find((e) => e.type === "text" && e.bindText?.trim().toLowerCase() === token);
    return el?.type === "text" ? el.content.trim() || undefined : undefined;
  };
  const photo = elements
    .filter((e) => e.type === "image" && e.alt === "Ảnh cưới")
    .sort((a, b) => a.position.y - b.position.y)[0];
  return {
    photo: photo?.type === "image" ? photo.src : undefined,
    groom: name("{chú rể}"),
    bride: name("{cô dâu}"),
  };
};

export const letterTitle = (title: string, cover: LetterCover) =>
  title.replace(/\{chú rể\}/gi, cover.groom ?? "Chú rể").replace(/\{cô dâu\}/gi, cover.bride ?? "Cô dâu");
