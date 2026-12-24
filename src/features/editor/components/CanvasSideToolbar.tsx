"use client";

import React, { useMemo, useState } from "react";
import { App, ColorPicker, InputNumber, Modal, Popover, Switch, Tooltip } from "antd";
import {
  Grid3x3,
  Keyboard,
  Layers,
  MessageCircle,
  Palette,
  Ruler,
  TextCursorInput,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { ChevronsDown, ChevronsUp } from "lucide";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";
import {
  GRID_COLORS,
  GRID_SIZE_MAX,
  GRID_SIZE_MIN,
  useEditorStore,
} from "@/features/editor/store/editorStore";
import type { TabKey } from "./EditorSidebar";
import type { CanvasSettings, EditorElement } from "@/types/editor";
import { QuickTextModal } from "./QuickTextModal";
import { collectCardColors, isLightColor, replaceCardColor } from "@/utils/cardColors";

/** Khối nổi dạng viên thuốc chứa các nút icon */
const groupClass =
  "pointer-events-auto flex flex-col items-center gap-1 rounded-full bg-white p-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.18)]";

const iconButtonClass = (active = false) =>
  `flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
    active
      ? "border-primary bg-primary-soft text-link"
      : "border-line text-ink hover:bg-surface-muted"
  } disabled:cursor-not-allowed disabled:opacity-40`;

interface IconButtonProps {
  label: string;
  icon: React.ElementType;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  /** Popover gắn thêm class (vd. ant-popover-open) — phải gộp, không ghi đè */
  className?: string;
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, icon: Icon, onClick, active, disabled, className, ...rest }, ref) => (
    <Tooltip title={label} placement="left">
      <button
        ref={ref}
        type="button"
        aria-label={label}
        aria-pressed={active}
        onClick={onClick}
        disabled={disabled}
        {...rest}
        className={`${iconButtonClass(active)} ${className ?? ""}`}
      >
        <Icon size={18} />
      </button>
    </Tooltip>
  ),
);
IconButton.displayName = "IconButton";

// ---------------------------------------------------------------------------
// Thu phóng (dùng cả ở chế độ xem trước)
// ---------------------------------------------------------------------------
interface ZoomControlProps {
  zoom: number;
  onZoomChange: (delta: number) => void;
  onZoomReset: () => void;
}

export const ZoomControl: React.FC<ZoomControlProps> = ({
  zoom,
  onZoomChange,
  onZoomReset,
}) => (
  <div
    className={`${groupClass} gap-2 py-2`}
    role="group"
    aria-label="Thu phóng khung thiết kế"
  >
    <IconButton
      label="Phóng to"
      icon={ZoomIn}
      onClick={() => onZoomChange(0.1)}
      disabled={zoom >= 2}
    />
    <Tooltip title="Đặt lại về 100%" placement="left">
      <button
        type="button"
        className="text-xs tabular-nums text-ink transition-colors hover:text-link"
        onClick={onZoomReset}
        aria-label={`Thu phóng ${Math.round(zoom * 100)} phần trăm, bấm để đặt lại`}
      >
        {Math.round(zoom * 100)}%
      </button>
    </Tooltip>
    <IconButton
      label="Thu nhỏ"
      icon={ZoomOut}
      onClick={() => onZoomChange(-0.1)}
      disabled={zoom <= 0.25}
    />
  </div>
);

