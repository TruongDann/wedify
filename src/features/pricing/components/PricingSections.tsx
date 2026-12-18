"use client";

import React from "react";
import Link from "next/link";
import { Collapse, Skeleton } from "antd";
import {
  ArrowRight,
  Check,
  Crown,
  Eye,
  HeartHandshake,
  Image as ImageIcon,
  Link2,
  Mails,
  Minus,
  Sparkles,
  Timer,
  UsersRound,
} from "lucide-react";
import { formatNumber, giftShare, type PlanInfo } from "@/features/dashboard/api";
import { Art } from "@/features/home/components/HomeSections";
import { legalHref } from "@/features/legal/links";
import type { PlanTierName } from "@/lib/auth";


const IMG = "/assets/images";
const container = "mx-auto max-w-7xl px-4 lg:px-6";

/* ------------------------------------------------------------------ Định dạng hạn mức */

/** 0 (hoặc âm) nghĩa là không giới hạn */
const limit = (value: number, unit = "") => (value > 0 ? `${formatNumber(value)}${unit ? ` ${unit}` : ""}` : "Không giới hạn");

const storage = (months: number) => {
  if (months <= 0) return "Không thời hạn";
  if (months % 12 === 0) return `${months / 12} năm`;
  return `${months} tháng`;
};

const TEMPLATE_ACCESS: Record<PlanTierName, string> = {
  FREE: "Mẫu miễn phí",
  BASIC: "Mẫu miễn phí + Basic",
  PREMIUM: "Tất cả mẫu",
};

/** Lời giới thiệu, ảnh minh hoạ cho từng gói (dữ liệu gói vẫn lấy từ API) */
const TIER_META: Record<PlanTierName, { tagline: string; art: string }> = {
  FREE: { tagline: "Thử tạo và gửi tấm thiệp đầu tiên", art: `${IMG}/dashboard/empty-invitations.webp` },
  BASIC: { tagline: "Đủ đầy cho một đám cưới trọn vẹn", art: `${IMG}/dashboard/welcome-rings.webp` },
  PREMIUM: { tagline: "Cao cấp, nhiều thiệp, lưu giữ lâu dài", art: `${IMG}/dashboard/upgrade-premium.webp` },
};

const FEATURED_TIER: PlanTierName = "BASIC";

const FEATURES: { key: "hasWatermarkRemoval" | "hasCustomMusic" | "hasCustomFont" | "hasZenAi"; label: string }[] = [
  { key: "hasWatermarkRemoval", label: "Bỏ logo Wedify trên thiệp" },
  { key: "hasCustomMusic", label: "Tải nhạc nền riêng" },
  { key: "hasCustomFont", label: "Font chữ tuỳ chọn" },
  { key: "hasZenAi", label: "Trợ lý AI viết lời mời" },
];

const LIMIT_ROWS: { label: string; icon: React.ElementType; value: (plan: PlanInfo) => string }[] = [
  { label: "Số thiệp có thể tạo", icon: Mails, value: (p) => limit(p.maxInvitations, "thiệp") },
  { label: "Ảnh mỗi thiệp", icon: ImageIcon, value: (p) => limit(p.maxImages, "ảnh") },
  { label: "Khách mời có link riêng", icon: UsersRound, value: (p) => limit(p.maxGuestsPerInvitation ?? 0, "khách mỗi thiệp") },
  { label: "Lượt xem tối đa", icon: Eye, value: (p) => limit(p.maxViews, "lượt") },
  { label: "Thời hạn lưu thiệp", icon: Timer, value: (p) => storage(p.storageDurationMonths) },
  { label: "Mẫu thiệp", icon: Sparkles, value: (p) => TEMPLATE_ACCESS[p.tier] ?? "Mẫu miễn phí" },
  { label: "Nhận quà bằng tim", icon: HeartHandshake, value: (p) => giftShare(p.giftSharePercent) },
];

/* ------------------------------------------------------------------ Đầu trang + thẻ gói */

interface PlansProps {
  plans: PlanInfo[];
  loading: boolean;
  isLoggedIn: boolean;
}

