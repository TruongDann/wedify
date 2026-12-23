"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Button, Collapse } from "antd";
import { ArrowRight, ArrowUp, Facebook, Instagram, Mail, Sparkles } from "lucide-react";
import { LEGAL_LINKS, legalHref } from "@/features/legal/links";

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
export const SectionTitle: React.FC<{ eyebrow?: string; title: string; description?: string; center?: boolean }> = ({
  eyebrow,
  title,
  description,
  center = true,
}) => (
  <div className={`mb-10 ${center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}`}>
    {eyebrow && <div className="mb-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-link">{eyebrow}</div>}
    <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
      {title}
      {!/[?!.]$/.test(title) && <span className="text-primary">.</span>}
    </h2>
    {description && (
      <p className={`mt-3 mb-0 max-w-2xl text-[15px] leading-6 text-ink-2 ${center ? "mx-auto" : ""}`}>{description}</p>
    )}
  </div>
);

const container = "mx-auto max-w-7xl px-4 lg:px-6";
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

/* ------------------------------------------------------------------ Bạn muốn làm gì hôm nay */

const QUICK_ACTIONS = [
  {
    title: "Chọn mẫu dựng sẵn",
    description: "Điền tên, ngày, địa điểm là có thiệp hoàn chỉnh.",
    img: `${IMG}/dashboard/template-library.webp`,
    bg: "bg-primary-soft",
    href: "/templates",
  },
  {
    title: "Tự thiết kế",
    description: "Kéo thả chữ, ảnh, khung và hiệu ứng theo ý bạn.",
    img: `${IMG}/home/home-step-design.webp`,
    bg: "bg-lavender/30",
    href: "/editor",
  },
  {
    title: "Gửi và quản lý khách",
    description: "Link mời riêng từng khách, xem ai xác nhận tham dự.",
    img: `${IMG}/home/home-step-share.webp`,
    bg: "bg-surface-muted",
    href: "/dashboard/invitations",
  },
];

