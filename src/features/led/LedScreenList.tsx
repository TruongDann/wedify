"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { App, Button, Dropdown, Modal, Skeleton, type MenuProps } from "antd";
import { BadgeCheck, CircleArrowUp, Copy, CopyPlus, MoreHorizontal, Pencil, Play, Plus, Trash2 } from "lucide-react";
import type { Addon, AddonKind } from "@/features/dashboard/addons";
import { api, errorText, formatRelative, formatVnd, useDashboardQuery } from "@/features/dashboard/api";
import { AddonCheckoutModal } from "@/features/dashboard/components/AddonCheckoutModal";
import { Callout, EmptyState, ErrorState, PageHeader, type IllustrationName } from "@/features/dashboard/ui";
import {
  createLedScreen,
  deleteLedScreen,
  fetchLedQuota,
  fetchLedScreens,
  LED_BACKDROPS,
  LED_KIND_NOUN,
  LED_THEMES,
  ledDisplayPath,
  ledEditorPath,
  toLedData,
  type LedKind,
  type LedScreen,
} from "./led";
import { pageCount } from "./ledPages";
import { LedStage } from "./LedStage";
import { LedTemplateStage } from "./LedTemplateStage";
import { templatesOf } from "./ledTemplates";

/** Tên nền đang dùng: ảnh nền (có sẵn / tự tải lên) hoặc nền động */
const backgroundLabel = ({ theme, content }: LedScreen) =>
  content.backdrop ? (LED_BACKDROPS.find((item) => item.src === content.backdrop)?.label ?? "Ảnh của bạn") : (LED_THEMES[theme]?.label ?? theme);

const CARD_GRID = "grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3";

const UPGRADE_KIND: Record<LedKind, AddonKind> = { led: "LED_UPGRADE", video: "VIDEO_UPGRADE" };

interface Copywriting {
  title: string;
  description: string;
  illustration: IllustrationName;
  callout: React.ReactNode;
  emptyDescription: string;
  link: string;
  play: string;
  deleteNote: string;
}

const COPY: Record<LedKind, Copywriting> = {
  led: {
    title: "Màn hình LED",
    description: "Trình chiếu tên cô dâu chú rể trên màn LED, TV hay máy chiếu tại tiệc cưới.",
    illustration: "led-screen",
    callout: (
      <>
        Mở link trình chiếu trên máy tính nối với màn hình, nhấn <b>F</b> để toàn màn hình. Không cần đăng nhập trên máy đó; sửa ở đây thì màn hình đang
        chiếu tự cập nhật sau ít giây. Chỗ tiệc không có mạng thì vào trình sửa, chọn <b>Tải video MP4</b>.
      </>
    ),
    emptyDescription: "Chọn một mẫu, tên và ngày cưới lấy sẵn từ hồ sơ cưới, rồi mở link trình chiếu tại tiệc.",
    link: "link trình chiếu",
    play: "Trình chiếu",
    deleteNote: "Link trình chiếu của màn hình này sẽ không mở được nữa.",
  },
  video: {
    title: "Video dạm ngõ",
    description: "Video nền có tên cô dâu chú rể, phát lặp lại trên TV trong lễ dạm ngõ, đám hỏi.",
    illustration: "video-engagement",
    callout: (
      <>
        Chỉnh xong bấm <b>Tải video</b> để lấy file MP4 20 giây, chép vào USB rồi cắm TV và bật lặp lại. TV có trình duyệt thì mở thẳng link phát, không cần
        tải file.
      </>
    ),
    emptyDescription: "Chọn một mẫu, tên và ngày lấy sẵn từ hồ sơ cưới, rồi tải file MP4 về chiếu trên TV.",
    link: "link phát",
    play: "Phát",
    deleteNote: "Link phát của video này sẽ không mở được nữa. File MP4 bạn đã tải về vẫn dùng được.",
  },
};

