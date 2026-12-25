import React from "react";
import Image from "next/image";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ivoryKeepsakeTemplate } from "@/data/ivoryKeepsakeTemplate";
import { oliveGroveTemplate } from "@/data/oliveGroveTemplate";
import { templateDetailHref } from "@/features/templates/catalog";
import { container } from "./HomeSections";

const HERO_POINTS = ["Miễn phí để bắt đầu", "Khách không cần cài ứng dụng", "Gửi rồi vẫn sửa được"];

const OLIVE = oliveGroveTemplate;
const IVORY = ivoryKeepsakeTemplate;

/** Các đoạn thật của hai mẫu thiệp, chụp ở cỡ điện thoại; tấm giữa cao nhất, hai bên thấp và nghiêng dần */
const FAN = [
  { image: "invite-ivory-couple", template: IVORY, className: "mt-24 -rotate-6 lg:mt-28" },
  { image: "invite-olive-story", template: OLIVE, className: "mt-14 -rotate-4 lg:mt-16" },
  { image: "invite-ivory-cover", template: IVORY, className: "mt-6 -rotate-2 lg:mt-7" },
  { image: "invite-olive-cover", template: OLIVE, className: "" },
  { image: "invite-ivory-story", template: IVORY, className: "mt-6 rotate-2 lg:mt-7" },
  { image: "invite-olive-couple", template: OLIVE, className: "mt-14 rotate-4 lg:mt-16" },
  { image: "hero-vuon-o-liu", template: OLIVE, className: "mt-24 rotate-6 lg:mt-28" },
];

export const HomeHero: React.FC = () => (
  <section className="relative isolate overflow-hidden pt-10 lg:pt-14">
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
      {FAN.map(({ image, template, className }, index) => {
        const first = FAN.findIndex((item) => item.template === template) === index;
        return (
          <Link
            key={image}
            href={templateDetailHref(template.id)}
            // Mỗi mẫu chỉ một tấm nhận phím Tab và trình đọc màn hình, các tấm còn lại trỏ cùng chỗ
            aria-label={first ? `Xem mẫu ${template.name}` : undefined}
            aria-hidden={first ? undefined : true}
            tabIndex={first ? undefined : -1}
            style={{ animationDelay: `${Math.abs(index - 3) * 70}ms` }}
            className={`home-card-rise block w-40 shrink-0 overflow-hidden rounded-2xl bg-surface-muted shadow-[0_18px_40px_-18px_rgba(31,32,64,0.45)] ring-1 ring-line transition-[translate] duration-300 hover:-translate-y-2 lg:w-[218px] lg:rounded-[20px] ${className}`}
          >
            <Image
              src={`/assets/images/home/${image}.webp`}
              alt={first ? `Mẫu thiệp cưới online ${template.name}` : ""}
              width={780}
              height={1560}
              // Khai rộng hơn khung thật để ảnh vẫn nét khi tấm thiệp nghiêng
              sizes="(min-width: 1024px) 320px, 200px"
              loading="eager"
              className="block h-auto w-full"
            />
          </Link>
        );
      })}
    </div>
  </section>
);
