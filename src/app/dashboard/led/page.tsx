"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { App, Button, Dropdown, Skeleton, type MenuProps } from "antd";
import { Copy, CopyPlus, MonitorPlay, MoreHorizontal, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { errorText, formatRelative, useDashboardQuery } from "@/features/dashboard/api";
import { Callout, EmptyState, ErrorState, PageHeader } from "@/features/dashboard/ui";
import {
  createLedScreen,
  deleteLedScreen,
  fetchLedScreens,
  LED_THEMES,
  ledDisplayPath,
  toLedData,
  type LedScreen,
} from "@/features/led/led";
import { LedStage } from "@/features/led/LedStage";

const CARD_GRID = "grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3";

export default function LedScreensPage() {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const [creating, setCreating] = useState(false);
  const { data, setData, loading, error, reload } = useDashboardQuery(fetchLedScreens);
  const screens = data ?? [];

  const create = async (from?: LedScreen) => {
    setCreating(true);
    try {
      const screen = await createLedScreen(from ? { ...toLedData(from), title: `${from.title} (bản sao)`.slice(0, 120) } : undefined);
      if (from) {
        setData((list) => [screen, ...(list ?? [])]);
        message.success("Đã nhân bản màn hình");
      } else {
        router.push(`/dashboard/led/${screen.id}`);
      }
    } catch (err) {
      message.error(errorText(err, "Chưa tạo được màn hình, hãy thử lại"));
    } finally {
      setCreating(false);
    }
  };

  const copyLink = async (screen: LedScreen) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${ledDisplayPath(screen.id)}`);
      message.success("Đã sao chép link trình chiếu");
    } catch {
      message.error("Trình duyệt không cho sao chép, hãy mở trang trình chiếu rồi sao chép địa chỉ");
    }
  };

  const remove = (screen: LedScreen) =>
    modal.confirm({
      title: `Xoá "${screen.title}"?`,
      content: "Link trình chiếu của màn hình này sẽ không mở được nữa.",
      okText: "Xoá",
      okButtonProps: { danger: true },
      cancelText: "Huỷ",
      onOk: async () => {
        try {
          await deleteLedScreen(screen.id);
          setData((list) => (list ?? []).filter((item) => item.id !== screen.id));
          message.success("Đã xoá màn hình");
        } catch (err) {
          message.error(errorText(err));
        }
      },
    });

  const menu = (screen: LedScreen): MenuProps => ({
    items: [
      { key: "copy", icon: <Copy size={15} />, label: "Sao chép link trình chiếu", onClick: () => copyLink(screen) },
      { key: "duplicate", icon: <CopyPlus size={15} />, label: "Nhân bản", onClick: () => create(screen) },
      { type: "divider" },
      { key: "delete", icon: <Trash2 size={15} />, label: "Xoá", danger: true, onClick: () => remove(screen) },
    ],
  });

  return (
    <>
      <PageHeader
        title="Màn hình LED"
        description="Trình chiếu tên cô dâu chú rể trên màn LED, TV hay máy chiếu tại tiệc cưới."
        action={
          <Button type="primary" shape="round" icon={<Plus size={16} />} loading={creating} onClick={() => create()}>
            Tạo màn hình
          </Button>
        }
      />

      <Callout className="mb-6">
        Mở link trình chiếu trên máy tính nối với màn hình, nhấn <b>F</b> để toàn màn hình. Không cần đăng nhập trên máy đó;
        sửa ở đây thì màn hình đang chiếu tự cập nhật sau ít giây.
      </Callout>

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
          icon={MonitorPlay}
          title="Bạn chưa có màn hình nào"
          description="Tạo màn hình đầu tiên: tên và ngày cưới lấy sẵn từ hồ sơ cưới, chọn phông nền rồi trình chiếu."
          action={
            <Button type="primary" shape="round" loading={creating} onClick={() => create()}>
              Tạo màn hình
            </Button>
          }
        />
      ) : (
        <div className={CARD_GRID}>
          {screens.map((screen) => (
            <div key={screen.id} className="group">
              <Link
                href={`/dashboard/led/${screen.id}`}
                className="flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-ink! shadow-sm ring-1 ring-line transition-shadow group-hover:shadow-md"
                style={{ containerType: "size" }}
              >
                {/* Vừa khung 16:9 theo cả hai chiều: màn rất dài hay màn dọc đều không bị cắt */}
                <LedStage screen={screen} paused style={{ width: `min(100cqw, ${(screen.width / screen.height) * 100}cqh)` }} />
              </Link>
              <div className="mt-3 flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Link href={`/dashboard/led/${screen.id}`} className="block truncate text-sm font-semibold text-ink!">
                    {screen.title}
                  </Link>
                  <div className="mt-0.5 truncate text-xs text-ink-3">
                    {screen.aspect === "custom" ? "Tuỳ chỉnh" : screen.aspect} · {screen.width}×{screen.height} ·{" "}
                    {LED_THEMES[screen.theme]?.label ?? screen.theme} · {formatRelative(screen.updatedAt)}
                  </div>
                </div>
                <Link href={`/dashboard/led/${screen.id}`}>
                  <Button size="small" shape="circle" icon={<Pencil size={14} />} aria-label="Chỉnh sửa" title="Chỉnh sửa" />
                </Link>
                <a href={ledDisplayPath(screen.id)} target="_blank" rel="noopener noreferrer">
                  <Button size="small" shape="circle" icon={<Play size={14} />} aria-label="Trình chiếu" title="Trình chiếu" />
                </a>
                <Dropdown menu={menu(screen)} trigger={["click"]} placement="bottomRight">
                  <Button size="small" shape="circle" icon={<MoreHorizontal size={14} />} aria-label="Thêm" title="Thêm" />
                </Dropdown>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
