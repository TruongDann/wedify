import React from "react";
import Image from "next/image";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ivoryKeepsakeTemplate } from "@/data/ivoryKeepsakeTemplate";
import { oliveGroveTemplate } from "@/data/oliveGroveTemplate";
import { templateDetailHref } from "@/features/templates/catalog";
import { container } from "./HomeSections";

const HERO_POINTS = ["Miễn phí để bắt đầu", "Khách không cần cài ứng dụng", "Gửi rồi vẫn sửa được"];

/** Màn hình đầu của hai mẫu thiệp thật, chụp ở cỡ điện thoại */
const HeroPhone: React.FC<{ template: string; name: string; image: string; className: string }> = ({ template, name, image, className }) => (
  <Link
    href={templateDetailHref(template)}
    aria-label={`Xem mẫu ${name}`}
    className={`absolute block overflow-hidden rounded-[13%/6.5%] border-[6px] border-ink bg-ink shadow-xl transition-transform duration-300 hover:-translate-y-1.5 ${className}`}
  >
    <Image
      src={image}
      alt={`Mẫu thiệp cưới online ${name}`}
      width={468}
      height={936}
      sizes="(min-width: 1024px) 270px, 45vw"
      loading="eager"
      className="block h-auto w-full rounded-[10%/5%]"
    />
  </Link>
);

export const HomeHero: React.FC = () => (
  <section className={`${container} grid items-center gap-12 pt-10 pb-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-16 lg:pb-10`}>
    <div>
      <h1 className="m-0 text-balance text-[34px] font-semibold leading-[1.15] text-ink lg:text-[52px]">
        Thiệp cưới online, gửi khách bằng một đường link<span className="text-primary">.</span>
      </h1>
      <p className="mt-4 mb-0 max-w-xl text-base leading-7 text-ink-2 lg:text-[17px]">
        Chọn mẫu, thay ảnh và tên hai bạn, thêm nhạc nền và bản đồ. Khách mở trên điện thoại, xác nhận tham dự và gửi lời
        chúc ngay trên thiệp.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <ButtonLink href="/templates" variant="primary" size="lg">
          Chọn mẫu thiệp
        </ButtonLink>
        <ButtonLink href="/editor" size="lg">
          Tự thiết kế
        </ButtonLink>
      </div>
      <ul className="mt-6 mb-0 flex flex-wrap gap-x-5 gap-y-1.5 p-0 text-[13px] leading-5 text-ink-3">
        {HERO_POINTS.map((point) => (
          <li key={point} className="flex list-none items-center gap-2">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
            {point}
          </li>
        ))}
      </ul>
    </div>
    <div className="relative mx-auto aspect-[1/0.98] w-full max-w-[540px] overflow-hidden rounded-[32px] bg-lavender/35">
      <HeroPhone
        template={oliveGroveTemplate.id}
        name={oliveGroveTemplate.name}
        image={`/assets/images/home/hero-vuon-o-liu.webp`}
        className="top-[8%] left-[7%] w-[45%] -rotate-3"
      />
      <HeroPhone
        template={ivoryKeepsakeTemplate.id}
        name={ivoryKeepsakeTemplate.name}
        image={`/assets/images/home/hero-ky-vat-nga.webp`}
        className="top-[13%] right-[7%] w-[47%] rotate-2"
      />
    </div>
  </section>
);
