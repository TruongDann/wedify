/**
 * Ảnh và họa tiết của các mẫu thiệp, dùng lại trong tab Hình ảnh và Đồ họa của trình chỉnh sửa.
 * Trỏ thẳng tới file trong public/assets/images/templates, không chép thêm bản nào. Đổi tên hay xóa file
 * của mẫu thì sửa cả ở đây. Cặp đôi trong ảnh là nhân vật tạo bằng AI.
 */
const from = (template: string, ...files: string[]) =>
  files.map((file) => `/assets/images/templates/${template}/${file.includes(".") ? file : `${file}.webp`}`);

export interface PhotoGroup {
  id: string;
  label: string;
  images: string[];
}

export const PHOTO_GROUPS: PhotoGroup[] = [
  {
    id: "studio",
    label: "Cặp đôi studio",
    images: [
      ...from("blush-ruffle", "shot-hero", "shot-calendar", "shot-laugh", "shot-seated", "shot-near", "shot-whisper", "shot-kiss"),
      ...from("crimson-drape", "shot-hero", "shot-play", "shot-shoulder", "shot-end"),
      ...from("lotus-aodai", "shot-pink"),
      ...from("calla-letter", "photo-couple", "photo-smile", "photo-portrait", "photo-wide", "photo-groom"),
      ...from("terracotta-arch", "photo-stand", "photo-wave", "photo-hug", "photo-bouquet", "photo-kiss", "photo-back", "photo-seated", "photo-earring"),
      ...from("scrapbook-red", "photo-heart", "photo-hands", "photo-lean", "photo-plane", "photo-wow"),
      ...from("lavender-manor", "photo-heart", "photo-seated", "photo-cheer", "photo-arch", "wide-heart", "wide-floral"),
      ...from("golden-light", "photo-hero", "photo-stand", "photo-studio"),
      ...from("dragon-phoenix", "photo-arch"),
    ],
  },
  {
    id: "meadow",
    label: "Đồng cỏ và rừng",
    images: [
      ...from("moss-orchid", "shot-walk", "shot-run", "shot-smile", "shot-lake-wide", "shot-forest", "shot-flowers", "shot-dip", "shot-lake", "shot-hill"),
      ...from("green-meadow", "photo-lift-sky", "photo-embrace", "photo-laugh", "photo-walk", "photo-hug", "photo-side", "photo-close", "photo-reach", "photo-lift"),
      ...from("golden-light", "photo-veil", "photo-near", "photo-lake", "photo-lawn", "photo-wall"),
    ],
  },
  {
    id: "sea-mountain",
    label: "Biển và núi",
    images: [
      ...from("blue-sea", "photo-hero", "photo-embrace", "photo-close", "photo-laugh", "photo-lean", "photo-rocks", "photo-dusk", "photo-dip", "photo-apart", "photo-back"),
      ...from("daisy-envelope", "photo-sky-blue", "photo-rocks", "photo-shore", "photo-laugh", "photo-gaze", "photo-dip", "photo-apart", "photo-lead-dusk"),
    ],
  },
  {
    id: "garden-party",
    label: "Tiệc vườn",
    images: from("lotus-aodai", "shot-cheer", "shot-heart", "shot-dance", "shot-forehead", "shot-veil", "shot-ring", "shot-wave", "shot-shades", "shot-path"),
  },
  {
    id: "ao-dai",
    label: "Áo dài và cổ phục",
    images: [
      ...from("lotus-aodai", "shot-hero", "shot-tea", "shot-bride", "shot-groom"),
      ...from("dragon-phoenix", "photo-bench", "photo-tea", "photo-bride", "photo-groom"),
      ...from("lavender-manor", "photo-aodai"),
    ],
  },
  {
    id: "bride",
    label: "Cô dâu",
    images: [
      ...from("blush-ruffle", "shot-bride", "shot-bride-full"),
      ...from("crimson-drape", "shot-bride"),
      ...from("moss-orchid", "shot-bride"),
      ...from("calla-letter", "photo-bride", "photo-hands"),
      ...from("terracotta-arch", "photo-bride", "photo-shoulder"),
      ...from("golden-light", "photo-bride"),
      ...from("blue-sea", "photo-bride"),
      ...from("daisy-envelope", "photo-bride"),
    ],
  },
  {
    id: "groom",
    label: "Chú rể",
    images: [
      ...from("blush-ruffle", "shot-groom"),
      ...from("moss-orchid", "shot-groom"),
      ...from("golden-light", "photo-groom"),
      ...from("blue-sea", "photo-groom"),
      ...from("daisy-envelope", "photo-groom"),
      ...from("lavender-manor", "photo-groom"),
    ],
  },
];