export const PricingHero: React.FC<PlansProps> = (props) => (
  <section className="relative overflow-hidden pt-10 pb-16 lg:pt-14 lg:pb-24">
    {/* Quầng màu nền */}
    <div aria-hidden className="pointer-events-none absolute top-10 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-lavender/25 blur-3xl" />
    <div aria-hidden className="pointer-events-none absolute top-60 -right-40 h-96 w-96 rounded-full bg-azure-soft blur-3xl" />

    <div className={`relative ${container}`}>
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="m-0 text-balance text-[34px] font-semibold leading-[1.15] text-ink lg:text-[52px]">
          Chọn gói cho ngày trọng đại<span className="text-primary">.</span>
        </h1>
        <p className="mx-auto mt-4 mb-0 max-w-xl text-[15px] leading-6 text-ink-2 lg:text-base">
          Mọi gói đều có trình thiết kế thiệp kéo thả. Nâng cấp để có thêm thiệp, thêm ảnh, nhạc riêng và lưu thiệp lâu hơn.
        </p>
      </div>

      <div className="mt-20">
        <PlanCards {...props} />
      </div>
      <p className="mx-auto mt-8 mb-0 max-w-2xl text-center text-[13px] leading-5 text-ink-3">
        Trả một lần, không tự gia hạn. Xem{" "}
        <Link href={legalHref("chinh-sach-thanh-toan")} className="font-medium text-link! hover:underline">
          chính sách thanh toán
        </Link>{" "}
        và{" "}
        <Link href={legalHref("chinh-sach-hoan-tien")} className="font-medium text-link! hover:underline">
          chính sách hoàn tiền
        </Link>
        .
      </p>
    </div>
  </section>
);

const PlanCards: React.FC<PlansProps> = ({ plans, loading, isLoggedIn }) => {
  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-[28px] border border-line bg-white p-7">
            <Skeleton active paragraph={{ rows: 8 }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-14 lg:grid-cols-3 lg:gap-6">
      {plans.map((plan) => (
        <PlanCard key={plan.id} plan={plan} isLoggedIn={isLoggedIn} />
      ))}
    </div>
  );
};

