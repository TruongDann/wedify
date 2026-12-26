import React from "react";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { Gem, LifeBuoy, MessageSquareHeart, Palette, Rocket, Send, type LucideIcon } from "lucide-react";
import { Illustration } from "@/features/dashboard/ui/Illustration";
import type { GuideGroupKey } from "../guides";

export const GROUP_ICONS: Record<GuideGroupKey, LucideIcon> = {
  start: Rocket,
  design: Palette,
  send: Send,
  responses: MessageSquareHeart,
  account: Gem,
};

export const formatGuideDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

/** Ô "Chưa tìm thấy câu trả lời?" dẫn sang yêu cầu hỗ trợ và góp ý */
export function GuideHelpCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex flex-col items-center gap-4 rounded-2xl border border-line bg-white px-6 py-6 text-center sm:flex-row sm:text-left ${className}`}
    >
      <Illustration name="empty-support" size={88} />
      <div className="min-w-0 flex-1">
        <div className="text-base font-semibold text-ink">Chưa tìm thấy câu trả lời?</div>
        <p className="mt-1 mb-0 text-sm leading-6 text-ink-2">
          Gửi yêu cầu kèm ảnh chụp màn hình, đội hỗ trợ trả lời ngay trong tài khoản của bạn.
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap justify-center gap-2">
        <Link
          href="/dashboard/support"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white! transition-colors hover:bg-primary-dark"
        >
          <LifeBuoy size={16} />
          Gửi yêu cầu hỗ trợ
        </Link>
        <Link
          href="/dashboard/feedback"
          className="inline-flex h-10 items-center rounded-full border border-line-strong bg-white px-5 text-sm font-semibold text-ink! transition-colors hover:bg-surface-muted"
        >
          Góp ý
        </Link>
      </div>
    </div>
  );
}