/** Khóa là id danh mục trong constants/graphics.ts */
export const TEMPLATE_GRAPHICS: Record<string, string[]> = {
  "wedding-elements": [
    ...from("blush-ruffle", "sticker-car", "sticker-camera", "sticker-toast"),
    ...from("crimson-drape", "sticker-ring", "sticker-hands", "sticker-toast", "gift"),
    ...from("lavender-manor", "gift-box", "butterfly", "mansion", "icon-camera.svg", "icon-rings.svg", "icon-toast.svg"),
    ...from("moss-orchid", "icon-camera.svg", "icon-rings.svg", "icon-toast.svg"),
    ...from("daisy-envelope", "gift-flat"),
    ...from("calla-letter", "envelope-open"),
  ],
  "wedding-flowers": [
    ...from("moss-orchid", "white-orchid-stem", "white-orchid-bloom", "white-orchid-hang"),
    ...from("lotus-aodai", "pink-lotus-cluster", "pink-lotus-tall", "pink-lotus-row"),
    ...from("lavender-manor", "spray", "spray-2", "petals", "magnolia"),
    ...from("scrapbook-red", "tulip", "daisy", "baby-breath", "eucalyptus", "pressed-flower"),
    ...from("calla-letter", "calla-pair"),
    ...from("green-meadow", "laurel-fine", "laurel-fine-r"),
    ...from("dragon-phoenix", "branch"),
  ],
  "paper-and-pins": [
    ...from("crimson-drape", "notes"),
    ...from("scrapbook-red", "paper-note", "paper-kraft", "paper-red", "paper-red-band", "paper-red-top", "tape-kraft", "tape-red", "tape-rose", "film", "paperclip", "binder", "pin"),
    ...from("terracotta-arch", "label-torn"),
    ...from("moss-orchid", "paper"),
  ],
  hearts: [
    ...from("blush-ruffle", "hearts.svg", "heart.svg"),
    ...from("moss-orchid", "icon-hearts.svg"),
    ...from("terracotta-arch", "heart-dot.svg"),
  ],
  characters: [
    ...from("blush-ruffle", "dancing-couple"),
    ...from("green-meadow", "couple-wave"),
    ...from("daisy-envelope", "couple-ink", "couple-cutout"),
    ...from("blue-sea", "couple-cutout"),
    ...from("scrapbook-red", "couple-sticker", "bride-sticker", "groom-sticker"),
  ],
  borders: from("blush-ruffle", "ring-dash.svg"),
  dividers: from("terracotta-arch", "thread-wave.svg", "thread-loop.svg", "thread-arch.svg", "thread-long.svg", "thread-drop.svg"),
  "vietnamese-culture": [
    ...from("dragon-phoenix", "dragon", "phoenix", "emblem"),
    ...from("green-meadow", "song-hy-cut", "song-hy-brush"),
    ...from("blush-ruffle", "song-hy-round.svg"),
    ...from("moss-orchid", "song-hy.svg"),
    ...from("lotus-aodai", "song-hy.svg"),
  ],
  maps: [...from("moss-orchid", "pin.svg"), ...from("calla-letter", "pin")],
};
