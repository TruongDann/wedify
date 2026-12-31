/** Chỉ cho phép liên kết an toàn (không cho javascript:, data:...). */
export const safeHref = (href: string | undefined): string | null => {
  if (!href) return null;
  const value = href.trim();
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(value)) return `https://${value}`;
  return null;
};
