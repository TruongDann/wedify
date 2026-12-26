import React from "react";
import Image from "next/image";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { ArrowUp, Facebook, Instagram, Mail, Sparkles } from "lucide-react";
import { CookieNotice } from "@/components/CookieNotice";
import { ButtonLink, buttonClass } from "@/components/ui/ButtonLink";
import { FaqList, type FaqItem } from "@/components/ui/FaqList";
import { LEGAL_LINKS, legalHref } from "@/features/legal/links";
import { BLOG_LINKS } from "../blogLinks";
import { MemberLink } from "./MemberLink";

const IMG = "/assets/images";

/** Ảnh minh hoạ 3D (nền trong suốt) */
export const Art: React.FC<{ src: string; size: number; className?: string; priority?: boolean }> = ({
  src,
  size,
  className = "",
  priority,
}) => (
  <Image
    src={src}
    alt=""
    aria-hidden
    width={size}
    height={size}
    priority={priority}
    draggable={false}
    className={`shrink-0 select-none object-contain ${className}`}
  />
);

/** Tiêu đề mục: nhãn nhỏ + tiêu đề lớn có dấu chấm màu chủ đạo (giống `PageHeader` của dashboard). */
export const SectionTitle: React.FC<{
  eyebrow?: string;
  title: string;
  description?: string;
  center?: boolean;
  /** `h1` khi đây là tiêu đề của cả trang */
  as?: "h1" | "h2";
}> = ({ eyebrow, title, description, center = true, as: Heading = "h2" }) => (
  <div className={`mb-10 ${center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}`}>
    {eyebrow && <div className="mb-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-link">{eyebrow}</div>}
    <Heading className="m-0 text-balance text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
      {title}
      {!/[?!.]$/.test(title) && <span className="text-primary">.</span>}
    </Heading>
    {description && (
      <p className={`mt-3 mb-0 max-w-2xl text-[15px] leading-6 text-ink-2 ${center ? "mx-auto" : ""}`}>{description}</p>
    )}
  </div>
);

export const container = "mx-auto max-w-7xl px-4 lg:px-6";
const sectionY = "py-16 lg:py-20";

/* ------------------------------------------------------------------ Dải thông báo */

export const HomeAnnouncement: React.FC = () => (
  <div className="bg-ink px-4 py-2 text-center text-[13px] text-white/80">
    <Sparkles size={13} className="mr-1.5 inline align-[-2px] text-lavender" />
    Mới: chọn bài hát và cắt đoạn nhạc nền yêu thích cho thiệp.{" "}
    <Link href="/editor" className="font-semibold text-white! underline underline-offset-2">
      Thử ngay
    </Link>
  </div>
);

/* ------------------------------------------------------------------ Câu hỏi thường gặp */

const FAQ: FaqItem[] = [
  {
    q: "Wedify là gì?",
    a: "Wedify là công cụ tạo thiệp cưới online: chọn mẫu hoặc tự thiết kế, gửi link cho khách, nhận xác nhận tham dự, lời chúc và quà mừng ở một nơi.",
  },
  {
    q: "Tạo thiệp trên Wedify có mất phí không?",
    a: "Bạn có thể tự thiết kế và xem trước miễn phí. Gói Premium mở thêm mẫu dựng sẵn, nhiều thiệp hơn và các tiện ích nâng cao.",
  },
  {
    q: "Khách mời có cần cài ứng dụng không?",
    a: "Không. Khách chỉ cần mở link trên điện thoại hoặc máy tính, thiệp hiển thị ngay trên trình duyệt.",
  },
  {
    q: "Tôi có sửa được thiệp sau khi đã gửi?",
    a: "Được. Mọi thay đổi được cập nhật vào cùng một link, khách mở lại sẽ thấy bản mới nhất.",
  },
  {
    q: "Quà mừng qua QR được nhận như thế nào?",
    a: "Mã QR trỏ thẳng tới tài khoản ngân hàng bạn nhập trong hồ sơ cưới; Wedify không giữ tiền mừng của bạn.",
  },
];

export const HomeFaq: React.FC<{ items?: FaqItem[] }> = ({ items = FAQ }) => (
  <section id="faq" className={`scroll-mt-28 ${container} ${sectionY}`}>
    <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
      <div>
        <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
          Câu hỏi thường gặp<span className="text-primary">.</span>
        </h2>
        <p className="mt-3 mb-0 text-[15px] leading-6 text-ink-2">
          Chưa thấy câu trả lời bạn cần?{" "}
          <Link href="/dashboard/feedback" className="font-semibold text-link!">
            Gửi câu hỏi cho chúng tôi
          </Link>
          .
        </p>
        <Image
          src={`${IMG}/home/scene-faq.webp`}
          alt=""
          width={1200}
          height={800}
          unoptimized
          className="mt-7 hidden h-auto w-full rounded-[28px] lg:block"
        />
      </div>
      <FaqList items={items} />
    </div>
  </section>
);

/* ------------------------------------------------------------------ Kêu gọi cuối trang */

