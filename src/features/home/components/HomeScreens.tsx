"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/ButtonLink";

const HomeLiveScreen = dynamic(() => import("./HomeLiveScreen"), { ssr: false });

const IMG = "/assets/images";

/** `key` trùng mã mẫu trong `ledTemplates.ts`; ảnh tĩnh là `home/led-<key>.webp` */
const SCREENS = [
  { key: "bien-may-xanh", name: "Biển mây xanh" },
  { key: "nha-kinh", name: "Nhà kính hoa" },
  { key: "giay-do-vang", name: "Giấy cắt đỏ vàng" },
  { key: "dem-trang-quat", name: "Đêm trăng quạt lụa" },
  { key: "giay-sen-hong", name: "Giấy cắt sen hồng" },
  { key: "tiec-toi", name: "Tiệc tối dây đèn" },
];

/** Màn hình LED trong ảnh hội trường: bấm ảnh nhỏ để đổi cảnh đang chiếu. `heading` dựng ở server cho nhẹ. */
export const HomeScreens: React.FC<{ heading: React.ReactNode }> = ({ heading }) => {
  const [active, setActive] = useState(SCREENS[0]);
  /** Cảnh vừa chiếu, nằm dưới để cảnh mới hiện chồng lên mà không chớp nền đen */
  const [previous, setPrevious] = useState<(typeof SCREENS)[number] | null>(null);
  /** Bản chuyển động khá nặng: chỉ tải trên máy tính, khi cuộn tới, và khi máy không bật giảm chuyển động */
  const [live, setLive] = useState(false);
  const [visible, setVisible] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!stageRef.current) return;
    const capable = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && capable.matches) setLive(true);
    });
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="products" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-4 pb-16 lg:px-6 lg:pb-24">
      {heading}

      {/* Ảnh hội trường 16:9; trên điện thoại phóng to để màn LED chiếm gần hết bề ngang */}
      <div ref={stageRef} className="relative overflow-hidden rounded-[28px] bg-canvas">
        <div className="relative left-1/2 aspect-video w-[150%] -translate-x-1/2 sm:w-[118%] lg:w-full">
          <Image src={`${IMG}/home/scene-stage.webp`} alt="" fill unoptimized className="object-cover" />
          {/* Vị trí màn LED trong ảnh */}
          <div className="absolute top-[7.9%] left-[19.95%] aspect-video w-[60.25%] overflow-hidden bg-ink shadow-[0_0_0_3px_var(--color-ink)]">
            {previous && <Image src={`${IMG}/home/led-${previous.key}.webp`} alt="" fill unoptimized className="object-cover" />}
            <Image
              key={active.key}
              src={`${IMG}/home/led-${active.key}.webp`}
              alt={`Màn hình LED đám cưới mẫu ${active.name}`}
              fill
              unoptimized
              className={`object-cover ${previous ? "pop-in [--pop-from:1.08]" : ""}`}
            />
            {live && <HomeLiveScreen key={`live-${active.key}`} templateKey={active.key} paused={!visible} />}
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Đổi cảnh đang chiếu"
        className="-mx-4 mt-6 flex [scrollbar-width:none] gap-3 overflow-x-auto px-4 py-1 lg:justify-center [&::-webkit-scrollbar]:hidden"
      >
        {SCREENS.map((screen) => {
          const selected = screen.key === active.key;
          return (
            <button key={screen.key} type="button" aria-pressed={selected} onClick={() => {
                if (selected) return;
                setPrevious(active);
                setActive(screen);
              }} className="group press w-[132px] shrink-0 text-center">
              <span
                className={`block overflow-hidden rounded-xl border-2 bg-white p-0.5 transition-colors ${
                  selected ? "border-primary" : "border-line group-hover:border-lavender"
                }`}
              >
                <Image src={`${IMG}/home/led-${screen.key}.webp`} alt="" width={720} height={405} sizes="132px" className="block h-auto w-full rounded-lg" />
              </span>
              <span className={`mt-1.5 block truncate text-[13px] leading-5 ${selected ? "font-semibold text-link" : "text-ink-2"}`}>{screen.name}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/man-hinh-led-dam-cuoi" variant="primary" size="lg">
          Xem cả 20 mẫu màn LED
        </ButtonLink>
        <ButtonLink href="/video-dam-ngo" size="lg">
          Video dạm ngõ
        </ButtonLink>
      </div>
    </section>
  );
};