/** Danh sách dùng chung cho màn hình LED (/dashboard/led) và video dạm ngõ (/dashboard/videos) */
export const LedScreenList: React.FC<{ kind: LedKind }> = ({ kind }) => {
  const copy = COPY[kind];
  const noun = LED_KIND_NOUN[kind];
  const router = useRouter();
  const { message, modal } = App.useApp();
  const [creating, setCreating] = useState(false);
  const { data, setData, loading, error, reload } = useDashboardQuery(() => fetchLedScreens(kind), [kind]);
  const screens = data ?? [];
  // Hạn mức chỉ để hiển thị; API vẫn chặn khi tạo. Không tải được thì ẩn dòng này.
  const { data: quota } = useDashboardQuery(() => fetchLedQuota(kind), [kind]);
  // Bản đã nâng cấp lẻ không tính vào hạn mức
  const used = screens.filter((screen) => !screen.upgradedAt).length;
  const upgradedCount = screens.length - used;
  const full = Boolean(data && quota && used >= quota.limit);
  const { data: addons } = useDashboardQuery(() => api<Addon[]>("/addons"));
  const upgrade = addons?.find((addon) => addon.kind === UPGRADE_KIND[kind]);
  const [upgrading, setUpgrading] = useState<LedScreen | null>(null);
  const upgradingId = upgrading?.id;
  const handlePaid = useCallback(
    () => setData((list) => (list ?? []).map((item) => (item.id === upgradingId ? { ...item, upgradedAt: new Date().toISOString() } : item))),
    [setData, upgradingId],
  );

  // Bấm "Dùng mẫu này" ở trang giới thiệu: hỏi trước khi tạo, để mở lại link không tạo thêm bản mới
  const wanted = useSearchParams().get("template");
  const template = templatesOf(kind).find((item) => item.key === wanted);
  const closeTemplate = () => window.history.replaceState(null, "", window.location.pathname);
  // Mẫu không còn hoặc gõ sai: dọn địa chỉ
  const unknownTemplate = Boolean(wanted && !template);
  useEffect(() => {
    if (unknownTemplate) closeTemplate();
  }, [unknownTemplate]);

  const create = async (from?: LedScreen, templateKey?: string) => {
    setCreating(true);
    try {
      const screen = await createLedScreen(kind, from ? { ...toLedData(from), title: `${from.title} (bản sao)`.slice(0, 120) } : undefined);
      if (from) {
        setData((list) => [screen, ...(list ?? [])]);
        message.success(`Đã nhân bản ${noun}`);
      } else {
        // Bản mới mở sẵn bằng mẫu đầu danh sách
        const start = templateKey ?? templatesOf(kind)[0].key;
        router.push(`${ledEditorPath(kind, screen.id)}?template=${start}`);
      }
    } catch (err) {
      message.error(errorText(err, `Chưa tạo được ${noun}, hãy thử lại`));
    } finally {
      setCreating(false);
    }
  };

  const copyLink = async (screen: LedScreen) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${ledDisplayPath(screen.id)}`);
      message.success(`Đã sao chép ${copy.link}`);
    } catch {
      message.error(`Trình duyệt không cho sao chép, hãy mở ${copy.link} rồi sao chép địa chỉ`);
    }
  };

  const remove = (screen: LedScreen) =>
    modal.confirm({
      title: `Xoá "${screen.title}"?`,
      content: screen.upgradedAt ? `${copy.deleteNote} Bản này đã nâng cấp, xoá rồi thì không chuyển phần nâng cấp sang ${noun} khác được.` : copy.deleteNote,
      okText: "Xoá",
      okButtonProps: { danger: true },
      cancelText: "Huỷ",
      onOk: async () => {
        try {
          await deleteLedScreen(screen.id);
          setData((list) => (list ?? []).filter((item) => item.id !== screen.id));
          message.success(`Đã xoá ${noun}`);
        } catch (err) {
          message.error(errorText(err));
        }
      },
    });

  const menu = (screen: LedScreen): MenuProps => ({
    items: [
      { key: "copy", icon: <Copy size={15} />, label: `Sao chép ${copy.link}`, onClick: () => copyLink(screen) },
      { key: "duplicate", icon: <CopyPlus size={15} />, label: "Nhân bản", disabled: full, onClick: () => create(screen) },
      ...(upgrade && !screen.upgradedAt
        ? [{ key: "upgrade", icon: <CircleArrowUp size={15} />, label: `Nâng cấp lẻ · ${formatVnd(upgrade.price)}`, onClick: () => setUpgrading(screen) }]
        : []),
      { type: "divider" },
      { key: "delete", icon: <Trash2 size={15} />, label: "Xoá", danger: true, onClick: () => remove(screen) },
    ],
  });

  return (
    <>
      <PageHeader
        title={copy.title}
        description={copy.description}
        action={
          <Button type="primary" shape="round" icon={<Plus size={16} />} loading={creating} disabled={full} onClick={() => create()}>
            Tạo {noun}
          </Button>
        }
      />

      {quota && data && (
        <p className="-mt-4 mb-6 text-[13px] leading-5 text-ink-3">
          <span className="font-semibold text-ink tabular-nums">
            {used}/{quota.limit}
          </span>{" "}
          {noun} {quota.free ? "của gói Free" : "của gói đang dùng"}
          {upgradedCount > 0 && `, thêm ${upgradedCount} ${noun} đã nâng cấp`}
          {quota.free ? (
            <>
              {" · "}
              <Link href="/dashboard/plan" className="font-semibold text-link!">
                Nâng cấp gói
              </Link>
              {full && upgrade && ` hoặc nâng cấp lẻ một ${noun} bên dưới (${formatVnd(upgrade.price)}) để tạo tiếp`}
            </>
          ) : (
            full && ` · nâng cấp lẻ một ${noun} bên dưới hoặc xoá bớt để tạo tiếp`
          )}
        </p>
      )}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className={CARD_GRID}>
          {[0, 1, 2].map((key) => (
            <div key={key}>
              <Skeleton.Node active className="aspect-video! h-auto! w-full!" />
              <Skeleton active title={{ width: "60%" }} paragraph={{ rows: 1 }} className="mt-3" />
            </div>
          ))}
        </div>
      ) : screens.length === 0 ? (
        <EmptyState
          illustration={copy.illustration}
          title={`Chưa có ${noun} nào`}
          description={copy.emptyDescription}
          action={
            <Button type="primary" shape="round" loading={creating} onClick={() => create()}>
              Tạo {noun}
            </Button>
          }
        />
      ) : (
        <div className={CARD_GRID}>
          {screens.map((screen) => (
            <div key={screen.id} className="group">
              <Link
                href={ledEditorPath(kind, screen.id)}
                className="flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-ink! shadow-sm ring-1 ring-line transition-shadow group-hover:shadow-md"
                style={{ containerType: "size" }}
              >
                {/* Vừa khung 16:9 theo cả hai chiều: màn rất dài hay màn dọc đều không bị cắt */}
                <LedStage screen={screen} paused style={{ width: `min(100cqw, ${(screen.width / screen.height) * 100}cqh)` }} />
              </Link>
              <div className="mt-3 flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Link href={ledEditorPath(kind, screen.id)} className="block truncate text-sm font-semibold text-ink!">
                    {screen.title}
                  </Link>
                  <div className="mt-0.5 truncate text-xs text-ink-3">
                    {kind === "led" && `${screen.aspect === "custom" ? "Tuỳ chỉnh" : screen.aspect} · ${screen.width}×${screen.height} · `}
                    {pageCount(screen) > 1 && `${pageCount(screen)} trang · `}
                    {backgroundLabel(screen)} · {formatRelative(screen.updatedAt)}
                  </div>
                  {screen.upgradedAt ? (
                    <div className="mt-1 flex items-center gap-1 text-xs font-medium text-link">
                      <BadgeCheck size={14} /> Đã nâng cấp
                    </div>
                  ) : (
                    full &&
                    upgrade && (
                      <button type="button" onClick={() => setUpgrading(screen)} className="mt-1 cursor-pointer text-xs font-semibold text-link hover:underline">
                        Nâng cấp lẻ · {formatVnd(upgrade.price)}
                      </button>
                    )
                  )}
                </div>
                <Link href={ledEditorPath(kind, screen.id)}>
                  <Button size="small" shape="circle" icon={<Pencil size={14} />} aria-label="Chỉnh sửa" title="Chỉnh sửa" />
                </Link>
                <a href={ledDisplayPath(screen.id)} target="_blank" rel="noopener noreferrer">
                  <Button size="small" shape="circle" icon={<Play size={14} />} aria-label={copy.play} title={copy.play} />
                </a>
                <Dropdown menu={menu(screen)} trigger={["click"]} placement="bottomRight">
                  <Button size="small" shape="circle" icon={<MoreHorizontal size={14} />} aria-label="Thêm" title="Thêm" />
                </Dropdown>
              </div>
            </div>
          ))}
        </div>
      )}

      {screens.length > 0 && <Callout className="mt-8">{copy.callout}</Callout>}

      <AddonCheckoutModal addon={upgrading && upgrade ? upgrade : null} target={upgrading} onClose={() => setUpgrading(null)} onPaid={handlePaid} />

      <Modal
        open={Boolean(template)}
        onCancel={closeTemplate}
        title={template && `Tạo ${noun} từ mẫu ${template.label}?`}
        okText={`Tạo ${noun}`}
        cancelText="Để sau"
        okButtonProps={{ shape: "round", loading: creating, disabled: full }}
        cancelButtonProps={{ shape: "round" }}
        onOk={() => template && create(undefined, template.key)}
        destroyOnHidden
      >
        {template && <LedTemplateStage template={template} kind={kind} paused className="w-full rounded-xl" />}
        <p className="mt-3 mb-0 text-[13px] leading-5 text-ink-2">
          {full ? `Bạn đã dùng hết ${quota?.limit} ${noun}. Nâng cấp lẻ một ${noun} đang có, nâng cấp gói hoặc xoá bớt để tạo tiếp.` : "Tên và ngày lấy từ hồ sơ cưới của bạn, sửa lại được trong trình chỉnh sửa."}
        </p>
      </Modal>
    </>
  );
};
