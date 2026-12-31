"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { useRouter } from "next/navigation";
import { ChevronDown, Mail, Menu, Search, Sparkles } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { BLOG_LINKS } from "../blogLinks";
import { useIsLoggedIn } from "../hooks/useIsLoggedIn";

/** Menu con của "Sản phẩm" trên thanh ngang; trong menu điện thoại hiện thẳng từng dòng */
const PRODUCT_LINKS = [
  { href: "/templates", label: "Thiệp cưới online" },
  { href: "/video-dam-ngo", label: "Video dạm ngõ" },
  { href: "/man-hinh-led-dam-cuoi", label: "Màn hình LED đám cưới" },
  { href: "/#products", label: "Tất cả sản phẩm" },
];

const PRODUCTS_HREF = "/#products";

const NAV_LINKS = [
  { href: "/templates", label: "Mẫu thiệp" },
  { href: "/editor", label: "Trình thiết kế" },
  { href: PRODUCTS_HREF, label: "Sản phẩm" },
  { href: "/pricing", label: "Bảng giá" },
  { href: "/guides", label: "Hướng dẫn" },
  ...BLOG_LINKS,
];

/** Ô tìm mẫu thiệp (Enter để tìm) */
export const TemplateSearch: React.FC<{ onSearch: (query: string) => void; size?: "md" | "lg"; className?: string }> = ({
  onSearch,
  size = "md",
  className = "",
}) => {
  const [value, setValue] = useState("");
  const lg = size === "lg";
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(value.trim());
      }}
      className={`flex items-center gap-2 rounded-full border border-line-strong bg-white/90 pl-4 transition-colors focus-within:border-primary ${
        lg ? "h-14 pr-1.5 shadow-[0_12px_32px_-16px_rgba(31,32,64,0.3)]" : "h-10 pr-1"
      } ${className}`}
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Tìm mẫu thiệp theo tên, chủ đề…"
        aria-label="Tìm mẫu thiệp"
        className={`min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-4 ${lg ? "text-base" : "text-sm"}`}
      />
      <button
        type="submit"
        aria-label="Tìm"
        className={`flex shrink-0 items-center justify-center rounded-full bg-primary text-white hover:bg-accent transition-colors ${
          lg ? "h-11 w-11" : "h-8 w-8"
        }`}
      >
        <Search size={lg ? 18 : 15} />
      </button>
    </form>
  );
};

/** Thanh trên trang chủ: viên kính nổi bo tròn, thu hẹp lại khi cuộn; nút chính phồng bóng theo logo. */
export const HomeHeader: React.FC = () => {
  const router = useRouter();
  const isLoggedIn = useIsLoggedIn();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Có khoảng đệm (thu ở > 64px, mở lại ở < 16px) để header không bật qua lại quanh ngưỡng,
  // và chỉ đọc vị trí cuộn một lần mỗi khung hình
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 16 : y > 64));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-0 z-30 px-3 pt-3 lg:px-6">
      <div
        data-scrolled={scrolled}
        className={`home-glass relative mx-auto backdrop-blur-xl backdrop-saturate-150 flex h-16 items-center gap-4 rounded-full border border-white/80 pr-2 pl-4 sm:pl-5 ${
          scrolled ? "max-w-5xl" : "max-w-7xl"
        }`}
      >
        <Link href="/" aria-label="Wedify – trang chủ" className="group flex shrink-0 items-center">
          <Image
            src="/assets/images/brand/logo-web.png"
            alt="Wedify"
            width={112}
            height={30}
            style={{ objectFit: "contain" }}
            priority
          />
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden flex-1 items-center justify-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => {
            const item = (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-2 text-[15px] xl:px-3.5 font-medium text-ink-2! transition-colors hover:bg-primary-soft hover:text-link!"
              >
                {link.label}
                {link.href === PRODUCTS_HREF && <ChevronDown size={15} aria-hidden />}
              </Link>
            );
            return link.href === PRODUCTS_HREF ? (
              <div key={link.href} className="group/menu relative">
                {item}
                {/* Khoảng đệm trên nối liền với nút để đưa chuột xuống không bị đóng */}
                <div className="invisible absolute top-full left-1/2 -translate-x-1/2 pt-2 opacity-0 transition-[opacity,visibility] duration-150 group-focus-within/menu:visible group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:opacity-100">
                  <ul className="m-0 origin-top scale-92 list-none rounded-2xl border border-line bg-white p-1.5 shadow-lg transition-[scale] duration-350 ease-spring-soft group-focus-within/menu:scale-100 group-hover/menu:scale-100">
                    {PRODUCT_LINKS.map((product) => (
                      <li key={product.href}>
                        <Link
                          href={product.href}
                          className="block whitespace-nowrap rounded-xl px-3.5 py-2 text-sm text-ink-2! transition-colors hover:bg-primary-soft hover:text-link!"
                        >
                          {product.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              item
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:ml-0">
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="home-clay-btn press flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-semibold text-white!"
            >
              <Mail size={16} />
              Thiệp của tôi
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden h-11 items-center whitespace-nowrap rounded-full px-4 text-[15px] font-medium text-ink-2! transition-colors hover:bg-primary-soft hover:text-link! sm:flex"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="home-clay-btn press group flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold text-white! sm:px-5"
              >
                <Sparkles
                  size={16}
                  className="fill-white/90"
                />
                <span className="sm:hidden">Tạo thiệp</span>
                <span className="hidden sm:inline">Tạo thiệp miễn phí</span>
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label="Mở menu"
            onClick={() => setMenuOpen(true)}
            className="home-clay-soft press flex h-11 w-11 items-center justify-center rounded-full text-ink hover:text-link lg:hidden"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} placement="right" title="Menu">
        <TemplateSearch
          onSearch={(q) => {
            setMenuOpen(false);
            router.push(`/templates${q ? `?q=${encodeURIComponent(q)}` : ""}`);
          }}
          className="mb-4"
        />
        <nav aria-label="Menu" className="flex flex-col gap-1">
          {NAV_LINKS.flatMap((link) => (link.href === PRODUCTS_HREF ? PRODUCT_LINKS.slice(1) : [link])).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-full px-3.5 py-2.5 text-[15px] font-medium text-ink-2! transition-colors hover:bg-primary-soft hover:text-link!"
            >
              {link.label}
            </Link>
          ))}
          {!isLoggedIn && (
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="rounded-full px-3.5 py-2.5 text-[15px] font-medium text-ink-2! transition-colors hover:bg-primary-soft hover:text-link!"
            >
              Đăng nhập
            </Link>
          )}
        </nav>
      </Dialog>
    </header>
  );
};
