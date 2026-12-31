import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { safeEqual } from "@/features/blog/preview";
import { BLOG_TAG, WORDPRESS_SECRET } from "@/features/blog/wordpress";

/** WordPress gọi khi bài, chuyên mục hoặc thiết lập SEO thay đổi. */
export async function POST(request: Request) {
  if (!safeEqual(request.headers.get("x-wedify-key"), WORDPRESS_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  // Hết hạn ngay: người viết bấm "Cập nhật" là thấy bản mới ở lần mở kế tiếp
  revalidateTag(BLOG_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