export const HomeCta: React.FC = () => (
  <section className="px-4 pb-16 lg:px-6 lg:pb-20">
    <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-canvas lg:flex lg:min-h-[420px] lg:items-center">
      <div className="px-6 pt-10 pb-2 sm:px-10 lg:w-[54%] lg:py-14 lg:pl-14">
        <h2 className="m-0 text-balance text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
          Sẵn sàng gửi lời mời đến những người thương?
        </h2>
        <p className="mt-3 mb-0 max-w-xl text-[15px] leading-6 text-ink">
          Bắt đầu miễn phí, chỉ mất vài phút để có tấm thiệp đầu tiên.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/templates" variant="primary" size="lg">
            Chọn mẫu thiệp
          </ButtonLink>
          <MemberLink href="/register" memberHref="/dashboard" memberLabel="Vào bảng điều khiển" className={buttonClass("default", "lg")}>
            Đăng ký tài khoản
          </MemberLink>
        </div>
      </div>
      <div className="relative -mt-2 h-72 max-lg:[mask-image:linear-gradient(to_bottom,transparent,black_35%)] sm:-mt-24 sm:h-96 sm:-z-10 lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
        <Image src={`${IMG}/home/scene-closing.webp`} alt="" fill unoptimized className="object-cover object-right" />
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ Chân trang */

const FOOTER_COLUMNS = [
  {
    title: "Sản phẩm",
    links: [
      { label: "Mẫu thiệp online", href: "/templates" },
      { label: "Trình thiết kế thiệp", href: "/editor" },
      { label: "Video dạm ngõ", href: "/video-dam-ngo" },
      { label: "Màn hình LED đám cưới", href: "/man-hinh-led-dam-cuoi" },
      { label: "Thiệp của tôi", href: "/dashboard/invitations" },
      { label: "Xác nhận tham dự (RSVP)", href: "/dashboard/rsvp" },
      { label: "Sổ lời chúc", href: "/dashboard/wishes" },
      { label: "Mừng cưới qua QR", href: "/dashboard/gifts" },
      { label: "Bảng giá", href: "/pricing" },
    ],
  },
  {
    title: "Tài nguyên",
    links: [
      ...BLOG_LINKS,
      { label: "Hướng dẫn sử dụng", href: "/guides" },
      { label: "Câu hỏi thường gặp", href: "/#faq" },
      { label: "Khám phá sản phẩm", href: "/#products" },
      { label: "Gửi góp ý", href: "/dashboard/feedback" },
      { label: "Đăng ký tài khoản", href: "/register" },
    ],
  },
  {
    title: "Pháp lý",
    links: LEGAL_LINKS.map((doc) => ({ label: doc.title, href: legalHref(doc.slug) })),
  },
];

/** Biểu tượng TikTok (lucide không có icon thương hiệu này) */
const TikTokIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 3.4-2.47V9.67a5.73 5.73 0 0 0-.8-.06 5.7 5.7 0 0 0-5.7 5.7 5.7 5.7 0 0 0 5.7 5.69 5.7 5.7 0 0 0 5.69-5.69V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.25-1.48Z" />
  </svg>
);

/** Điền địa chỉ trang thật vào `href`; mục còn trống thì chân trang không hiện. */
const SOCIAL_LINKS = [
  { label: "Facebook", href: "", icon: <Facebook size={16} /> },
  { label: "Instagram", href: "", icon: <Instagram size={16} /> },
  { label: "TikTok", href: "", icon: <TikTokIcon size={15} /> },
].filter((link) => link.href);

/** Chân trang: khối màu mực bo tròn — giới thiệu + mạng xã hội, 3 cột liên kết, dòng bản quyền. */
export const HomeFooter: React.FC = () => (
  <footer className="px-3 pt-6 pb-3 lg:px-6">
    <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-ink text-white/65">
      {/* Quầng màu chủ đạo nhẹ ở góc, gợi màu logo */}
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-32 -bottom-48 h-96 w-96 rounded-full bg-lavender/10 blur-3xl" />

      <div className="relative grid grid-cols-2 gap-x-6 gap-y-10 px-6 pt-12 pb-10 md:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-12 lg:pt-14">
        <div className="col-span-2 max-w-xs md:col-span-1">
          <Link href="/" aria-label="Wedify – trang chủ" className="inline-flex rounded-2xl bg-white px-3.5 py-2">
            <Image src={`${IMG}/brand/logo-web.png`} alt="Wedify" width={110} height={29} style={{ objectFit: "contain" }} />
          </Link>
          <p className="mt-5 mb-0 text-sm leading-6">
            Nền tảng tạo thiệp cưới online có nhạc nền, bản đồ, xác nhận tham dự và mừng cưới qua QR — giúp cặp đôi gửi
            lời mời thật tinh tế.
          </p>
          {SOCIAL_LINKS.length > 0 && (
            <div className="mt-5 flex gap-2">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  title={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white! transition-colors hover:bg-primary"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          )}
        </div>

        {FOOTER_COLUMNS.map((col) => (
          <div key={col.title}>
            <div className="mb-4 text-sm font-semibold text-white">{col.title}</div>
            <ul className="m-0 flex flex-col gap-2.5 p-0">
              {col.links.map((link) => (
                <li key={link.label} className="list-none">
                  <Link href={link.href} className="text-sm text-white/65! transition-colors hover:text-lavender!">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="relative mx-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 py-5 text-[13px] sm:flex-row lg:mx-12">
        <span>© {new Date().getFullYear()} Wedify. Bảo lưu mọi quyền.</span>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/feedback" className="inline-flex items-center gap-1.5 text-white/65! transition-colors hover:text-white!">
            <Mail size={14} />
            Liên hệ hỗ trợ
          </Link>
          <a href="#top" className="inline-flex items-center gap-1 text-white/65! transition-colors hover:text-white!">
            <ArrowUp size={14} />
            Lên đầu trang
          </a>
        </div>
      </div>
    </div>
    <CookieNotice />
  </footer>
);
