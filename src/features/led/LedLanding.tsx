"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Download,
  GalleryHorizontalEnd,
  LayoutTemplate,
  Link2,
  ListMusic,
  MonitorPlay,
  MoonStar,
  MousePointer2,
  Play,
  Ratio,
  Repeat,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { ButtonLink, buttonClass } from "@/components/ui/ButtonLink";
import { Dialog } from "@/components/ui/Dialog";
import type { FaqItem } from "@/components/ui/FaqList";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { Art, HomeFaq, HomeFooter, SectionTitle } from "@/features/home/components/HomeSections";
import type { LedKind } from "./led";
import { LedTemplateStage } from "./LedTemplateStage";
import { LED_TEMPLATE_GROUPS, templatesOf, type LedTemplate, type LedTemplateGroup } from "./ledTemplates";

// Trang giới thiệu công khai của Video dạm ngõ và Màn hình LED: cùng bố cục, khác nội dung.
// Mọi khung xem trước là khung chiếu thật (LedStage), không phải ảnh chụp.

interface LandingCopy {
  title: string;
  lead: string;
  points: string[];
  /** Mẫu đổi nhanh ở khung lớn đầu trang */
  hero: string[];
  create: string;
  galleryTitle: string;
  galleryLead: string;
  featureTitle: string;
  features: Array<{ icon: LucideIcon; title: string; text: string }>;
  stepTitle: string;
  steps: Array<{ title: string; text: string }>;
  faq: FaqItem[];
  other: { title: string; text: string; cta: string; href: string; art: string };
}

const DASHBOARD: Record<LedKind, string> = { video: "/dashboard/videos", led: "/dashboard/led" };