const PlanCard: React.FC<{ plan: PlanInfo; isLoggedIn: boolean }> = ({ plan, isLoggedIn }) => {
  const featured = plan.tier === FEATURED_TIER;
  const isFree = plan.price <= 0;
  const meta = TIER_META[plan.tier] ?? TIER_META.FREE;

  // Gói miễn phí: vào chọn mẫu (hoặc đăng ký); gói trả phí: mở thanh toán ở trang gói (chưa đăng nhập thì đăng nhập trước)
  const checkoutHref = `/dashboard/plan?checkout=${plan.tier}`;
  const href = isFree
    ? isLoggedIn
      ? "/dashboard/templates"
      : "/register"
    : isLoggedIn
      ? checkoutHref
      : `/login?next=${encodeURIComponent(checkoutHref)}`;
  const cta = isFree ? "Bắt đầu miễn phí" : `Chọn gói ${plan.name}`;

  const tone = featured
    ? {
        card: "pricing-featured text-white lg:-mt-6",
        muted: "text-white/75",
        label: "text-white/60",
        divider: "border-white/15",
        check: "bg-white/20 text-white",
        off: "text-white/40",
      }
    : {
        card: "border border-line bg-white/90 backdrop-blur",
        muted: "text-ink-3",
        label: "text-ink-4",
        divider: "border-line",
        check: "bg-primary-soft text-link",
        off: "text-ink-4",
      };

  return (
    <article className={`relative flex flex-col rounded-[28px] px-6 pt-8 pb-7 lg:px-7 ${tone.card}`}>
      <Art
        src={meta.art}
        size={featured ? 132 : 112}
        className={`absolute right-4 drop-shadow-xl ${featured ? "-top-14" : "-top-11"}`}
      />

      {featured && (
        <span className="mb-4 inline-flex w-fit items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white">
          <Sparkles size={12} className="fill-white" /> Khuyên dùng
        </span>
      )}
      {plan.tier === "FREE" && (
        <span className="mb-4 inline-flex w-fit items-center gap-1 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-ink-2">
          <Mails size={12} /> Dùng thử
        </span>
      )}
      {plan.tier === "PREMIUM" && (
        <span className="mb-4 inline-flex w-fit items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-link">
          <Crown size={12} /> Cao cấp nhất
        </span>
      )}

      <h2 className={`m-0 text-2xl font-semibold ${featured ? "text-white" : "text-ink"}`}>{plan.name}</h2>
      <p className={`mt-1 mb-0 max-w-[15rem] text-sm leading-5 ${tone.muted}`}>{meta.tagline}</p>

      <div className="mt-6 flex items-end gap-1.5">
        <span className={`text-[44px] font-semibold leading-none tabular-nums ${featured ? "text-white" : "text-ink"}`}>
          {isFree ? "0" : formatNumber(plan.price)}
        </span>
        <span className={`pb-1 text-base font-semibold ${tone.muted}`}>đ</span>
      </div>
      <div className={`mt-2 text-[13px] ${tone.muted}`}>
        {isFree ? "Miễn phí · " : ""}Lưu thiệp {storage(plan.storageDurationMonths).toLowerCase()}
      </div>

      <Link
        href={href}
        className={`mt-6 flex h-12 items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-[filter] ${
          featured
            ? "bg-white text-link! shadow-[0_10px_24px_-12px_rgb(31_32_64/0.6)] hover:brightness-105"
            : isFree
              ? "home-clay-soft text-ink! hover:text-link!"
              : "home-clay-btn text-white!"
        }`}
      >
        {cta} <ArrowRight size={16} />
      </Link>

      <div className={`mt-7 border-t pt-6 ${tone.divider}`}>
        <div className={`mb-3 text-xs font-semibold uppercase tracking-[0.08em] ${tone.label}`}>Hạn mức</div>
        <ul className="m-0 list-none flex flex-col gap-2.5 p-0">
          {LIMIT_ROWS.map((row) => (
            <li key={row.label} className="flex items-center justify-between gap-3 text-sm">
              <span className={`flex items-center gap-2 ${tone.muted}`}>
                <row.icon size={15} className="shrink-0" />
                {row.label}
              </span>
              <span className={`text-right font-semibold ${featured ? "text-white" : "text-ink"}`}>{row.value(plan)}</span>
            </li>
          ))}
        </ul>

        <div className={`mt-6 mb-3 text-xs font-semibold uppercase tracking-[0.08em] ${tone.label}`}>Tính năng</div>
        <ul className="m-0 list-none flex flex-col gap-2.5 p-0">
          {FEATURES.map((f) => {
            const on = Boolean(plan[f.key]);
            return (
              <li
                key={f.key}
                className={`flex items-center gap-2.5 text-sm ${on ? (featured ? "text-white" : "text-ink") : `${tone.off} line-through`}`}
              >
                {on ? (
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${tone.check}`}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <Minus size={14} />
                  </span>
                )}
                {f.label}
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------ Sau khi gửi thiệp (minh hoạ) */

const RSVP_SAMPLE = [
  { name: "Cô Lan và gia đình", people: "3 người", going: true },
  { name: "Anh Minh", people: "1 người", going: true },
  { name: "Bạn Tuấn", people: "—", going: false },
  { name: "Chị Hoa", people: "2 người", going: true },
];

const GUEST_SAMPLE = [
  { name: "Cô Lan", slug: "co-lan", seen: "Đã xem 3 lần" },
  { name: "Anh Minh", slug: "anh-minh", seen: "Đã xem 1 lần" },
  { name: "Chị Hoa", slug: "chi-hoa", seen: "Chưa xem" },
  { name: "Bạn Tuấn", slug: "ban-tuan", seen: "Chưa gửi" },
];

export const PricingShowcase: React.FC = () => (
  <section className={`${container} pb-16 lg:pb-24`}>
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <div className="mb-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-link">Sau khi gửi thiệp</div>
      <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
        Theo dõi khách mời ngay trên Wedify<span className="text-primary">.</span>
      </h2>
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      {/* Xác nhận tham dự */}
      <div className="flex min-w-0 flex-col rounded-[28px] bg-primary-soft p-5 sm:p-6 lg:p-8">
        <div className="flex items-center gap-2 text-link">
          <UsersRound size={18} />
          <span className="text-sm font-semibold">Xác nhận tham dự</span>
        </div>
        <h3 className="mt-3 mb-0 text-xl font-semibold text-ink">Biết ai đến, ai vắng để chốt số bàn</h3>
        <p className="mt-2 mb-0 text-sm leading-6 text-ink-2">
          Khách bấm xác nhận ngay trên thiệp kèm số người đi cùng, bạn xem tổng hợp ở một nơi.
        </p>

        <div aria-hidden className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-[0_20px_40px_-28px_rgb(31_32_64/0.45)]">
          <div className="grid grid-cols-3 gap-2">
            {[
              { n: "64", l: "Phản hồi" },
              { n: "118", l: "Người tham dự" },
              { n: "12", l: "Không đến" },
            ].map((s) => (
              <div key={s.l} className="min-w-0 rounded-xl bg-surface-subtle px-2.5 py-2.5 sm:px-3">
                <div className="text-xl font-semibold text-ink tabular-nums">{s.n}</div>
                <div className="truncate text-xs text-ink-3">{s.l}</div>
              </div>
            ))}
          </div>
          <ul className="m-0 mt-3 list-none divide-y divide-line-subtle p-0">
            {RSVP_SAMPLE.map((g) => (
              <li key={g.name} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                <span className="min-w-0 truncate text-ink">{g.name}</span>
                <span className="flex shrink-0 items-center gap-2 sm:gap-3">
                  <span className="text-ink-3">{g.people}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      g.going ? "bg-primary-soft text-link" : "bg-surface-muted text-ink-3"
                    }`}
                  >
                    {g.going ? "Sẽ tham dự" : "Vắng mặt"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Link riêng từng khách */}
      <div className="flex min-w-0 flex-col rounded-[28px] bg-white p-5 ring-1 ring-line sm:p-6 lg:p-8">
        <div className="flex items-center gap-2 text-link">
          <Link2 size={18} />
          <span className="text-sm font-semibold">Link mời riêng</span>
        </div>
        <h3 className="mt-3 mb-0 text-xl font-semibold text-ink">Mỗi khách một đường dẫn có tên riêng</h3>
        <p className="mt-2 mb-0 text-sm leading-6 text-ink-2">
          Thiệp hiện đúng tên người nhận. Bạn biết khách đã mở thiệp hay chưa để nhắc khéo.
        </p>

        <div aria-hidden className="mt-6 flex flex-col gap-2.5">
          {GUEST_SAMPLE.map((g, i) => (
            <div
              key={g.slug}
              className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-[0_14px_30px_-24px_rgb(31_32_64/0.5)] sm:ml-(--step)"
              style={{ "--step": `${i * 16}px` } as React.CSSProperties}
            >
              <span className="home-clay-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white">
                {g.name.split(" ").pop()?.[0]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-ink">{g.name}</div>
                <div className="truncate text-xs text-ink-3">/invitation/minh-lan?g={g.slug}</div>
              </div>
              <span className={`shrink-0 text-xs font-medium ${g.seen.startsWith("Chưa") ? "text-ink-4" : "text-link"}`}>
                {g.seen}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ Bảng so sánh */

export const PricingCompare: React.FC<{ plans: PlanInfo[]; loading: boolean }> = ({ plans, loading }) => {
  if (loading || plans.length === 0) return null;

  const rows: { label: string; render: (plan: PlanInfo) => React.ReactNode }[] = [
    ...LIMIT_ROWS.map((row) => ({ label: row.label, render: (p: PlanInfo) => row.value(p) })),
    ...FEATURES.map((f) => ({
      label: f.label,
      render: (p: PlanInfo) =>
        p[f.key] ? (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary-soft text-link">
            <Check size={13} strokeWidth={3} aria-label="Có" />
          </span>
        ) : (
          <Minus size={15} className="inline text-ink-4" aria-label="Không" />
        ),
    })),
  ];

  return (
    <section id="compare" className={`${container} pb-16 lg:pb-24`}>
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
          So sánh chi tiết các gói<span className="text-primary">.</span>
        </h2>
        <p className="mt-3 mb-0 text-[15px] leading-6 text-ink-2">Giá niêm yết bằng VNĐ.</p>
      </div>

      <div className="overflow-x-auto rounded-[28px] border border-line bg-white">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-[34%] px-6 py-5 text-left text-[13px] font-semibold text-ink-3">Tính năng</th>
              {plans.map((plan) => (
                <th
                  key={plan.id}
                  className={`px-4 py-5 text-center ${plan.tier === FEATURED_TIER ? "bg-primary-soft" : ""}`}
                >
                  <div className="text-base font-semibold text-ink">{plan.name}</div>
                  <div className="mt-0.5 text-[13px] font-medium text-ink-3 tabular-nums">
                    {plan.price > 0 ? `${formatNumber(plan.price)}đ` : "Miễn phí"}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-line-subtle">
                <td className="px-6 py-3.5 text-ink-2">{row.label}</td>
                {plans.map((plan) => (
                  <td
                    key={plan.id}
                    className={`px-4 py-3.5 text-center font-medium text-ink ${plan.tier === FEATURED_TIER ? "bg-primary-soft" : ""}`}
                  >
                    {row.render(plan)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ Câu hỏi thường gặp */

const FAQ = [
  {
    q: "Tôi có thể nâng cấp gói sau khi đã tạo thiệp không?",
    a: "Được. Vào Bảng điều khiển → Gói dịch vụ và chọn Nâng cấp gói. Thiệp đã tạo vẫn giữ nguyên, chỉ được mở thêm hạn mức và tính năng.",
  },
  {
    q: "Thanh toán như thế nào?",
    a: "Chuyển khoản ngân hàng qua mã QR. Chọn gói, quét mã bằng app ngân hàng với đúng nội dung chuyển khoản, gói sẽ tự kích hoạt sau khi Wedify nhận được tiền.",
  },
  {
    q: "Thời hạn lưu thiệp là gì?",
    a: "Là khoảng thời gian thiệp của bạn còn mở được qua đường link. Gói càng cao thì thiệp được lưu càng lâu, để bạn giữ làm kỷ niệm sau ngày cưới.",
  },
  {
    q: "Lượt xem tối đa được tính thế nào?",
    a: "Mỗi lần khách mở thiệp được tính là một lượt xem. Hạn mức là tổng lượt xem của các thiệp trong tài khoản.",
  },
  {
    q: "Gói miễn phí dùng được những mẫu nào?",
    a: "Gói Free dùng các mẫu miễn phí. Gói Basic mở thêm mẫu Basic, còn Premium dùng được tất cả mẫu trong thư viện.",
  },
];

export const PricingFaq: React.FC = () => (
  <section className={`${container} pb-16 lg:pb-24`}>
    <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
      <div>
        <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
          Câu hỏi về gói<span className="text-primary">.</span>
        </h2>
        <p className="mt-3 mb-0 text-[15px] leading-6 text-ink-2">
          Cần tư vấn chọn gói?{" "}
          <Link href="/dashboard/feedback" className="font-semibold text-link!">
            Gửi câu hỏi cho chúng tôi
          </Link>
          .
        </p>
        <Art src={`${IMG}/dashboard/empty-history.webp`} size={160} className="mt-6 hidden lg:block" />
      </div>
      <Collapse
        accordion
        bordered={false}
        defaultActiveKey="0"
        expandIconPlacement="end"
        className="bg-transparent!"
        items={FAQ.map((item, i) => ({
          key: String(i),
          label: <span className="text-[15px] font-semibold text-ink">{item.q}</span>,
          children: <p className="m-0 text-sm leading-6 text-ink-2">{item.a}</p>,
          className: "mb-3 overflow-hidden rounded-2xl! border! border-line! bg-white!",
        }))}
      />
    </div>
  </section>
);
