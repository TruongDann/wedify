import React from "react";
import Image from "next/image";
import { CalendarHeart, Check, MapPin, MessageSquareHeart, Music } from "lucide-react";
import { ButtonLink, buttonClass } from "@/components/ui/ButtonLink";
import { editorTemplateHref } from "@/data/editorTemplates";
import { ivoryKeepsakeTemplate } from "@/data/ivoryKeepsakeTemplate";
import { oliveGroveTemplate } from "@/data/oliveGroveTemplate";
import { templateDetailHref } from "@/features/templates/catalog";
import { GuestNameDemo } from "./GuestNameDemo";
import { SectionTitle, container } from "./HomeSections";
import { MemberLink } from "./MemberLink";

const IMG = "/assets/images";
const sectionY = "py-16 lg:py-24";

/* ------------------------------------------------------------------ Mẫu thiệp */

const TEMPLATES = [
  {
    template: oliveGroveTemplate,
    text: "Vòng lá ô liu, giấy nỉ xanh và con dấu sáp. Hợp tiệc ngoài trời, tiệc trưa.",
    scene: "scene-olive",
    front: "invite-olive-cover",
    back: "invite-olive-couple",
  },
  {
    template: ivoryKeepsakeTemplate,
    text: "Khung ảnh cổ, đĩa than và hoa rum trên nền vải lanh. Hợp tiệc trong nhà, gam trầm.",
    scene: "scene-ivory",
    front: "invite-ivory-cover",
    back: "invite-ivory-story",
  },
];