export const HomeQuickActions: React.FC = () => (
  <section className={`${container} ${sectionY}`}>
    <SectionTitle title="Bạn muốn làm gì hôm nay?" />
    <div className="grid gap-4 md:grid-cols-3">
      {QUICK_ACTIONS.map((action) => (
        <Link
          key={action.title}
          href={action.href}
          className={`group flex flex-col items-center rounded-3xl px-6 pt-8 pb-6 text-center ${action.bg}`}
        >
          <h3 className="m-0 text-xl font-semibold text-ink">{action.title}</h3>
          <p className="mt-1.5 mb-0 text-sm text-ink-2">{action.description}</p>
          <Art src={action.img} size={200} className="mt-4" />
          <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-link">
            Bắt đầu <ArrowRight size={15} />
          </span>
        </Link>
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ Khám phá sản phẩm (bento) */

export const HomeProducts: React.FC<{ isLoggedIn: boolean }> = ({ isLoggedIn }) => (
  <section id="products" className={`scroll-mt-28 ${container} ${sectionY}`}>
    <SectionTitle eyebrow="Khám phá" title="Mọi thứ cho một đám cưới trọn vẹn" />
    <div className="grid gap-4 md:grid-cols-2">
      <div className="relative grid items-center gap-4 overflow-hidden rounded-[28px] bg-gradient-to-br from-primary to-accent p-8 text-white md:col-span-2 md:grid-cols-[1fr_auto] lg:p-10">
        <div>
          <h3 className="m-0 text-[28px] font-semibold text-white lg:text-[34px]">Thiệp cưới online</h3>
          <p className="mt-2 mb-6 max-w-lg text-[15px] leading-6 text-white/80">
            Mẫu thiệp có sẵn hiệu ứng, nhạc nền, bản đồ và xác nhận tham dự, hiển thị đẹp trên mọi điện thoại.
          </p>
          <Link href="/templates">
            <Button shape="round" size="large" className="border-0! bg-white! font-semibold! text-link!">
              Xem mẫu thiệp
            </Button>
          </Link>
        </div>
        <Art src={`${IMG}/home/home-hero.webp`} size={260} className="mx-auto" />
      </div>

      {[
        {
          title: "Trình thiết kế",
          description: "Tự thiết kế với chữ, ảnh, khung cắt, hình trang trí và hiệu ứng — miễn phí.",
          img: `${IMG}/home/home-step-design.webp`,
          bg: "bg-lavender/30",
          cta: "Mở trình thiết kế",
          href: "/editor",
        },
        {
          title: "Gói Premium",
          description: "Mở mọi mẫu dựng sẵn, thêm số thiệp và tiện ích nâng cao.",
          img: `${IMG}/dashboard/upgrade-premium.webp`,
          bg: "bg-primary-soft",
          cta: "Xem các gói",
          href: "/dashboard/plan",
        },
        {
          title: "Sổ lời chúc và quà mừng",
          description: "Khách gửi lời chúc, tặng tim; bạn đổi tim sang tiền và rút về ngân hàng.",
          img: `${IMG}/dashboard/hearts-exchange.webp`,
          bg: "bg-surface-muted",
          cta: "Xem lời chúc",
          href: isLoggedIn ? "/dashboard/wishes" : "/register",
        },
        {
          title: "Danh sách khách mời",
          description: "Chia nhóm khách, tạo link mời riêng và gửi qua Zalo, Messenger.",
          img: `${IMG}/dashboard/empty-invitations.webp`,
          bg: "bg-white border border-line",
          cta: "Quản lý khách",
          href: isLoggedIn ? "/dashboard/invitations" : "/register",
        },
        {
          title: "Video dạm ngõ",
          description: "Video nền giấy đỏ vàng, sen hồng, đêm trăng có tên hai bạn, tải về chiếu trên TV.",
          img: `${IMG}/dashboard/video-engagement.webp`,
          bg: "bg-primary-soft",
          cta: "Xem mẫu video",
          href: "/video-dam-ngo",
        },
        {
          title: "Màn hình LED",
          description: "Tên cô dâu chú rể trên màn sân khấu với pháo hoa, tim bay và danh sách nhạc.",
          img: `${IMG}/dashboard/led-screen.webp`,
          bg: "bg-lavender/30",
          cta: "Xem mẫu màn hình",
          href: "/man-hinh-led-dam-cuoi",
        },
      ].map((card) => (
        <div key={card.title} className={`flex items-center gap-4 overflow-hidden rounded-[28px] p-7 ${card.bg}`}>
          <div className="min-w-0 flex-1">
            <h3 className="m-0 text-[22px] font-semibold text-ink">{card.title}</h3>
            <p className="mt-1.5 mb-5 text-sm leading-6 text-ink-2">{card.description}</p>
            <Link href={card.href}>
              <Button shape="round">{card.cta}</Button>
            </Link>
          </div>
          <Art src={card.img} size={132} className="hidden sm:block" />
        </div>
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ Tổ chức tiệc */

const HOSTING = [
  { img: `${IMG}/home/home-step-share.webp`, title: "Gửi theo cách của bạn", description: "Chia sẻ link qua Zalo, Messenger, tin nhắn hoặc mã QR chỉ trong vài giây." },
  { img: `${IMG}/dashboard/empty-rsvp.webp`, title: "Biết ai sẽ đến", description: "Theo dõi xác nhận tham dự theo thời gian thực và số người đi cùng." },
  { img: `${IMG}/home/home-organize.webp`, title: "Luôn ngăn nắp", description: "Khách mời, lời chúc, quà mừng và thống kê từng thiệp ở một nơi." },
];

export const HomeHosting: React.FC = () => (
  <section className={`bg-white ${sectionY}`}>
    <div className={container}>
      <SectionTitle title="Tổ chức đám cưới còn nhiều việc hơn một tấm thiệp. Wedify lo phần đó." />
      <div className="grid gap-8 md:grid-cols-3">
        {HOSTING.map((item) => (
          <div key={item.title} className="flex flex-col items-center text-center">
            <Art src={item.img} size={140} />
            <h3 className="mt-4 mb-0 text-lg font-semibold text-ink">{item.title}</h3>
            <p className="mt-1.5 mb-0 max-w-xs text-sm leading-6 text-ink-3">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ Câu hỏi thường gặp */

export interface FaqItem {
  q: string;
  a: string;
}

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
        <Art src={`${IMG}/dashboard/empty-feedback.webp`} size={160} className="mt-6 hidden lg:block" />
      </div>
      <Collapse
        accordion
        bordered={false}
        defaultActiveKey="0"
        expandIconPlacement="end"
        className="bg-transparent!"
        items={items.map((item, i) => ({
          key: String(i),
          label: <span className="text-[15px] font-semibold text-ink">{item.q}</span>,
          children: <p className="m-0 text-sm leading-6 text-ink-2">{item.a}</p>,
          className: "mb-3 overflow-hidden rounded-2xl! border! border-line! bg-white!",
        }))}
      />
    </div>
  </section>
);

/* ------------------------------------------------------------------ Kêu gọi cuối trang */

export const HomeCta: React.FC<{ isLoggedIn: boolean }> = ({ isLoggedIn }) => (
  <section className="px-4 pb-16 lg:px-6 lg:pb-20">
    <div className="relative mx-auto grid max-w-7xl items-center gap-6 overflow-hidden rounded-[32px] bg-gradient-to-br from-primary to-accent px-6 py-10 sm:px-10 md:grid-cols-[1fr_auto] lg:px-14 lg:py-14">
      <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="relative">
        <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-white lg:text-[36px]">
          Sẵn sàng gửi lời mời đến những người thương?
        </h2>
        <p className="mt-3 mb-0 max-w-xl text-[15px] leading-6 text-white/80">
          Bắt đầu miễn phí — chỉ mất vài phút để có tấm thiệp đầu tiên.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/templates">
            <Button shape="round" size="large" className="border-0! bg-white! font-semibold! text-link!">
              Chọn mẫu thiệp
            </Button>
          </Link>
          <Link href={isLoggedIn ? "/dashboard" : "/register"}>
            <Button shape="round" size="large" ghost className="font-semibold!">
              {isLoggedIn ? "Vào bảng điều khiển" : "Đăng ký tài khoản"}
            </Button>
          </Link>
        </div>
      </div>
      <Art src={`${IMG}/home/home-cheers.webp`} size={220} className="relative mx-auto hidden md:block" />
    </div>
  </section>
);

/* ------------------------------------------------------------------ Chân trang */

/** Mạng xã hội chưa có địa chỉ thật nên tạm để "#". */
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

const SOCIAL_LINKS = [
  { label: "Facebook", href: "#", icon: <Facebook size={16} /> },
  { label: "Instagram", href: "#", icon: <Instagram size={16} /> },
  { label: "TikTok", href: "#", icon: <TikTokIcon size={15} /> },
];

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
  </footer>
);