const COPY: Record<LedKind, LandingCopy> = {
  video: {
    title: "Video dạm ngõ chiếu trên TV",
    lead: "Tên hai bạn trên tranh giấy đỏ vàng, sen hồng hay đêm trăng chuyển động. Chọn mẫu, sửa chữ rồi tải file MP4 về chiếu trong ngày lễ.",
    points: ["Tạo thử miễn phí", "Không cần cài phần mềm", "Tải về Full HD hoặc 4K"],
    hero: ["giay-do-vang", "giay-sen-hong", "dem-trang-quat", "bien-may-xanh"],
    create: "Tạo video",
    galleryTitle: "Chọn một mẫu để bắt đầu",
    galleryLead: "Bấm vào mẫu để xem chuyển động. Đổi mẫu lúc nào cũng được, tên và ngày vẫn giữ nguyên.",
    featureTitle: "Làm riêng cho phòng khách ngày lễ",
    features: [
      { icon: Repeat, title: "Lặp không thấy vết nối", text: "Video dài 20 giây, đoạn cuối nối liền đoạn đầu nên TV phát lặp cả buổi vẫn mượt." },
      { icon: MoonStar, title: "Có ngày âm lịch", text: "Nhập ngày dương, dòng ngày âm tự tính theo lịch Việt Nam và sửa lại được." },
      { icon: MousePointer2, title: "Chỉnh chữ tự do", text: "Kéo, xoay, nhóm, đổi font và màu từng dòng như khi thiết kế thiệp." },
      { icon: LayoutTemplate, title: "Mẫu theo từng không gian", text: "Lễ gia tiên, vườn cưới, tranh giấy cắt hay cổ tích. Mỗi mẫu có kiểu chữ riêng hợp với cảnh." },
      { icon: Download, title: "File MP4 dễ phát", text: "Chép vào USB cắm TV, hoặc gửi cho đội trang trí và bên cho thuê màn hình." },
      { icon: Link2, title: "Phát bằng link", text: "TV có trình duyệt thì mở thẳng link phát, không cần tải file." },
    ],
    stepTitle: "Ba bước là có video",
    steps: [
      { title: "Chọn mẫu", text: "Tên và ngày lấy sẵn từ hồ sơ cưới nếu bạn đã điền." },
      { title: "Sửa chữ và nền", text: "Thêm tên hai họ, lời chào, ngày âm; mọi thay đổi tự lưu." },
      { title: "Tải về và chiếu", text: "Lấy file MP4, cắm USB vào TV rồi bật chế độ lặp lại." },
    ],
    faq: [
      { q: "Video dài bao lâu?", a: "20 giây, làm để phát lặp lại. Khi bật chế độ lặp trên TV, video chạy liên tục mà không thấy chỗ nối." },
      { q: "Video có nhạc không?", a: "Có, nếu bạn thêm bài ở tab Âm nhạc: chọn đoạn bắt đầu và độ dài video khi tải về. Không thêm bài thì video không tiếng, hợp khi buổi lễ mở nhạc riêng bằng loa." },
      { q: "TV nào phát được?", a: "File là MP4 H.264, định dạng phần lớn TV có cổng USB đều đọc được. Nên cắm thử trước ngày lễ; nếu TV không phát được bản 4K, hãy tải bản Full HD." },
      { q: "Tải video cần trình duyệt nào?", a: "Video được dựng ngay trên máy bạn, nên dùng Chrome hoặc Edge bản mới trên máy tính." },
      { q: "Tạo video có mất phí không?", a: "Tài khoản miễn phí tạo được 3 video và tải về bình thường. Cần thêm thì nâng cấp lẻ từng video hoặc dùng gói trả phí." },
    ],
    other: {
      title: "Tiệc cưới có màn LED sân khấu?",
      text: "Tạo màn hình tên cô dâu chú rể có pháo hoa, tim bay và danh sách nhạc, mở bằng một link.",
      cta: "Xem màn hình LED",
      href: "/man-hinh-led-dam-cuoi",
      art: "/assets/images/dashboard/led-screen.webp",
    },
  },
  led: {
    title: "Màn hình LED đám cưới",
    lead: "Tên cô dâu chú rể trên màn sân khấu, TV đón khách hay máy chiếu. Mở một link là chiếu, sửa trên điện thoại là màn hình đổi theo.",
    points: ["Tạo thử miễn phí", "Không cần cài phần mềm", "Đủ tỉ lệ màn ngang và dọc"],
    hero: ["dem-trang-quat", "vuon-thien-nga", "may-keo-hong", "bien-may-xanh"],
    create: "Tạo màn hình",
    galleryTitle: "Mẫu cho sân khấu của bạn",
    galleryLead: "Bấm vào mẫu để xem chuyển động. Đổi mẫu lúc nào cũng được, tên và ngày vẫn giữ nguyên.",
    featureTitle: "Sẵn sàng cho ngày tiệc",
    features: [
      { icon: MonitorPlay, title: "Mở link là chiếu", text: "Máy tính nối màn LED chỉ cần trình duyệt. Đổi chữ trên điện thoại, màn hình cập nhật sau ít giây." },
      { icon: GalleryHorizontalEnd, title: "Nhiều trang tự chuyển", text: "Lời chào, tên hai bạn, ngày cưới, lời cảm ơn lần lượt hiện ra, tối đa 8 trang mỗi màn hình." },
      { icon: Ratio, title: "Vừa mọi khung màn", text: "16:9, 21:9, 32:9, 4:3, màn dọc 9:16, 3:4 hoặc nhập đúng số điểm ảnh của vách LED." },
      { icon: WandSparkles, title: "Phông nền và hiệu ứng", text: "Tranh giấy cắt lớp, vườn thiên nga, đêm trăng hoặc không gian lễ cưới, thêm pháo hoa, tim bay, giấy màu." },
      { icon: ListMusic, title: "Danh sách nhạc", text: "Xếp sẵn các bài muốn mở, phát lần lượt hoặc trộn bài trong lúc chiếu." },
      { icon: Download, title: "Có file MP4 dự phòng", text: "Tải cả màn hình thành video đúng cỡ màn LED, chiếu được khi chỗ tiệc không có mạng." },
    ],
    stepTitle: "Ba bước là lên màn hình",
    steps: [
      { title: "Chọn mẫu và tỉ lệ", text: "Hỏi bên cho thuê kích thước màn LED rồi chọn đúng khung." },
      { title: "Sửa chữ và nhạc", text: "Tên và ngày lấy sẵn từ hồ sơ cưới, thêm lời chào và danh sách nhạc." },
      { title: "Mở link tại tiệc", text: "Gửi link cho đội kỹ thuật, nhấn phím F để chiếu toàn màn hình." },
    ],
    faq: [
      { q: "Cần thiết bị gì để chiếu?", a: "Một máy tính có trình duyệt nối với màn LED, TV hoặc máy chiếu. Nên mở thử trên đúng máy đó trước giờ tiệc." },
      { q: "Có cần mạng không?", a: "Cần mạng khi mở link lần đầu và để nhận các thay đổi bạn sửa. Hãy mở sẵn link trước giờ đón khách, hoặc tải file MP4 để chiếu không cần mạng." },
      { q: "Màn LED của nhà hàng có kích thước lạ thì sao?", a: "Chọn khung Tuỳ chỉnh rồi nhập số điểm ảnh ngang và dọc mà bên cho thuê cung cấp." },
      { q: "Sao nhạc chưa phát khi mở link?", a: "Trình duyệt chỉ cho phát tiếng sau khi có người bấm. Bấm vào màn hình một lần là nhạc chạy." },
      { q: "Tạo màn hình có mất phí không?", a: "Tài khoản miễn phí tạo được 3 màn hình, trình chiếu và tải về bình thường. Cần thêm thì nâng cấp lẻ từng màn hình hoặc dùng gói trả phí." },
    ],
    other: {
      title: "Sắp có lễ dạm ngõ, đám hỏi?",
      text: "Làm video nền giấy đỏ vàng, sen hồng, đêm trăng có tên hai bạn, tải về chiếu trên TV phòng khách.",
      cta: "Xem video dạm ngõ",
      href: "/video-dam-ngo",
      art: "/assets/images/dashboard/video-engagement.webp",
    },
  },
};

