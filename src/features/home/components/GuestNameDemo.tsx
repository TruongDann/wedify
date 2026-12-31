"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

const FONT = "Great Vibes";
const SAMPLES = ["Cô Hạnh", "Anh Tuấn và gia đình", "Nhóm bạn cấp ba"];

/** Gõ tên khách, chữ trên tấm thiệp giấy trong ảnh đổi theo ngay */
export const GuestNameDemo: React.FC = () => {
  const [name, setName] = useState(SAMPLES[0]);
  /** Tăng khi bấm tên gợi ý, để tên trên thiệp hiện lại có chuyển động; gõ tay thì chữ đổi thẳng */
  const [picked, setPicked] = useState(0);
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Font chữ viết tay (và bộ tải font) chỉ tải khi người xem cuộn gần tới
  useEffect(() => {
    if (!ref.current) return;
    let alive = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void import("@/utils/fontLoader")
          .then((loader) => loader.loadGoogleFonts([FONT]))
          .finally(() => alive && setReady(true));
      },
      { rootMargin: "400px" },
    );
    observer.observe(ref.current);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="grid items-center gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
      <div>
        <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
          Mỗi khách một tấm thiệp ghi đúng tên<span className="text-primary">.</span>
        </h2>
        <p className="mt-3 mb-0 max-w-lg text-[15px] leading-6 text-ink-2">
          Nhập danh sách khách một lần, mỗi người có một link riêng để bạn gửi qua Zalo hay Messenger. Gõ thử một cái tên:
        </p>
        <label htmlFor="guest-name-demo" className="mt-6 block text-sm font-medium text-ink-2">
          Tên khách mời
        </label>
        <input
          id="guest-name-demo"
          value={name}
          maxLength={32}
          autoComplete="off"
          onChange={(event) => setName(event.target.value)}
          placeholder="Ví dụ: Cô Hạnh"
          className="mt-1.5 h-12 w-full max-w-md rounded-[10px] border border-line-strong bg-white px-4 text-base text-ink outline-none transition-colors placeholder:text-ink-4 focus:border-primary"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {SAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              aria-pressed={name === sample}
              onClick={() => {
                setName(sample);
                setPicked((count) => count + 1);
              }}
              className={`h-9 rounded-full border px-4 text-sm font-medium press ${
                name === sample ? "border-primary bg-primary-soft text-link" : "border-line bg-white text-ink-2 hover:border-line-strong"
              }`}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      <div className="relative aspect-5/4 overflow-hidden rounded-[28px] bg-canvas sm:aspect-3/2">
        {/* Trên điện thoại phóng to để tấm thiệp chiếm gần hết khung */}
        <div className="@container absolute top-1/2 left-[-7%] aspect-3/2 w-[132%] -translate-y-1/2 sm:left-0 sm:w-full">
          <Image src="/assets/images/home/scene-guest.webp" alt="" fill unoptimized className="object-cover" />
          {/* Khớp với tấm thiệp trắng trong ảnh */}
          <div className="absolute top-[13.4%] left-[8.2%] flex h-[70.6%] w-[69.6%] flex-col items-center justify-center px-[4cqw] text-center text-ink">
            <p className="m-0 text-[2.5cqw] leading-none font-medium tracking-[0.24em]">TRÂN TRỌNG KÍNH MỜI</p>
            <p
              aria-live="polite"
              style={{ fontFamily: `"${FONT}", cursive` }}
              className={`mt-[3cqw] mb-0 max-w-full text-[8.4cqw] leading-[1.3] text-balance break-words text-primary transition-opacity ${ready ? "" : "opacity-0"}`}
            >
              <span key={picked} className={picked ? "pop-in inline-block" : "inline-block"}>
                {name.trim() || "Quý khách"}
              </span>
            </p>
            <p className="mt-[2.6cqw] mb-0 text-[3cqw] leading-[1.55] text-ink-2">
              đến dự bữa tiệc thân mật mừng lễ thành hôn
              <br /> của chúng mình
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