// ---------------------------------------------------------------------------
// Cài đặt lưới
// ---------------------------------------------------------------------------
const GridSettings: React.FC = () => {
  const viewOptions = useEditorStore((s) => s.viewOptions);
  const setViewOption = useEditorStore((s) => s.setViewOption);

  return (
    <div className="w-72 flex flex-col gap-4 p-1">
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold text-ink">Bật / tắt lưới</span>
        <Switch
          checked={viewOptions.grid}
          onChange={(checked) => setViewOption("grid", checked)}
          aria-label="Bật / tắt lưới"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-sm font-medium text-ink-2">Màu lưới</div>
        <div className="flex gap-2">
          {GRID_COLORS.map((color) => {
            const selected =
              viewOptions.gridColor.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                aria-label={`Màu lưới ${color}`}
                aria-pressed={selected}
                onClick={() => setViewOption("gridColor", color)}
                className={`h-8 w-8 rounded-full border-2 transition-colors ${
                  selected
                    ? "border-primary"
                    : "border-transparent hover:border-line-strong"
                }`}
              >
                <span
                  className="block h-full w-full rounded-full border-2 border-white"
                  style={{ backgroundColor: color }}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-sm font-medium text-ink-2">Kích thước</div>
        <InputNumber
          min={GRID_SIZE_MIN}
          max={GRID_SIZE_MAX}
          value={viewOptions.gridSize}
          onChange={(value) => {
            if (
              typeof value === "number" &&
              value >= GRID_SIZE_MIN &&
              value <= GRID_SIZE_MAX
            ) {
              setViewOption("gridSize", Math.round(value));
            }
          }}
          className="w-32!"
          aria-label="Kích thước ô lưới"
        />
      </div>

      <p className="text-xs leading-5 text-ink-3">
        Kích thước nằm trong khoảng {GRID_SIZE_MIN}-{GRID_SIZE_MAX}px. Lưới chỉ
        hiện khi sửa, không có trên thiệp.
      </p>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Phím tắt
// ---------------------------------------------------------------------------
const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: "Ctrl+Z", label: "Hoàn tác" },
  { keys: "Ctrl+Y / Ctrl+Shift+Z", label: "Làm lại" },
  { keys: "Ctrl+C / Ctrl+X / Ctrl+V", label: "Sao chép / cắt / dán" },
  { keys: "Ctrl+D", label: "Nhân đôi" },
  { keys: "Ctrl+A", label: "Chọn tất cả" },
  { keys: "Ctrl+G / Ctrl+Shift+G", label: "Nhóm / bỏ nhóm" },
  { keys: "Delete", label: "Xóa phần tử đang chọn" },
  { keys: "Mũi tên (Shift)", label: "Dịch 1px (10px)" },
  { keys: "Esc", label: "Bỏ chọn / thoát xem trước" },
  { keys: "Shift+R", label: "Hiện / ẩn thước kẻ" },
  { keys: "Ctrl+'", label: "Hiện / ẩn lưới" },
];

const ShortcutsModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => (
  <Modal
    open={open}
    onCancel={onClose}
    footer={null}
    title="Phím tắt"
    width={440}
  >
    <ul className="divide-y divide-line-subtle">
      {SHORTCUTS.map(({ keys, label }) => (
        <li
          key={keys}
          className="flex items-center justify-between gap-4 py-2 text-sm"
        >
          <span className="text-ink">{label}</span>
          <kbd className="rounded-lg border border-line bg-surface-subtle px-2 py-0.5 text-xs text-ink-2">
            {keys}
          </kbd>
        </li>
      ))}
    </ul>
  </Modal>
);

// ---------------------------------------------------------------------------
// Màu trên thiệp: liệt kê màu đang dùng, bấm để đổi đồng loạt
// ---------------------------------------------------------------------------
interface EditingColor {
  /** Màu gốc lúc mở bảng chọn */
  from: string;
  /** Màu đang chọn */
  current: string;
  /** Trạng thái thiệp lúc mở; mỗi lần đổi đều tính lại từ đây để không gộp nhầm với màu khác */
  snapshot: { elements: EditorElement[]; canvasSettings: CanvasSettings };
}

const CardColorList: React.FC<{ open: boolean }> = ({ open }) => {
  const elements = useEditorStore((s) => s.elements);
  const canvasSettings = useEditorStore((s) => s.canvasSettings);
  const [editing, setEditing] = useState<EditingColor | null>(null);

  // Đang đổi màu: giữ danh sách theo lúc mở để ô màu không nhảy chỗ / đóng bảng chọn
  const colors = useMemo(
    () =>
      editing
        ? collectCardColors(editing.snapshot.elements, editing.snapshot.canvasSettings)
        : collectCardColors(elements, canvasSettings),
    [editing, elements, canvasSettings],
  );

  const startEditing = (hex: string) => {
    const { elements: els, canvasSettings: cs } = useEditorStore.getState();
    setEditing({ from: hex, current: hex, snapshot: { elements: els, canvasSettings: cs } });
  };

  const applyColor = (hex: string) => {
    if (!editing) return;
    const to = hex.toLowerCase();
    if (to === editing.current) return;
    useEditorStore.setState(
      replaceCardColor(editing.snapshot.elements, editing.snapshot.canvasSettings, editing.from, to),
    );
    setEditing({ ...editing, current: to });
  };

  const finishEditing = () => {
    if (editing && editing.current !== editing.from) useEditorStore.getState().saveHistory();
    setEditing(null);
  };

  return (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-smooth ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
      inert={!open}
    >
      <div className="overflow-hidden">
        <div className="flex max-h-48 flex-col items-center gap-1.5 overflow-y-auto pt-1.5 scrollbar-hide">
          {colors.length === 0 ? (
            // Trạng thái trống gọn trong thanh hẹp: ô tròn nét đứt cùng cỡ ô màu, giải thích ở tooltip
            <Tooltip title="Thiệp chưa có màu nào để đổi" placement="left">
              <span
                role="img"
                aria-label="Thiệp chưa có màu nào để đổi"
                className="block h-8 w-8 rounded-full border border-dashed border-line-strong"
              />
            </Tooltip>
          ) : (
            colors.map(({ hex: original, count }) => {
              const hex = editing?.from === original ? editing.current : original;
              return (
                <ColorPicker
                  key={original}
                  value={hex}
                  // Màu đang trong suốt (#rrggbbaa) phải giữ được độ trong khi đổi
                  disabledAlpha={original.length === 7}
                  open={editing?.from === original}
                  onOpenChange={(next) => (next ? startEditing(original) : finishEditing())}
                  onChange={(color) => applyColor(color.toHexString())}
                  placement="left"
                >
                  {/* Vùng neo rộng thêm 8px bên trái để bảng màu cách thanh công cụ ~12px */}
                  <span className="-ml-2 inline-block pl-2">
                    <Tooltip
                      title={`${hex} · ${count} phần tử · bấm để đổi màu`}
                      placement="left"
                      // Ẩn gợi ý khi đang mở bảng chọn để không che bảng màu
                      {...(editing?.from === original ? { open: false } : {})}
                    >
                      <button
                        type="button"
                        aria-label={`Đổi màu ${hex}, đang dùng ở ${count} phần tử`}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border border-line text-[11px] font-semibold tabular-nums transition-transform hover:scale-110 ${
                          isLightColor(hex) ? "text-ink" : "text-white"
                        }`}
                        style={{ backgroundColor: hex }}
                      >
                        {count}
                      </button>
                    </Tooltip>
                  </span>
                </ColorPicker>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Thanh công cụ dọc bên phải vùng làm việc
// ---------------------------------------------------------------------------
interface CanvasSideToolbarProps extends ZoomControlProps {
  onOpenTab: (tab: TabKey) => void;
  /** Cuộn khung canvas tới phần tử (dùng cho Sửa nhanh chữ) */
  onFocusElement?: (element: EditorElement) => void;
  /** Mở trang ở trạng thái thu gọn (điện thoại, để không che thiệp). */
  defaultCollapsed?: boolean;
}

export const CanvasSideToolbar: React.FC<CanvasSideToolbarProps> = ({
  zoom,
  onZoomChange,
  onZoomReset,
  onOpenTab,
  onFocusElement,
  defaultCollapsed = false,
}) => {
  const { message } = App.useApp();
  const viewOptions = useEditorStore((s) => s.viewOptions);
  const setViewOption = useEditorStore((s) => s.setViewOption);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [quickTextOpen, setQuickTextOpen] = useState(false);

  return (
    <div className="flex h-full flex-col items-end gap-3">
      {/* Các nhóm xếp từ đáy lên: nút thu gọn luôn đứng yên ngay trên nút trò chuyện, các nhóm co về phía nó */}
      <div className="flex min-h-0 flex-1 flex-col items-end justify-end">
        {/* Thu gọn / mở: co chiều cao bằng grid-rows để các nhóm trượt mượt, không giật */}
        <div
          className={`grid min-h-0 transition-[grid-template-rows,opacity] duration-500 ease-smooth motion-reduce:transition-none ${
            collapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
          }`}
          inert={collapsed}
        >
          {/* Lề âm + đệm để bóng của các nhóm không bị cắt bởi overflow-hidden */}
          <div
            className={`-mx-5 min-h-0 overflow-x-hidden overflow-y-auto px-5 scrollbar-hide transition-[margin,padding] duration-500 ease-smooth ${
              collapsed ? "my-0 py-0" : "-mt-5 -mb-5 pt-5 pb-8"
            }`}
          >
            <div
              className={`flex flex-col items-end gap-3 transition-transform duration-500 ease-smooth ${
                collapsed ? "translate-y-6 scale-95" : "translate-y-0 scale-100"
              }`}
            >
              <div className={groupClass} role="group" aria-label="Hiển thị vùng làm việc">
                <Popover
                  content={<GridSettings />}
                  trigger="click"
                  placement="leftTop"
                  arrow={false}
                  // Cách thanh công cụ 12px
                  align={{ offset: [-20, 0] }}
                >
                  <IconButton label="Lưới (Ctrl+')" icon={Grid3x3} active={viewOptions.grid} />
                </Popover>
                <IconButton
                  label={`${viewOptions.rulers ? "Ẩn" : "Hiện"} thước kẻ (Shift+R)`}
                  icon={Ruler}
                  active={viewOptions.rulers}
                  onClick={() => setViewOption("rulers", !viewOptions.rulers)}
                  className="max-md:hidden"
                />
                {/* Điện thoại không có bàn phím vật lý: ẩn thước kẻ và phím tắt */}
                <IconButton
                  label="Phím tắt"
                  icon={Keyboard}
                  onClick={() => setShortcutsOpen(true)}
                  className="max-md:hidden"
                />
                <IconButton label="Lớp" icon={Layers} onClick={() => onOpenTab("layers")} />
                <IconButton label="Sửa nhanh chữ" icon={TextCursorInput} onClick={() => setQuickTextOpen(true)} />
              </div>

              <ZoomControl zoom={zoom} onZoomChange={onZoomChange} onZoomReset={onZoomReset} />

              <div className={groupClass} role="group" aria-label="Màu trên thiệp">
                <IconButton
                  label={paletteOpen ? "Ẩn màu trên thiệp" : "Màu trên thiệp"}
                  icon={Palette}
                  active={paletteOpen}
                  onClick={() => setPaletteOpen((o) => !o)}
                />
                <CardColorList open={paletteOpen} />
              </div>
            </div>
          </div>
        </div>

        <div className={`${groupClass} shrink-0`}>
          <Tooltip title={collapsed ? "Mở thanh công cụ" : "Thu gọn thanh công cụ"} placement="left">
            <button
              type="button"
              aria-label={collapsed ? "Mở thanh công cụ" : "Thu gọn thanh công cụ"}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((c) => !c)}
              className={iconButtonClass()}
            >
              <MorphIcon icon={collapsed ? ChevronsUp : ChevronsDown} size={18} />
            </button>
          </Tooltip>
        </div>
      </div>

      <Tooltip title="Trò chuyện với hỗ trợ" placement="left">
        <button
          type="button"
          aria-label="Trò chuyện với hỗ trợ"
          onClick={() => message.info("Kênh trò chuyện hỗ trợ sắp ra mắt.")}
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink shadow-[0_4px_16px_rgba(0,0,0,0.18)] transition-colors hover:bg-surface-muted"
        >
          <MessageCircle size={22} />
        </button>
      </Tooltip>

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <QuickTextModal
        open={quickTextOpen}
        onClose={() => setQuickTextOpen(false)}
        onFocusElement={onFocusElement}
      />
    </div>
  );
};

export default CanvasSideToolbar;