const container = "mx-auto max-w-7xl px-4 lg:px-6";
const sectionY = "py-16 lg:py-20";

const chip = (active: boolean) =>
  `h-9 rounded-full border px-4 text-sm font-medium transition-colors ${
    active ? "border-primary bg-primary-soft text-link" : "border-line bg-white text-ink-2 hover:border-line-strong"
  }`;

/** Khung quanh màn hình ở đầu trang: TV trên kệ hoặc vách LED trên bục sân khấu */
const HeroFrame: React.FC<{ kind: LedKind; children: React.ReactNode }> = ({ kind, children }) =>
  kind === "video" ? (
    <div>
      <div className="rounded-[20px] bg-ink p-2 shadow-xl sm:p-3">{children}</div>
      <div aria-hidden className="mx-auto h-4 w-1/4 bg-ink/80" />
      <div aria-hidden className="mx-auto h-2 w-1/2 rounded-full bg-ink/80" />
    </div>
  ) : (
    <div>
      <div className="rounded-lg bg-ink p-1.5 shadow-xl">{children}</div>
      <div aria-hidden className="mx-auto h-3 w-[94%] bg-lavender/60" />
      <div aria-hidden className="mx-auto h-3 w-full rounded-b-lg bg-lavender/35" />
    </div>
  );

/** Thẻ mẫu: chỉ dựng khung chiếu khi cuộn gần tới, đứng yên cho nhẹ, đưa chuột vào thì chạy; bấm để xem lớn */
const TemplateCard: React.FC<{ template: LedTemplate; kind: LedKind; onOpen: () => void }> = ({ template, kind, onOpen }) => {
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "300px" },
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={cardRef}>
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={(event) => event.pointerType === "mouse" && setPlaying(true)}
        onPointerLeave={() => setPlaying(false)}
        aria-label={`Xem mẫu ${template.label}`}
        className="group relative block w-full overflow-hidden rounded-2xl bg-ink shadow-sm ring-1 ring-line transition-shadow hover:shadow-md"
      >
        {near ? (
          <LedTemplateStage template={template} kind={kind} paused={!playing} className="w-full" />
        ) : (
          <div className="aspect-video w-full bg-surface-muted" />
        )}
        {!playing && (
          <span aria-hidden className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink">
            <Play size={14} className="translate-x-px" />
          </span>
        )}
      </button>
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="m-0 truncate text-sm font-semibold text-ink">{template.label}</h3>
          <p className="m-0 truncate text-xs leading-5 text-ink-3">{template.hint}</p>
        </div>
        <ButtonLink href={`${DASHBOARD[kind]}?template=${template.key}`}>Dùng mẫu</ButtonLink>
      </div>
    </div>
  );
};