export const HomeTemplates: React.FC = () => (
  <section className={`bg-white ${sectionY}`}>
    <div className={container}>
      <SectionTitle title="Chọn mẫu rồi thay tên hai bạn" description="Mẫu nào trong kho cũng dùng được với tài khoản miễn phí, sửa được từng dòng chữ và từng tấm ảnh." />
      <div className="grid gap-5 lg:grid-cols-2">
        {TEMPLATES.map(({ template, text, scene, front, back }) => (
          <article key={template.id} className="relative isolate h-[520px] overflow-hidden rounded-[28px] bg-canvas sm:h-[440px]">
              <Image src={`${IMG}/home/${scene}.webp`} alt="" fill unoptimized className="-z-10 object-cover object-left-bottom" />
            <div className="relative z-10 p-7 sm:w-[47%] sm:pr-4 lg:py-9 lg:pl-9">
              <h3 className="m-0 text-2xl font-semibold text-ink">{template.name}</h3>
              <p className="mt-2 mb-5 text-pretty text-[15px] leading-6 text-ink">{text}</p>
              <div className="flex flex-wrap gap-2">
                <ButtonLink href={editorTemplateHref(template.id)} variant="primary">
                  Dùng mẫu này
                </ButtonLink>
                <ButtonLink href={templateDetailHref(template.id)}>Xem thử</ButtonLink>
              </div>
            </div>
            {[
              { image: back, className: "right-[4%] top-[250px] w-[38%] rotate-3 sm:top-28 sm:w-[29%]" },
              { image: front, className: "left-[12%] top-[225px] w-[44%] -rotate-3 sm:top-12 sm:right-[20%] sm:left-auto sm:w-[33%]" },
            ].map(({ image, className }) => (
              <Image
                key={image}
                src={`${IMG}/home/${image}.webp`}
                alt=""
                width={780}
                height={1560}
                sizes="(min-width: 640px) 320px, 60vw"
                className={`absolute h-auto rounded-2xl shadow-2xl ring-1 ring-ink/10 ${className}`}
              />
            ))}
          </article>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/templates" size="lg">
          Mở kho mẫu
        </ButtonLink>
        <ButtonLink href="/pricing" size="lg">
          Xem bảng giá
        </ButtonLink>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ Tên khách trên thiệp */

export const HomeGuestName: React.FC = () => (
  <section className={`${container} ${sectionY}`}>
    <GuestNameDemo />
  </section>
);

/* ------------------------------------------------------------------ Ba bước */

const STEPS = [
  { title: "Chọn mẫu", text: "Tên, ngày giờ và địa điểm lấy từ hồ sơ cưới, điền một lần là có trên thiệp." },
  { title: "Sửa theo ý mình", text: "Kéo thả chữ và ảnh, đổi màu, chọn đoạn nhạc nền, thêm khối bản đồ hay album." },
  { title: "Gửi cho khách", text: "Xuất bản xong là có link và mã QR. Sửa lại sau khi gửi, khách vẫn mở đúng link cũ." },
];

export const HomeSteps: React.FC = () => (
  <section className={`bg-white ${sectionY}`}>
    <div className={`${container} grid items-center gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-12`}>
      <div>
        <h2 className="m-0 text-[28px] font-semibold leading-[1.2] text-ink lg:text-[36px]">
          Ba bước là gửi được<span className="text-primary">.</span>
        </h2>
        <ol className="mt-7 mb-0 space-y-6 p-0">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex list-none gap-4">
              <span className="w-6 shrink-0 text-2xl font-semibold leading-7 text-link tabular-nums">{index + 1}</span>
              <div>
                <h3 className="m-0 text-lg font-semibold leading-7 text-ink">{step.title}</h3>
                <p className="mt-1 mb-0 text-[15px] leading-6 text-ink-2">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <ButtonLink href="/editor" variant="primary" size="lg" className="mt-8">
          Mở trình thiết kế
        </ButtonLink>
      </div>
      {/* Khung ảnh giữ đúng tỉ lệ 3:2 nên màn hình máy tính luôn khớp vị trí theo % */}
      <div className="relative aspect-3/2 overflow-hidden rounded-[28px] bg-canvas">
        <Image src={`${IMG}/home/scene-laptop.webp`} alt="" fill unoptimized className="object-cover" />
        <div className="absolute top-[10%] left-[9%] h-[57.9%] w-[63.4%] overflow-hidden bg-white">
          <Image
            src={`${IMG}/home/editor-screen.webp`}
            alt="Trình thiết kế thiệp cưới Wedify đang mở mẫu Vườn ô liu"
            fill
            unoptimized
            className="object-cover object-top"
          />
        </div>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ Khách làm được gì trên thiệp */

const REPLIES = [
  { name: "Cô Hạnh", status: "Sẽ đến, 2 người", coming: true },
  { name: "Anh Tuấn", status: "Sẽ đến, 1 người", coming: true },
  { name: "Chị Ngọc Anh", status: "Chưa trả lời", coming: false },
];

const MORE = [
  { icon: MapPin, text: "Bản đồ chỉ đường tới nơi đãi tiệc" },
  { icon: MessageSquareHeart, text: "Sổ lời chúc hiện ngay trên thiệp" },
  { icon: CalendarHeart, text: "Thêm ngày cưới vào lịch điện thoại" },
];

/** Độ cao từng vạch của dải nhạc; đoạn giữa là phần đã chọn */
const WAVE = [30, 46, 38, 62, 54, 80, 66, 94, 72, 100, 84, 70, 92, 58, 76, 50, 64, 40, 52, 34, 44, 28];

const TileText: React.FC<{ title: string; className?: string; children: React.ReactNode }> = ({ title, className = "", children }) => (
  <div className={`relative z-10 p-6 lg:p-7 ${className}`}>
    <h3 className="m-0 text-xl font-semibold text-ink lg:text-[22px]">{title}</h3>
    <p className="mt-1.5 mb-0 text-[15px] leading-6 text-ink">{children}</p>
  </div>
);

/**
 * Ô có ảnh vuông phủ kín. `children` đặt theo % của ảnh và cỡ chữ theo cqw nên luôn khớp với tờ giấy,
 * phong bì trong ảnh dù ô rộng hay hẹp. Ảnh `scene-*` đã xuất sẵn đúng cỡ nên không nén lại (`unoptimized`) để giữ nét.
 */
const SceneTile: React.FC<{ scene: string; title: string; text: string; anchor?: string; className?: string; overlay?: React.ReactNode; children?: React.ReactNode }> = ({
  scene,
  title,
  text,
  anchor = "left-1/2 -translate-x-1/2",
  className = "",
  overlay,
  children,
}) => (
  <div className={`relative isolate h-[max(440px,calc(100vw-2rem))] overflow-hidden rounded-[28px] bg-canvas sm:h-[440px] lg:col-span-2 ${className}`}>
    <div className={`@container absolute top-0 -z-10 aspect-square w-[max(100%,var(--scene,440px))] ${anchor}`}>
      <Image src={`${IMG}/home/scene-${scene}.webp`} alt="" fill unoptimized className="object-cover" />
      {children}
    </div>
    <TileText title={title}>{text}</TileText>
    {overlay}
  </div>
);

/** Màn hình điện thoại trong ảnh: phần trả lời của một thiệp, vẽ bằng chữ thật cho nét */
const PhoneReply: React.FC = () => (
  <div aria-hidden className="@container absolute top-[7.9%] left-[68.6%] h-[78.4%] w-[23.6%] overflow-hidden rounded-[11%/5%] bg-white text-center text-ink">
    <Image src={`${IMG}/home/scene-couple.webp`} alt="" width={700} height={647} unoptimized className="block h-[46%] w-full object-cover object-[50%_70%]" />
    <div className="px-[8cqw] pt-[7cqw]">
      <div className="text-[8.4cqw] leading-[1.25] font-semibold">Bạn đến dự cùng chúng mình nhé?</div>
      <div className="mt-[5cqw] flex items-center gap-[3cqw] rounded-[4cqw] bg-primary px-[5cqw] py-[3.6cqw] text-[6.8cqw] leading-none font-semibold text-white">
        <Check className="h-[7.5cqw] w-[7.5cqw]" strokeWidth={2.6} /> Mình sẽ đến
      </div>
      <div className="mt-[2.6cqw] rounded-[4cqw] border border-line-strong px-[5cqw] py-[3.8cqw] text-left text-[6.8cqw] leading-none text-ink-2">Tiếc quá, mình bận</div>
      <div className="mt-[5cqw] flex items-center justify-between text-[6.8cqw] leading-none">
        <span className="text-ink-2">Số người đi</span>
        <span className="flex items-center gap-[4cqw] font-semibold">
          <span className="text-ink-3">−</span>2<span className="text-link">+</span>
        </span>
      </div>
      <div className="mt-[7cqw] rounded-full bg-ink py-[4.8cqw] text-[6.8cqw] leading-none font-semibold text-white">Gửi trả lời</div>
    </div>
  </div>
);

export const HomeGuestActions: React.FC = () => (
  <section className={`${container} ${sectionY}`}>
    <SectionTitle title="Khách mở thiệp là làm được luôn" description="Không cần cài ứng dụng, không cần tạo tài khoản. Bạn xem mọi câu trả lời ở một chỗ." />
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-canvas sm:col-span-2 sm:h-[500px] lg:col-span-4">
        <TileText title="Báo có đến hay không" className="sm:w-1/2">
          Khách trả lời ngay trên thiệp, bạn thấy danh sách đổi theo để kịp chốt số bàn.
        </TileText>
        <div className="relative h-[430px] overflow-hidden sm:absolute sm:inset-0 sm:-z-10 sm:h-auto">
          <div className="@container absolute top-0 right-0 aspect-3/2 w-[645px] sm:w-[max(100%,750px)]">
            <Image src={`${IMG}/home/scene-phone.webp`} alt="" fill unoptimized className="object-cover" />
            <PhoneReply />
          </div>
        </div>
        <ul className="relative z-10 m-4 divide-y divide-line-subtle rounded-2xl bg-white p-0 sm:absolute sm:bottom-7 sm:left-7 sm:m-0 sm:w-[300px] sm:shadow-xl lg:w-[272px] xl:w-[300px]">
          {REPLIES.map((reply) => (
            <li key={reply.name} className="flex list-none items-center gap-3 px-4 py-3">
              <span
                aria-hidden
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${reply.coming ? "bg-primary text-white" : "border border-dashed border-ink-4"}`}
              >
                {reply.coming && <Check size={14} strokeWidth={2.6} />}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{reply.name}</span>
              <span className={`shrink-0 text-[13px] ${reply.coming ? "text-ink-2" : "text-ink-3"}`}>{reply.status}</span>
            </li>
          ))}
        </ul>
      </div>

      <SceneTile scene="gift" title="Mừng cưới từ xa" text="Mã QR trỏ thẳng tới tài khoản của bạn." className="lg:h-[500px] lg:[--scene:500px]">
        {/* Khớp với tấm thiệp trắng trong ảnh; hai góc dưới vát theo mép phong bì. Mã chỉ để minh hoạ. */}
        <div
          aria-hidden
          className="absolute top-[37.1%] left-[28.5%] h-[31%] w-[41.9%] text-center mix-blend-multiply [clip-path:polygon(0_0,100%_0,100%_63%,72%_100%,28%_100%,0_63%)]"
        >
          <div className="pt-[2.4cqw] text-[3cqw] leading-none font-semibold text-ink">Quét mã mừng cưới</div>
          <Image src={`${IMG}/home/qr-sample.svg`} alt="" width={200} height={200} unoptimized className="mx-auto mt-[2cqw] block h-auto w-[27cqw]" />
        </div>
      </SceneTile>

      <SceneTile scene="date" title="Không quên ngày cưới" text="Đồng hồ đếm ngược tới giờ làm lễ.">
        <div aria-hidden className="absolute top-[34.8%] left-[24.4%] flex h-[44.6%] w-[50%] flex-col items-center justify-center text-ink">
          <div className="text-[4cqw] leading-none">Còn</div>
          <div className="mt-[1cqw] text-[19cqw] leading-none font-semibold tracking-tight text-primary tabular-nums">128</div>
          <div className="mt-[1.6cqw] text-[4cqw] leading-none">ngày nữa là cưới</div>
        </div>
      </SceneTile>

      <SceneTile scene="album" title="Xem ảnh cưới" text="Album nằm trong thiệp, chạm để xem lớn." />

      <SceneTile
        scene="music"
        anchor="right-0"
        title="Bật đúng bài hai bạn thích"
        text="Chọn bài, cắt đoạn hay nhất cho thiệp."
        overlay={
          <div className="absolute bottom-6 left-6 w-[204px] rounded-2xl bg-white p-3.5 shadow-xl">
            <div className="flex items-center gap-2.5">
              <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                <Music size={15} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold leading-5 text-ink">Bài hát của hai bạn</span>
                <span className="block text-xs text-ink-3 tabular-nums">0:42 đến 1:30</span>
              </span>
            </div>
            <div aria-hidden className="mt-3 flex h-8 items-center gap-[3px]">
              {WAVE.map((height, index) => (
                <span key={index} style={{ height: `${height}%` }} className={`flex-1 rounded-full ${index > 5 && index < 16 ? "bg-primary" : "bg-line-strong"}`} />
              ))}
            </div>
          </div>
        }
      />
    </div>

    <ul className="mt-8 mb-0 flex flex-col gap-3 p-0 text-[15px] leading-6 text-ink-2 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-9">
      {MORE.map(({ icon: Icon, text }) => (
        <li key={text} className="flex list-none items-center gap-2.5">
          <Icon size={18} strokeWidth={1.8} className="shrink-0 text-link" />
          {text}
        </li>
      ))}
    </ul>
    <div className="mt-8 text-center">
      <MemberLink href="/register" memberHref="/dashboard/invitations" memberLabel="Mở thiệp của tôi" className={buttonClass("primary", "lg")}>
        Tạo thiệp miễn phí
      </MemberLink>
    </div>
  </section>
);
