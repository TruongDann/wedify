export const postHref = (slug: string) => `/blog/${encodeURIComponent(slug)}`;
export const categoryHref = (slug: string) => `/blog/category/${encodeURIComponent(slug)}`;
export const pageHref = (base: string, page: number) => (page > 1 ? `${base}?page=${page}` : base);

/** Số trang trên địa chỉ (`?page=2`); giá trị lạ coi như trang 1 */
export const readPage = (value: string | string[] | undefined) => {
  const page = Number(typeof value === "string" ? value : 1);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

export const formatPostDate = (iso: string) =>
  new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