export const LedLanding: React.FC<{ kind: LedKind }> = ({ kind }) => {
  const copy = COPY[kind];
  const templates = templatesOf(kind);
  const heroTemplates = copy.hero.flatMap((key) => templates.filter((item) => item.key === key));
  const [heroKey, setHeroKey] = useState(copy.hero[0]);
  const hero = heroTemplates.find((item) => item.key === heroKey) ?? templates[0];
  const [group, setGroup] = useState<LedTemplateGroup | "all">("all");
  const [opened, setOpened] = useState<LedTemplate | null>(null);
  // Đóng hộp xem mẫu rồi mới bỏ nội dung, để hộp không xẹp lại lúc đang trượt ra
  const [previewOpen, setPreviewOpen] = useState(false);
  useEffect(() => {
    if (previewOpen) return;
    const timer = window.setTimeout(() => setOpened(null), 300);
    return () => window.clearTimeout(timer);
  }, [previewOpen]);
  const groups = (Object.keys(LED_TEMPLATE_GROUPS) as LedTemplateGroup[]).filter((key) => templates.some((item) => item.group === key));

  return (
    <div id="top" className="min-h-screen bg-surface-subtle">
      <HomeHeader />
      <main>
        <section className={`${container} grid items-center gap-10 pt-10 pb-16 lg:grid-cols-[1fr_1.35fr] lg:gap-14 lg:pt-16 lg:pb-20`}>
          <div>
            <h1 className="m-0 text-[34px] font-semibold leading-[1.15] text-ink lg:text-[48px]">
              {copy.title}
              <span className="text-primary">.</span>
            </h1>
            <p className="mt-4 mb-0 text-base leading-7 text-ink-2">{copy.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href={DASHBOARD[kind]} variant="primary" size="lg">
                {copy.create}
              </ButtonLink>
              <a href="#mau" className={buttonClass("default", "lg")}>
                Xem các mẫu
              </a>
            </div>
            <ul className="mt-6 mb-0 flex flex-wrap gap-x-5 gap-y-1.5 p-0 text-[13px] leading-5 text-ink-3">
              {copy.points.map((point) => (
                <li key={point} className="flex list-none items-center gap-2">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0">
            <HeroFrame kind={kind}>
              <LedTemplateStage key={hero.key} template={hero} kind={kind} className="w-full rounded-lg" />
            </HeroFrame>
            <div role="group" aria-label="Đổi mẫu xem trước" className="mt-5 flex flex-wrap justify-center gap-2">
              {heroTemplates.map((item) => (
                <button key={item.key} type="button" aria-pressed={item.key === hero.key} onClick={() => setHeroKey(item.key)} className={chip(item.key === hero.key)}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="mau" className={`scroll-mt-24 bg-white ${sectionY}`}>
          <div className={container}>
            <SectionTitle title={copy.galleryTitle} description={copy.galleryLead} />
            <div role="group" aria-label="Lọc mẫu" className="mb-8 flex flex-wrap justify-center gap-2">
              {(["all", ...groups] as const).map((key) => (
                <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key)} className={chip(group === key)}>
                  {key === "all" ? "Tất cả" : LED_TEMPLATE_GROUPS[key]}
                </button>
              ))}
            </div>
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {templates
                .filter((item) => group === "all" || item.group === group)
                .map((item) => (
                  <TemplateCard
                    key={item.key}
                    template={item}
                    kind={kind}
                    onOpen={() => {
                      setOpened(item);
                      setPreviewOpen(true);
                    }}
                  />
                ))}
            </div>
          </div>
        </section>

        <section className={`${container} ${sectionY}`}>
          <SectionTitle title={copy.featureTitle} />
          <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {copy.features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <Icon size={22} strokeWidth={1.7} className="mt-0.5 shrink-0 text-link" />
                <div>
                  <h3 className="m-0 text-base font-semibold text-ink">{title}</h3>
                  <p className="mt-1 mb-0 text-sm leading-6 text-ink-2">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={`bg-white ${sectionY}`}>
          <div className={container}>
            <SectionTitle title={copy.stepTitle} />
            <ol className="m-0 grid gap-8 p-0 md:grid-cols-3">
              {copy.steps.map((step, index) => (
                <li key={step.title} className="list-none border-t-2 border-primary pt-5">
                  <div className="text-[28px] font-semibold leading-none text-link tabular-nums">{index + 1}</div>
                  <h3 className="mt-3 mb-0 text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1.5 mb-0 text-sm leading-6 text-ink-2">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <HomeFaq items={copy.faq} />

        <section className="px-4 pb-16 lg:px-6 lg:pb-20">
          <div className="mx-auto grid max-w-7xl items-center gap-6 rounded-[32px] bg-primary-soft px-6 py-10 sm:px-10 md:grid-cols-[1fr_auto] lg:px-14">
            <div>
              <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-ink lg:text-[34px]">{copy.other.title}</h2>
              <p className="mt-3 mb-0 max-w-xl text-[15px] leading-6 text-ink-2">{copy.other.text}</p>
              <ButtonLink href={copy.other.href} variant="primary" size="lg" className="mt-6">
                {copy.other.cta}
              </ButtonLink>
            </div>
            <Art src={copy.other.art} size={200} className="mx-auto" />
          </div>
        </section>
      </main>
      <HomeFooter />

      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} title={opened?.label ?? "Xem mẫu"}>
        {opened && (
          <>
            <LedTemplateStage template={opened} kind={kind} className="w-full rounded-xl" />
            <div className="mt-4 flex justify-end">
              <ButtonLink href={`${DASHBOARD[kind]}?template=${opened.key}`} variant="primary">
                Dùng mẫu này
              </ButtonLink>
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
};
