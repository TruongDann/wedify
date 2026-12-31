import { composeShareImage, readSharePhoto } from "@/features/invitation/shareImage";
import { shareImageFile, shareImagePath } from "@/features/invitation/shareFrame";
import { API_BASE_URL, getShareInfo } from "@/features/invitation/shareMetadata";

const redirectTo = (location: string) => new Response(null, { status: 307, headers: { Location: location, "Cache-Control": "no-store" } });

/** Ảnh hiện khi gửi link thiệp: ảnh của thiệp đặt vừa khung ngang 1200×630, không cắt mất đầu. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params;
  const info = await getShareInfo(slug);
  if (!info || info === "missing" || !info.imageUrl) return new Response(null, { status: 404 });

  const current = shareImageFile(info.imageUrl, API_BASE_URL);
  if (!current) return redirectTo(info.imageUrl);
  // Link cũ sau khi chủ thiệp đổi ảnh
  if (file !== current) return redirectTo(shareImagePath(slug, current));

  try {
    const photo = await readSharePhoto(info.imageUrl, API_BASE_URL);
    if (!photo) return redirectTo(info.imageUrl);
    return new Response(new Uint8Array(await composeShareImage(photo)), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=604800" },
    });
  } catch {
    // Ảnh hỏng hoặc không đọc được: để ứng dụng chat tự thử với ảnh gốc
    return redirectTo(info.imageUrl);
  }
}
