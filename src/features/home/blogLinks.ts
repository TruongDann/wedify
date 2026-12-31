/** Link Blog trên thanh điều hướng và chân trang, hiện khi `NEXT_PUBLIC_BLOG_ENABLED=true` (đã nối WordPress và có bài) */
export const BLOG_LINKS = process.env.NEXT_PUBLIC_BLOG_ENABLED === "true" ? [{ href: "/blog", label: "Blog" }] : [];
