import { GRAPHICS_MANIFEST } from "@/data/graphicsManifest";
import { TEMPLATE_GRAPHICS } from "@/data/templateLibrary";

export interface GraphicCategory {
  /** Trùng tên thư mục trong public/assets/images/graphics, hoặc khóa trong TEMPLATE_GRAPHICS */
  id: string;
  label: string;
}

/** Thứ tự hiển thị trong tab Đồ họa. */
export const GRAPHIC_CATEGORIES: GraphicCategory[] = [
  { id: "wedding-elements", label: "Yếu tố đám cưới" },
  { id: "wedding-flowers", label: "Hoa cưới" },
  { id: "paper-and-pins", label: "Giấy và ghim" },
  { id: "hearts", label: "Trái tim" },
  { id: "characters", label: "Nhân vật" },
  { id: "text-combos", label: "Kết hợp chữ" },
  { id: "numbers-and-letters", label: "Số và chữ cái" },
  { id: "borders", label: "Đường viền" },
  { id: "dividers", label: "Đường phân cách" },
  { id: "shapes", label: "Hình dạng" },
  { id: "stars", label: "Ngôi sao" },
  { id: "sun", label: "Mặt trời" },
  { id: "space-decor", label: "Trang trí không gian" },
  { id: "featured-festivals", label: "Lễ hội nổi bật" },
  { id: "birthday", label: "Chúc mừng sinh nhật" },
  { id: "mother-and-baby", label: "Mẹ và bé" },
  { id: "vietnamese-culture", label: "Văn hóa Việt" },
  { id: "maps", label: "Bản đồ" },
  { id: "flowchart-icons", label: "Biểu tượng lưu đồ" },
];

export const getGraphicUrl = (categoryId: string, file: string) =>
  `/assets/images/graphics/${categoryId}/${encodeURIComponent(file)}`;

/** Họa tiết của mẫu thiệp đứng trước, rồi tới kho chung. */
export const getGraphicUrls = (categoryId: string): string[] => [
  ...(TEMPLATE_GRAPHICS[categoryId] ?? []),
  ...(GRAPHICS_MANIFEST[categoryId] ?? []).map((f) => getGraphicUrl(categoryId, f)),
];
