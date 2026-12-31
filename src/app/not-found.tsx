import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EmptyState } from "@/features/dashboard/ui/EmptyState";
import { SiteShell } from "@/features/home/components/SiteShell";

export const metadata: Metadata = { title: "Không tìm thấy trang – Wedify" };

/** Trang 404 chung; khách bấm link thiệp chưa công bố hoặc đã đổi tên cũng tới đây. */
export default function NotFound() {
  return (
    <SiteShell>
      <main className="mx-auto max-w-2xl px-4 pt-12 pb-20 lg:pt-16">
        <h1 className="sr-only">Không tìm thấy trang</h1>
        <div className="rounded-2xl border border-line bg-white">
          <EmptyState
            illustration="invitation-unavailable"
            title="Không tìm thấy trang này"
            description="Nếu bạn mở link thiệp cưới, có thể thiệp chưa được công bố hoặc đã đổi đường dẫn. Hãy hỏi lại người gửi để nhận link mới."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink href="/" variant="primary">
                  Về trang chủ
                </ButtonLink>
                <ButtonLink href="/templates">Xem mẫu thiệp</ButtonLink>
              </div>
            }
          />
        </div>
      </main>
    </SiteShell>
  );
}
