"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { buttonClass } from "@/components/ui/ButtonLink";
import { Callout } from "@/features/dashboard/ui/Callout";
import { Illustration } from "@/features/dashboard/ui/Illustration";
import { SiteShell } from "@/features/home/components/SiteShell";

export default function BlogError({ reset }: { reset: () => void }) {
  const router = useRouter();
  // Lỗi xảy ra ở server nên phải tải lại dữ liệu; chỉ `reset` thì hiện lại đúng lỗi cũ
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <SiteShell>
      <main className="mx-auto max-w-3xl px-4 pt-12 pb-20">
        <Callout
          tone="error"
          media={<Illustration name="error-offline" size={48} />}
          action={
            <button type="button" onClick={retry} className={buttonClass()}>
              Thử lại
            </button>
          }
        >
          Chưa tải được bài viết. Bạn thử lại sau ít phút nhé.
        </Callout>
      </main>
    </SiteShell>
  );
}
