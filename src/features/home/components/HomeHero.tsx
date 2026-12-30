import React, { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { templateDetailHref, templateMorphName } from "@/features/templates/catalog";
import { container } from "./HomeSections";

const HERO_POINTS = ["Miễn phí để bắt đầu", "Khách không cần cài ứng dụng", "Gửi rồi vẫn sửa được"];

/**
 * Bảy mẫu có thật trong kho, bấm vào mở trang mẫu. Ảnh `hero-card-<id>.webp` chụp phần đầu của mẫu (800×1600).
 * Tấm giữa cao nhất, hai bên thấp và nghiêng dần.
 */
const FAN: { id: string; name: string; className: string }[] = [
  { id: "lotus-aodai", name: "Áo dài hoa sen", className: "mt-24 -rotate-6 lg:mt-28" },
  { id: "navy-rose", name: "Hồng xanh navy", className: "mt-14 -rotate-4 lg:mt-16" },
  { id: "green-letter", name: "Thư xanh lá", className: "mt-6 -rotate-2 lg:mt-7" },
  { id: "sunset-coast", name: "Hoàng hôn biển", className: "" },
  { id: "blush-studio", name: "Hồng khói", className: "mt-6 rotate-2 lg:mt-7" },
  { id: "burgundy-arch", name: "Vòm đỏ đô", className: "mt-14 rotate-4 lg:mt-16" },
  { id: "sage-lantern", name: "Nhà có hỷ", className: "mt-24 rotate-6 lg:mt-28" },
];

export const HomeHero: React.FC = () => (
  <section className="relative isolate overflow-clip pt-10 lg:pt-14">
    {/* Tường và hoa hai bên, mờ dần lên màu nền trang */}
    <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_45%)]">
      <Image src="/assets/images/home/scene-hero.webp" alt="" fill unoptimized loading="eager" className="object-cover object-bottom" />
    </div>
    <div className={`${container} text-center`}>
      <h1 className="mx-auto my-0 max-w-4xl text-balance text-[34px] font-semibold leading-[1.15] text-ink lg:text-[54px]">
        Thiệp cưới online, gửi khách bằng một đường link<span className="text-primary">.</span>
      </h1>
      <p className="mx-auto mt-4 mb-0 max-w-2xl text-pretty text-base leading-7 text-ink-2 lg:text-[17px]">
        Chọn mẫu, thay ảnh và tên hai bạn, thêm nhạc nền và bản đồ. Khách mở trên điện thoại, xác nhận tham dự và gửi lời
        chúc ngay trên thiệp.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/templates" variant="primary" size="lg">
          Chọn mẫu thiệp
        </ButtonLink>
        <ButtonLink href="/editor" size="lg">
          Tự thiết kế
        </ButtonLink>
      </div>
      <ul className="mt-5 mb-0 flex flex-wrap justify-center gap-x-5 gap-y-1.5 p-0 text-[13px] leading-5 text-ink-2">
        {HERO_POINTS.map((point) => (
          <li key={point} className="flex list-none items-center gap-2">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
            {point}
          </li>
        ))}
      </ul>
    </div>

    {/* Tràn hai mép màn hình và cắt ở đáy như xấp thiệp đang rút lên */}
    <div className="mt-9 flex h-[296px] items-start justify-center gap-3 lg:mt-10 lg:h-[412px] lg:gap-5">
      {FAN.map(({ id, name, className }, index) => (
        <Link
          key={id}
          href={templateDetailHref(id)}
          aria-label={`Xem mẫu ${name}`}
          style={{ "--from-center": index - 3, zIndex: 3 - Math.abs(index - 3) } as React.CSSProperties}
          className={`home-card-fan block w-40 shrink-0 overflow-hidden rounded-2xl bg-surface-muted shadow-[0_18px_40px_-18px_rgba(31,32,64,0.45)] ring-1 ring-line focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary lg:w-[218px] lg:rounded-[20px] ${className}`}
        >
          <ViewTransition name={templateMorphName(id)} share="template-morph" default="none">
            <Image
              src={`/assets/images/home/hero-card-${id}.webp`}
              alt=""
              width={800}
              height={1600}
              // Khai rộng hơn khung thật để ảnh vẫn nét khi tấm thiệp nghiêng
              sizes="(min-width: 1024px) 320px, 200px"
              loading="eager"
              className="block h-auto w-full"
            />
          </ViewTransition>
        </Link>
      ))}
    </div>
  </section>
);
