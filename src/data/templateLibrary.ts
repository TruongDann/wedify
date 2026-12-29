/**
 * Ảnh và họa tiết của các mẫu thiệp, dùng lại trong tab Hình ảnh và Đồ họa của trình chỉnh sửa.
 * Trỏ thẳng tới file trong public/assets/images/templates, không chép thêm bản nào. Đổi tên hay xóa file
 * của mẫu thì sửa cả ở đây. Người trong ảnh là nhân vật tạo bằng AI.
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
      ...from("white-studio", "shot-hero", "shot-hug", "shot-veil"),
      ...from("way-home", "shot-hero", "shot-lean", "shot-cheer", "shot-face", "shot-close", "shot-rings", "shot-floor"),
      ...from("maroon-ticket", "shot-stand", "shot-arm", "shot-cheek", "shot-chin", "shot-peek", "shot-veil"),
      ...from("sage-lantern", "shot-hero", "shot-cheek", "shot-bouquet", "shot-lift", "shot-side", "shot-stand", "shot-wide", "shot-smile", "shot-hug", "shot-floor", "shot-back", "shot-temple"),
      ...from("burgundy-arch", "shot-hero", "shot-embrace", "shot-cheer", "shot-ring", "shot-lift", "shot-tender", "shot-hug", "shot-back"),
      ...from("silver-white", "shot-hero", "shot-smile", "shot-walk", "shot-rose", "shot-scent", "shot-stroll", "shot-sitting", "shot-long-rose", "shot-veil", "shot-behind", "shot-kiss"),
      ...from("red-ribbon", "shot-hero", "shot-tiara", "shot-foreheads", "shot-tiara-table", "shot-heads", "shot-look-back", "shot-selfie", "shot-back", "shot-kiss-hand"),
      ...from("blue-envelope", "shot-cheek", "shot-chins", "shot-hand-kiss", "shot-farewell", "shot-whisper", "shot-sitting", "shot-glove", "shot-stroll", "shot-flower", "shot-hug"),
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
    id: "engagement",
    label: "Lễ đính hôn",
    images: from("ivory-lace", "shot-hero", "shot-embrace", "shot-ring", "shot-kiss", "shot-look", "shot-close", "shot-kneel", "shot-stand", "shot-train", "shot-aside", "shot-her", "shot-him"),
  },
  {
    id: "meadow",
    label: "Đồng cỏ và rừng",
    images: [
      ...from("lotus-blessing", "shot-dusk", "shot-shades", "shot-veil", "shot-piggyback", "shot-cheer", "shot-forehead", "shot-grass", "shot-walk"),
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
    images: [
      ...from("night-garden", "shot-hero", "shot-toast", "shot-garden", "shot-night", "shot-tower", "shot-pour", "shot-laugh", "shot-clink", "moon"),
      ...from("lotus-aodai", "shot-cheer", "shot-heart", "shot-dance", "shot-forehead", "shot-veil", "shot-ring", "shot-wave", "shot-shades", "shot-path"),
    ],
  },
  {
    id: "villa",
    label: "Biệt thự cổ",
    images: from("noir-villa", "shot-hero", "shot-veranda", "shot-hands", "shot-doorway", "shot-candle", "shot-near", "shot-spotlight", "shot-window-kiss", "shot-window-bw", "shot-doorway-bw", "shot-balcony"),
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
      ...from("white-studio", "shot-bride"),
      ...from("maroon-ticket", "shot-bride", "shot-pinch-her"),
      ...from("sage-lantern", "shot-bride"),
      ...from("night-garden", "shot-bride"),
      ...from("noir-villa", "shot-bride", "shot-mirror", "shot-bride-window", "shot-bouquet"),
      ...from("burgundy-arch", "shot-bride", "shot-bride-close"),
      ...from("silver-white", "shot-bride", "shot-shoulder", "shot-bouquet"),
      ...from("red-ribbon", "shot-bride"),
      ...from("blue-envelope", "shot-bride-flowers"),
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
      ...from("white-studio", "shot-groom"),
      ...from("maroon-ticket", "shot-groom", "shot-pinch-him"),
      ...from("sage-lantern", "shot-groom"),
      ...from("night-garden", "shot-groom"),
      ...from("noir-villa", "shot-groom"),
      ...from("burgundy-arch", "shot-groom"),
      ...from("silver-white", "shot-groom"),
      ...from("red-ribbon", "shot-groom"),
      ...from("blue-envelope", "shot-groom-bow"),
      ...from("blush-ruffle", "shot-groom"),
      ...from("moss-orchid", "shot-groom"),
      ...from("golden-light", "photo-groom"),
      ...from("blue-sea", "photo-groom"),
      ...from("daisy-envelope", "photo-groom"),
      ...from("lavender-manor", "photo-groom"),
    ],
  },
  {
    id: "birthday",
    label: "Sinh nhật và thôi nôi",
    images: [
      ...from("pink-moon", "shot-hero", "shot-poster", "shot-star", "shot-roses", "shot-smile", "shot-wide", "shot-book", "shot-cake"),
      ...from("red-lantern", "shot-hero", "shot-peek", "shot-crawl", "shot-panel", "shot-hoop", "shot-banner", "shot-tummy", "shot-close"),
    ],
  },
];

/** Khóa là id danh mục trong constants/graphics.ts */
export const TEMPLATE_GRAPHICS: Record<string, string[]> = {
  "wedding-elements": [
    ...from("white-studio", "icon-car", "icon-toast", "icon-ring", "icon-hands", "timeline.svg"),
    ...from("way-home", "road", "gift", "tag.svg"),
    ...from("maroon-ticket", "dress", "ring-box", "heels", "bouquet", "map-pin.svg"),
    ...from("sage-lantern", "gift-letter", "rings.svg"),
    ...from("red-ribbon", "ribbon", "mint-letter"),
    ...from("blue-envelope", "love-letter", "cupid-bow", "fan.svg"),
    ...from("burgundy-arch", "glasses.svg"),
    ...from("silver-white", "sparkle.svg"),
    ...from("blush-ruffle", "sticker-car", "sticker-camera", "sticker-toast"),
    ...from("crimson-drape", "sticker-ring", "sticker-hands", "sticker-toast", "gift"),
    ...from("lavender-manor", "gift-box", "butterfly", "mansion", "icon-camera.svg", "icon-rings.svg", "icon-toast.svg"),
    ...from("moss-orchid", "icon-camera.svg", "icon-rings.svg", "icon-toast.svg"),
    ...from("daisy-envelope", "gift-flat"),
    ...from("calla-letter", "envelope-open"),
  ],
  "wedding-flowers": [
    ...from("lotus-blessing", "lotus-group", "lotus-side", "bud-green", "leaf-top", "petal-1", "petal-2", "petal-4", "gold-lotus-1", "gold-lotus-2", "gold-lotus-3"),
    ...from("night-garden", "rose-line.svg"),
    ...from("sage-lantern", "leaf-long", "leaf-curl"),
    ...from("burgundy-arch", "tulip-wine.svg", "tulip-line.svg", "tulip-pale.svg"),
    ...from("moss-orchid", "white-orchid-stem", "white-orchid-bloom", "white-orchid-hang"),
    ...from("lotus-aodai", "pink-lotus-cluster", "pink-lotus-tall", "pink-lotus-row"),
    ...from("lavender-manor", "spray", "spray-2", "petals", "magnolia"),
    ...from("scrapbook-red", "tulip", "daisy", "baby-breath", "eucalyptus", "pressed-flower"),
    ...from("calla-letter", "calla-pair"),
    ...from("green-meadow", "laurel-fine", "laurel-fine-r"),
    ...from("dragon-phoenix", "branch"),
  ],
  "paper-and-pins": [
    ...from("white-studio", "calendar-paper.svg"),
    ...from("pink-moon", "paper", "card"),
    ...from("sage-lantern", "note-paper"),
    ...from("silver-white", "note-frame.svg"),
    ...from("crimson-drape", "notes"),
    ...from("scrapbook-red", "paper-note", "paper-kraft", "paper-red", "paper-red-band", "paper-red-top", "tape-kraft", "tape-red", "tape-rose", "film", "paperclip", "binder", "pin"),
    ...from("terracotta-arch", "label-torn"),
    ...from("moss-orchid", "paper"),
  ],
  hearts: [
    ...from("red-lantern", "heart.svg"),
    ...from("blue-envelope", "paper-heart", "balloon"),
    ...from("blush-ruffle", "hearts.svg", "heart.svg"),
    ...from("moss-orchid", "icon-hearts.svg"),
    ...from("terracotta-arch", "heart-dot.svg"),
  ],
  characters: [
    ...from("maroon-ticket", "shot-hero"),
    ...from("sage-lantern", "couple-door", "couple-hug", "couple-arm", "couple-dip", "couple-dance", "groom-mini", "bride-mini"),
    ...from("silver-white", "sketch-couple"),
    ...from("blush-ruffle", "dancing-couple"),
    ...from("green-meadow", "couple-wave"),
    ...from("daisy-envelope", "couple-ink", "couple-cutout"),
    ...from("blue-sea", "couple-cutout"),
    ...from("scrapbook-red", "couple-sticker", "bride-sticker", "groom-sticker"),
  ],
  borders: [...from("lotus-blessing", "gold-border"), ...from("blush-ruffle", "ring-dash.svg")],
  dividers: [
    ...from("lotus-blessing", "gold-divider"),
    ...from("terracotta-arch", "thread-wave.svg", "thread-loop.svg", "thread-arch.svg", "thread-long.svg", "thread-drop.svg"),
    ...from("burgundy-arch", "thread-loop.svg"),
  ],
  birthday: [...from("red-lantern", "lion", "firework.svg", "flower.svg"), ...from("pink-moon", "brush.svg")],
  "mother-and-baby": from("red-lantern", "kid-girl", "kid-boy"),
  "vietnamese-culture": [
    ...from("maroon-ticket", "seal.svg", "seal-line.svg", "red-envelopes"),
    ...from("red-lantern", "lion", "lantern", "garland", "key.svg"),
    ...from("lotus-blessing", "song-hy.svg"),
    ...from("sage-lantern", "lanterns"),
    ...from("dragon-phoenix", "dragon", "phoenix", "emblem"),
    ...from("green-meadow", "song-hy-cut", "song-hy-brush"),
    ...from("blush-ruffle", "song-hy-round.svg"),
    ...from("moss-orchid", "song-hy.svg"),
    ...from("lotus-aodai", "song-hy.svg"),
  ],
  maps: [...from("moss-orchid", "pin.svg"), ...from("calla-letter", "pin")],
};
