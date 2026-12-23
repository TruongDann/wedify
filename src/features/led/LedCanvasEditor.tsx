"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Dropdown, Tooltip } from "antd";
import type { MenuProps } from "antd";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  ArrowDown,
  ArrowUp,
  ChevronsDown,
  ChevronsUp,
  Copy,
  Ellipsis,
  Group,
  Trash2,
  Ungroup,
} from "lucide-react";
import { Lock, LockOpen } from "lucide";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";
import {
  RotateHandle,
  ROTATE_GAP,
  TOOLBAR_GAP,
  TOOLBAR_HEIGHT,
  toolbarBtn,
  type RotateDrag,
} from "@/features/editor/components/ElementToolbar";
import type { LedScreenData } from "./led";
import {
  duplicateElements,
  elementColor,
  expandGroups,
  groupElements,
  isSingleGroup,
  removeElements,
  reorderElement,
  ungroupElements,
  type LedElement,
  type LedLayerMove,
} from "./ledElements";
import { LedStage } from "./LedStage";

// Lớp chỉnh sửa đặt chồng lên khung LED, làm giống editor thiệp:
// bấm chọn (Shift/Ctrl để chọn thêm, kéo chỗ trống để quét chọn), chọn một phần tử thuộc nhóm là chọn cả nhóm,
// khung chọn có chấm góc (phóng đều), chấm cạnh (đổi bề ngang), nút xoay bên dưới (Shift: từng 15°),
// thanh công cụ nổi phía trên (nhân đôi, xoá, thứ lớp, khoá; chọn nhiều: nhóm, căn chỉnh),
// bấm đúp hộp văn bản để gõ chữ ngay trên khung.
// Toạ độ tính bằng px của khung rồi đổi ra % khi lưu, nên đúng ở mọi mức thu phóng.

/** step: mở một bước hoàn tác mới · silent: nằm trong thao tác đang kéo (không thêm bước) */
export type LedChangeMode = "step" | "silent";

interface Props {
  screen: Pick<LedScreenData, "width" | "height" | "theme" | "content">;
  className?: string;
  style?: React.CSSProperties;
  selectedIds: string[];
  primaryId: string | null;
  onSelect: (ids: string[], primary?: string | null) => void;
  onChange: (texts: LedElement[], mode: LedChangeMode) => void;
}

interface Geo {
  cx: number;
  cy: number;
  w: number;
  h: number;
  r: number;
}
interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
interface Guides {
  x: number[];
  y: number[];
}
type Point = { x: number; y: number };

const SNAP = 6;
const MIN_PX = 6;
const CORNERS = [
  { key: "nw", sx: -1, sy: -1, cursor: "cursor-nwse-resize" },
  { key: "ne", sx: 1, sy: -1, cursor: "cursor-nesw-resize" },
  { key: "se", sx: 1, sy: 1, cursor: "cursor-nwse-resize" },
  { key: "sw", sx: -1, sy: 1, cursor: "cursor-nesw-resize" },
] as const;
type Side = "left" | "right" | "top" | "bottom";

const ANCHOR =
  "pointer-events-auto absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-white bg-primary shadow-[0_1px_3px_rgba(0,0,0,0.3)] touch-none";

const rad = (deg: number) => (deg * Math.PI) / 180;
const round = (value: number, digits = 2) => Math.round(value * 10 ** digits) / 10 ** digits;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
/** Góc trong khoảng [-180, 180) như API nhận */
const normalizeAngle = (deg: number) => round((((deg + 180) % 360) + 360) % 360 - 180, 1);
const rotatePoint = (p: Point, pivot: Point, deg: number): Point => {
  const a = rad(deg);
  const dx = p.x - pivot.x;
  const dy = p.y - pivot.y;
  return { x: pivot.x + dx * Math.cos(a) - dy * Math.sin(a), y: pivot.y + dx * Math.sin(a) + dy * Math.cos(a) };
};

/** Khung bao thẳng trục của phần tử (đã tính xoay) */
const geoBox = (g: Geo): Box => {
  const a = rad(g.r);
  const hw = Math.abs((g.w / 2) * Math.cos(a)) + Math.abs((g.h / 2) * Math.sin(a));
  const hh = Math.abs((g.w / 2) * Math.sin(a)) + Math.abs((g.h / 2) * Math.cos(a));
  return { left: g.cx - hw, right: g.cx + hw, top: g.cy - hh, bottom: g.cy + hh };
};
const unionBox = (boxes: Box[]): Box | null =>
  boxes.length
    ? {
        left: Math.min(...boxes.map((b) => b.left)),
        top: Math.min(...boxes.map((b) => b.top)),
        right: Math.max(...boxes.map((b) => b.right)),
        bottom: Math.max(...boxes.map((b) => b.bottom)),
      }
    : null;

export const LedCanvasEditor: React.FC<Props> = ({ screen, className = "", style, selectedIds, primaryId, onSelect, onChange }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const texts = React.useMemo(() => screen.content.texts ?? [], [screen.content.texts]);
  const [sizes, setSizes] = useState<{ W: number; H: number; heights: Record<string, number> }>({ W: 0, H: 0, heights: {} });
  const [guides, setGuides] = useState<Guides>({ x: [], y: [] });
  const [marquee, setMarquee] = useState<Box | null>(null);
  const [rotateDrag, setRotateDrag] = useState<RotateDrag | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Dùng bản mới nhất trong các trình nghe sự kiện của thao tác kéo
  const live = useRef({ texts, selectedIds, onChange, onSelect });
  useEffect(() => {
    live.current = { texts, selectedIds, onChange, onSelect };
  });

  const stageEl = () => wrapRef.current?.querySelector<HTMLElement>("[data-led-stage]") ?? null;

  /** Đo khung và từng phần tử (px của khung, chưa tính xoay) */
  const measure = () => {
    const stage = stageEl();
    if (!stage) return { W: 0, H: 0, geos: {} as Record<string, Geo> };
    const W = stage.offsetWidth;
    const H = stage.offsetHeight;
    const geos: Record<string, Geo> = {};
    for (const el of live.current.texts) {
      const node = stage.querySelector<HTMLElement>(`[data-led-el="${el.id}"]`);
      if (!node) continue;
      geos[el.id] = { cx: (el.x / 100) * W, cy: (el.y / 100) * H, w: node.offsetWidth, h: node.offsetHeight, r: el.rotation };
    }
    return { W, H, geos };
  };

  // Kích thước khung và chiều cao từng phần tử (chữ xuống dòng, font tải xong...) theo ResizeObserver;
  // vị trí, bề ngang, góc xoay lấy thẳng từ dữ liệu nên khung chọn đi theo ngay khi kéo
  const idKey = texts.map((el) => el.id).join("|");
  useEffect(() => {
    const stage = stageEl();
    if (!stage) return;
    const observer = new ResizeObserver(() => {
      const heights: Record<string, number> = {};
      stage.querySelectorAll<HTMLElement>("[data-led-el]").forEach((node) => {
        heights[node.dataset.ledEl ?? ""] = node.offsetHeight;
      });
      setSizes({ W: stage.offsetWidth, H: stage.offsetHeight, heights });
    });
    observer.observe(stage);
    stage.querySelectorAll<HTMLElement>("[data-led-el]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [idKey]);

  // Bỏ ô sửa chữ khi phần tử không còn
  if (editingId && !texts.some((el) => el.id === editingId)) setEditingId(null);

  const toStage = (event: { clientX: number; clientY: number }): Point => {
    const rect = stageEl()?.getBoundingClientRect();
    return rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : { x: 0, y: 0 };
  };

  /**
   * Một thao tác kéo: trình nghe trên window (không mất khi con trỏ ra khỏi khung).
   * Lần đổi đầu tiên mở một bước hoàn tác, các lần sau gộp vào bước đó.
   */
  const gesture = (onMove: (event: PointerEvent, commit: (next: LedElement[]) => void) => void, onEnd?: (moved: boolean) => void) => {
    let first = true;
    let moved = false;
    const commit = (next: LedElement[]) => {
      moved = true;
      live.current.onChange(next, first ? "step" : "silent");
      first = false;
    };
    const move = (event: PointerEvent) => onMove(event, commit);
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setGuides({ x: [], y: [] });
      onEnd?.(moved);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  // ---------------------------------------------------------------------------
  // Chọn và kéo phần tử
  // ---------------------------------------------------------------------------
  const onElementPointerDown = (id: string, event: React.PointerEvent) => {
    if (event.button !== 0 || editingId === id) return;
    if (editingId) setEditingId(null);
    const current = live.current.selectedIds;
    const members = expandGroups(texts, [id]);
    // Shift/Ctrl + bấm: thêm hoặc bỏ khỏi vùng chọn
    if (event.shiftKey || event.ctrlKey || event.metaKey) {
      const next = current.includes(id) ? current.filter((x) => !members.includes(x)) : [...current, ...members.filter((x) => !current.includes(x))];
      onSelect(next, next.includes(id) ? id : (next[0] ?? null));
      return;
    }
    event.preventDefault();
    const inSelection = current.includes(id);
    const ids = inSelection ? current : members;
    if (!inSelection) onSelect(ids, id);
    else if (primaryId !== id) onSelect(ids, id);

    const start = measure();
    const movable = texts.filter((el) => ids.includes(el.id) && !el.locked);
    const others = texts.filter((el) => !ids.includes(el.id)).map((el) => start.geos[el.id]).filter(Boolean).map(geoBox);
    const box = unionBox(movable.map((el) => start.geos[el.id]).filter(Boolean).map(geoBox));
    const p0 = toStage(event);
    let dragging = false;

    gesture(
      (ev, commit) => {
        if (!box || !movable.length) return;
        const p = toStage(ev);
        let dx = p.x - p0.x;
        let dy = p.y - p0.y;
        if (!dragging && Math.hypot(dx, dy) < 3) return;
        dragging = true;
        // Hít vào giữa / mép khung và mép, tâm các phần tử khác (như đường gióng của editor thiệp)
        const xs = [0, start.W / 2, start.W, ...others.flatMap((b) => [b.left, (b.left + b.right) / 2, b.right])];
        const ys = [0, start.H / 2, start.H, ...others.flatMap((b) => [b.top, (b.top + b.bottom) / 2, b.bottom])];
        const snapAxis = (edges: number[], lines: number[]) => {
          let best: { diff: number; line: number } | null = null;
          for (const edge of edges)
            for (const line of lines) {
              const diff = line - edge;
              if (Math.abs(diff) <= SNAP && (!best || Math.abs(diff) < Math.abs(best.diff))) best = { diff, line };
            }
          return best;
        };
        const sx = ev.altKey ? null : snapAxis([box.left + dx, (box.left + box.right) / 2 + dx, box.right + dx], xs);
        const sy = ev.altKey ? null : snapAxis([box.top + dy, (box.top + box.bottom) / 2 + dy, box.bottom + dy], ys);
        if (sx) dx += sx.diff;
        if (sy) dy += sy.diff;
        setGuides({ x: sx ? [sx.line] : [], y: sy ? [sy.line] : [] });
        const ddx = (dx / start.W) * 100;
        const ddy = (dy / start.H) * 100;
        commit(
          live.current.texts.map((el) => {
            const from = movable.find((m) => m.id === el.id);
            return from ? { ...el, x: round(clamp(from.x + ddx, 0, 100)), y: round(clamp(from.y + ddy, 0, 100)) } : el;
          }),
        );
      },
      (moved) => {
        // Bấm (không kéo) vào một phần tử trong vùng chọn nhiều: chỉ chọn phần tử đó (và nhóm của nó)
        if (!moved && inSelection && current.length > members.length) live.current.onSelect(members, id);
      },
    );
  };

  /** Kéo chỗ trống: quét chọn; bấm chỗ trống: bỏ chọn */
  const onBackgroundPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    if (editingId) setEditingId(null);
    event.preventDefault();
    const additive = event.shiftKey || event.ctrlKey || event.metaKey ? selectedIds : [];
    const p0 = toStage(event);
    const start = measure();
    let box: Box | null = null;
    gesture(
      (ev) => {
        const p = toStage(ev);
        if (!box && Math.hypot(p.x - p0.x, p.y - p0.y) < 3) return;
        box = { left: Math.min(p0.x, p.x), top: Math.min(p0.y, p.y), right: Math.max(p0.x, p.x), bottom: Math.max(p0.y, p.y) };
        setMarquee(box);
        const hits = live.current.texts
          .filter((el) => {
            const g = start.geos[el.id];
            if (!g || !box) return false;
            const b = geoBox(g);
            return b.right >= box.left && b.left <= box.right && b.bottom >= box.top && b.top <= box.bottom;
          })
          .map((el) => el.id);
        const ids = expandGroups(live.current.texts, [...additive, ...hits.filter((id) => !additive.includes(id))]);
        live.current.onSelect(ids, ids[0] ?? null);
      },
      () => {
        if (!box && !additive.length) live.current.onSelect([], null);
        setMarquee(null);
      },
    );
  };

  // ---------------------------------------------------------------------------
  // Khung chọn
  // ---------------------------------------------------------------------------
  const { W, H } = sizes;
  const geos: Record<string, Geo> = {};
  for (const el of texts) {
    const h = sizes.heights[el.id];
    if (h !== undefined && W) geos[el.id] = { cx: (el.x / 100) * W, cy: (el.y / 100) * H, w: (el.width / 100) * W, h, r: el.rotation };
  }
  const selected = texts.filter((el) => selectedIds.includes(el.id) && geos[el.id]);
  const single = selected.length === 1 ? selected[0] : null;
  const singleGeo = single ? geos[single.id] : null;
  const selBox = unionBox(selected.map((el) => geoBox(geos[el.id])));
  const movableSel = selected.filter((el) => !el.locked);

  /** Chấm góc: phóng đều quanh góc đối diện (chữ to ra cả cỡ chữ, như kéo góc trong editor thiệp) */
  const startScale = (event: React.PointerEvent, sx: number, sy: number) => {
    event.preventDefault();
    event.stopPropagation();
    const start = measure();
    let corner: Point;
    let pivot: Point;
    if (single && singleGeo) {
      const g = start.geos[single.id];
      corner = rotatePoint({ x: g.cx + (sx * g.w) / 2, y: g.cy + (sy * g.h) / 2 }, { x: g.cx, y: g.cy }, g.r);
      pivot = rotatePoint({ x: g.cx - (sx * g.w) / 2, y: g.cy - (sy * g.h) / 2 }, { x: g.cx, y: g.cy }, g.r);
    } else {
      const b = unionBox(movableSel.map((el) => geoBox(start.geos[el.id])));
      if (!b) return;
      corner = { x: sx < 0 ? b.left : b.right, y: sy < 0 ? b.top : b.bottom };
      pivot = { x: sx < 0 ? b.right : b.left, y: sy < 0 ? b.bottom : b.top };
    }
    const v = { x: corner.x - pivot.x, y: corner.y - pivot.y };
    const len2 = v.x * v.x + v.y * v.y || 1;
    const targets = movableSel.map((el) => ({ el, g: start.geos[el.id] }));
    gesture((ev, commit) => {
      const p = toStage(ev);
      const k = clamp(((p.x - pivot.x) * v.x + (p.y - pivot.y) * v.y) / len2, 0.05, 20);
      commit(
        live.current.texts.map((el) => {
          const t = targets.find((item) => item.el.id === el.id);
          if (!t) return el;
          const cx = pivot.x + (t.g.cx - pivot.x) * k;
          const cy = pivot.y + (t.g.cy - pivot.y) * k;
          return {
            ...el,
            x: round(clamp((cx / start.W) * 100, 0, 100)),
            y: round(clamp((cy / start.H) * 100, 0, 100)),
            width: round(clamp(t.el.width * k, 1, 100)),
            size: t.el.kind === "line" ? t.el.size : round(clamp(t.el.size * k, 0.1, 100)),
          };
        }),
      );
    });
  };

  /** Chấm cạnh (một phần tử): đổi bề ngang (chữ xuống dòng lại), khung mờ thì đổi cả chiều cao; cạnh đối diện đứng yên */
  const startSide = (event: React.PointerEvent, side: Side) => {
    event.preventDefault();
    event.stopPropagation();
    if (!single) return;
    const start = measure();
    const g = start.geos[single.id];
    const horizontal = side === "left" || side === "right";
    const sign = side === "right" || side === "bottom" ? 1 : -1;
    const a = rad(g.r);
    const axis = horizontal ? { x: Math.cos(a), y: Math.sin(a) } : { x: -Math.sin(a), y: Math.cos(a) };
    const half = (horizontal ? g.w : g.h) / 2;
    const fixed = { x: g.cx - sign * axis.x * half, y: g.cy - sign * axis.y * half };
    gesture((ev, commit) => {
      const p = toStage(ev);
      const length = Math.max(MIN_PX, ((p.x - fixed.x) * axis.x + (p.y - fixed.y) * axis.y) * sign);
      const cx = fixed.x + sign * axis.x * (length / 2);
      const cy = fixed.y + sign * axis.y * (length / 2);
      const changes: Partial<LedElement> = {
        x: round(clamp((cx / start.W) * 100, 0, 100)),
        y: round(clamp((cy / start.H) * 100, 0, 100)),
        ...(horizontal ? { width: round(clamp((length / start.W) * 100, 1, 100)) } : { size: round(clamp((length / start.H) * 100, 0.5, 100)) }),
      };
      commit(live.current.texts.map((el) => (el.id === single.id ? { ...el, ...changes } : el)));
    });
  };

  /** Nút xoay: xoay một phần tử quanh tâm của nó, nhiều phần tử quanh tâm vùng chọn */
  const startRotate = (event: React.PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const start = measure();
    const targets = movableSel.map((el) => ({ el, g: start.geos[el.id] }));
    const b = unionBox(targets.map((t) => geoBox(t.g)));
    if (!b || !targets.length) return;
    const pivot = single ? { x: targets[0].g.cx, y: targets[0].g.cy } : { x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 };
    const base = single ? single.rotation : 0;
    const p0 = toStage(event);
    const angle0 = (Math.atan2(p0.y - pivot.y, p0.x - pivot.x) * 180) / Math.PI;
    const radius = Math.hypot(p0.x - pivot.x, p0.y - pivot.y);
    gesture(
      (ev, commit) => {
        const p = toStage(ev);
        const dir = Math.atan2(p.y - pivot.y, p.x - pivot.x);
        let delta = (dir * 180) / Math.PI - angle0;
        if (ev.shiftKey) delta = Math.round((base + delta) / 15) * 15 - base;
        setRotateDrag({
          handle: { x: pivot.x + Math.cos(dir) * radius, y: pivot.y + Math.sin(dir) * radius },
          angle: (((base + delta) % 360) + 360) % 360,
        });
        commit(
          live.current.texts.map((el) => {
            const t = targets.find((item) => item.el.id === el.id);
            if (!t) return el;
            const c = rotatePoint({ x: t.g.cx, y: t.g.cy }, pivot, delta);
            return {
              ...el,
              x: round(clamp((c.x / start.W) * 100, 0, 100)),
              y: round(clamp((c.y / start.H) * 100, 0, 100)),
              rotation: normalizeAngle(t.el.rotation + delta),
            };
          }),
        );
      },
      () => setRotateDrag(null),
    );
  };

  // ---------------------------------------------------------------------------
  // Thanh công cụ
  // ---------------------------------------------------------------------------
  const change = (next: LedElement[]) => onChange(next, "step");
  const duplicate = () => {
    const result = duplicateElements(texts, selectedIds);
    if (!result.ids.length) return;
    change(result.texts);
    onSelect(result.ids, result.ids[0]);
  };
  const remove = () => {
    change(removeElements(texts, selectedIds));
    onSelect([], null);
  };
  const isGroup = isSingleGroup(texts, selectedIds);
  const toggleGroup = () => change(isGroup ? ungroupElements(texts, selectedIds) : groupElements(texts, selectedIds));

  /** Căn chỉnh / giãn đều: mỗi nhóm là một khối, khối bị khoá đứng yên */
  const align = (mode: string) => {
    const units = new Map<string, LedElement[]>();
    for (const el of selected) {
      const key = el.groupId ?? el.id;
      units.set(key, [...(units.get(key) ?? []), el]);
    }
    const list = [...units.values()].map((members) => ({
      members,
      locked: members.some((el) => el.locked),
      box: unionBox(members.map((el) => geoBox(geos[el.id])))!,
    }));
    if (list.length < 2 || !selBox) return;
    const shifts = new Map<LedElement[], Point>();
    if (mode === "distributeX" || mode === "distributeY") {
      const [s, e] = mode === "distributeX" ? (["left", "right"] as const) : (["top", "bottom"] as const);
      const sorted = [...list].sort((a, b) => a.box[s] - b.box[s]);
      const span = sorted[sorted.length - 1].box[e] - sorted[0].box[s];
      const sizes = sorted.reduce((sum, u) => sum + u.box[e] - u.box[s], 0);
      const gap = (span - sizes) / (sorted.length - 1);
      let cursor = sorted[0].box[s];
      for (const unit of sorted) {
        const delta = cursor - unit.box[s];
        cursor += unit.box[e] - unit.box[s] + gap;
        shifts.set(unit.members, mode === "distributeX" ? { x: delta, y: 0 } : { x: 0, y: delta });
      }
    } else {
      for (const unit of list) {
        const { box } = unit;
        const dx =
          mode === "left"
            ? selBox.left - box.left
            : mode === "right"
              ? selBox.right - box.right
              : mode === "centerX"
                ? (selBox.left + selBox.right) / 2 - (box.left + box.right) / 2
                : 0;
        const dy =
          mode === "top"
            ? selBox.top - box.top
            : mode === "bottom"
              ? selBox.bottom - box.bottom
              : mode === "centerY"
                ? (selBox.top + selBox.bottom) / 2 - (box.top + box.bottom) / 2
                : 0;
        shifts.set(unit.members, { x: dx, y: dy });
      }
    }
    const byId = new Map<string, Point>();
    for (const unit of list) {
      if (unit.locked) continue;
      const shift = shifts.get(unit.members);
      if (shift) unit.members.forEach((el) => byId.set(el.id, shift));
    }
    change(
      texts.map((el) => {
        const shift = byId.get(el.id);
        return shift
          ? { ...el, x: round(clamp(el.x + (shift.x / W) * 100, 0, 100)), y: round(clamp(el.y + (shift.y / H) * 100, 0, 100)) }
          : el;
      }),
    );
  };

  const alignItems: MenuProps["items"] = [
    { key: "left", icon: <AlignStartVertical size={16} />, label: "Căn trái" },
    { key: "centerX", icon: <AlignCenterVertical size={16} />, label: "Căn giữa ngang" },
    { key: "right", icon: <AlignEndVertical size={16} />, label: "Căn phải" },
    { type: "divider" },
    { key: "top", icon: <AlignStartHorizontal size={16} />, label: "Căn trên" },
    { key: "centerY", icon: <AlignCenterHorizontal size={16} />, label: "Căn giữa dọc" },
    { key: "bottom", icon: <AlignEndHorizontal size={16} />, label: "Căn dưới" },
    { type: "divider" },
    { key: "distributeX", icon: <AlignHorizontalDistributeCenter size={16} />, label: "Giãn đều ngang", disabled: selected.length < 3 },
    { key: "distributeY", icon: <AlignVerticalDistributeCenter size={16} />, label: "Giãn đều dọc", disabled: selected.length < 3 },
  ];

  const layerMenu = (element: LedElement): MenuProps["items"] => {
    const index = texts.findIndex((el) => el.id === element.id);
    const layer = (move: LedLayerMove) => change(reorderElement(texts, element.id, move));
    return [
      { key: "front", icon: <ChevronsUp size={16} />, label: "Đưa lên trên cùng", disabled: index === texts.length - 1, onClick: () => layer("front") },
      { key: "back", icon: <ChevronsDown size={16} />, label: "Đưa xuống dưới cùng", disabled: index === 0, onClick: () => layer("back") },
      { key: "forward", icon: <ArrowUp size={16} />, label: "Đưa lên một lớp", disabled: index === texts.length - 1, onClick: () => layer("forward") },
      { key: "backward", icon: <ArrowDown size={16} />, label: "Đưa xuống một lớp", disabled: index === 0, onClick: () => layer("backward") },
      { type: "divider" },
      {
        key: "lock",
        icon: <MorphIcon icon={element.locked ? LockOpen : Lock} size={16} />,
        label: element.locked ? "Mở khóa vị trí" : "Khóa vị trí",
        onClick: () => change(texts.map((el) => (el.id === element.id ? { ...el, locked: !el.locked } : el))),
      },
      { key: "current", disabled: true, label: `Lớp hiện tại: ${index}` },
    ];
  };

  // ---------------------------------------------------------------------------
  // Sửa chữ ngay trên khung
  // ---------------------------------------------------------------------------
  const editing = editingId ? texts.find((el) => el.id === editingId) : null;
  const finishEdit = (value: string | null) => {
    const element = editing;
    setEditingId(null);
    if (!element || value === null || value === element.text) return;
    if (!value.trim()) {
      change(removeElements(texts, [element.id]));
      onSelect([], null);
      return;
    }
    // Gõ tay thì dòng không còn tự đổi theo tên / ngày cưới
    const field = element.field === "names" || element.field === "monogram" || element.field === "date" ? undefined : element.field;
    change(texts.map((el) => (el.id === element.id ? { ...el, text: value, field } : el)));
  };

  /** Thanh công cụ trên khung chọn; không đủ chỗ thì xuống dưới (chừa nút xoay); vẫn tràn thì giữ trong mép khung */
  const toolbarTop = (box: Box) => {
    const above = box.top - TOOLBAR_HEIGHT - TOOLBAR_GAP;
    if (above >= -TOOLBAR_GAP) return above;
    const below = box.bottom + TOOLBAR_GAP + ROTATE_GAP;
    if (below + TOOLBAR_HEIGHT <= H + TOOLBAR_GAP) return below;
    return clamp(above, -TOOLBAR_GAP, Math.max(-TOOLBAR_GAP, H - TOOLBAR_HEIGHT));
  };
  const toolbarClass =
    "pointer-events-auto absolute flex items-center gap-1 px-2 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.18)] -translate-x-1/2 whitespace-nowrap";

  let overlay: React.ReactNode = null;
  if (single && singleGeo && !editing) {
    const g = singleGeo;
    const a = rad(g.r);
    const reach = g.h / 2 + ROTATE_GAP;
    const rotator = { x: g.cx - Math.sin(a) * reach, y: g.cy + Math.cos(a) * reach };
    const sides: Side[] = single.kind === "panel" ? ["left", "right", "top", "bottom"] : ["left", "right"];
    const box = geoBox(g);
    overlay = (
      <>
        <div
          className="absolute border-[1.5px] border-primary"
          style={{ left: g.cx, top: g.cy, width: g.w, height: g.h, transform: `translate(-50%, -50%) rotate(${g.r}deg)` }}
        >
          {!single.locked && (
            <>
              {single.kind !== "line" &&
                CORNERS.map((c) => (
                  <span
                    key={c.key}
                    aria-hidden
                    onPointerDown={(e) => startScale(e, c.sx, c.sy)}
                    className={`${ANCHOR} ${c.cursor}`}
                    style={{ left: c.sx < 0 ? 0 : "100%", top: c.sy < 0 ? 0 : "100%" }}
                  />
                ))}
              {sides.map((side) => (
                <span
                  key={side}
                  aria-hidden
                  onPointerDown={(e) => startSide(e, side)}
                  className={`${ANCHOR} ${side === "left" || side === "right" ? "cursor-ew-resize" : "cursor-ns-resize"}`}
                  style={{
                    left: side === "left" ? 0 : side === "right" ? "100%" : "50%",
                    top: side === "top" ? 0 : side === "bottom" ? "100%" : "50%",
                  }}
                />
              ))}
            </>
          )}
        </div>
        {!single.locked && <RotateHandle position={rotator} drag={rotateDrag} onPointerDown={startRotate} />}
        <div className={toolbarClass} style={{ left: g.cx, top: toolbarTop(box), height: TOOLBAR_HEIGHT }} onPointerDown={(e) => e.stopPropagation()}>
          <Tooltip title="Nhân đôi (Ctrl+D)">
            <button type="button" className={toolbarBtn} onClick={duplicate} aria-label="Nhân đôi">
              <Copy size={16} />
            </button>
          </Tooltip>
          <Tooltip title="Xóa phần tử (Delete)">
            <button type="button" className={toolbarBtn} onClick={remove} aria-label="Xóa phần tử">
              <Trash2 size={16} />
            </button>
          </Tooltip>
          <Dropdown menu={{ items: layerMenu(single) }} trigger={["click"]}>
            <button type="button" className={toolbarBtn} aria-label="Xem thêm">
              <Ellipsis size={16} />
            </button>
          </Dropdown>
        </div>
      </>
    );
  } else if (selected.length > 1 && selBox && !editing) {
    const cx = (selBox.left + selBox.right) / 2;
    overlay = (
      <>
        {selected.map((el) => {
          const g = geos[el.id];
          return (
            <div
              key={el.id}
              className="absolute border border-primary/50"
              style={{ left: g.cx, top: g.cy, width: g.w, height: g.h, transform: `translate(-50%, -50%) rotate(${g.r}deg)` }}
            />
          );
        })}
        <div
          className="absolute border-[1.5px] border-primary"
          style={{ left: selBox.left, top: selBox.top, width: selBox.right - selBox.left, height: selBox.bottom - selBox.top }}
        >
          {movableSel.length > 0 &&
            CORNERS.map((c) => (
              <span
                key={c.key}
                aria-hidden
                onPointerDown={(e) => startScale(e, c.sx, c.sy)}
                className={`${ANCHOR} ${c.cursor}`}
                style={{ left: c.sx < 0 ? 0 : "100%", top: c.sy < 0 ? 0 : "100%" }}
              />
            ))}
        </div>
        {movableSel.length > 0 && (
          <RotateHandle position={{ x: cx, y: selBox.bottom + ROTATE_GAP }} drag={rotateDrag} onPointerDown={startRotate} />
        )}
        <div className={toolbarClass} style={{ left: cx, top: toolbarTop(selBox), height: TOOLBAR_HEIGHT }} onPointerDown={(e) => e.stopPropagation()}>
          <Tooltip title={isGroup ? "Bỏ nhóm (Ctrl+Shift+G)" : "Nhóm (Ctrl+G)"}>
            <button type="button" className={`${toolbarBtn} w-auto! shrink-0 gap-1.5 px-3 text-[13px] font-medium whitespace-nowrap`} onClick={toggleGroup}>
              {isGroup ? <Ungroup size={16} /> : <Group size={16} />}
              {isGroup ? "Bỏ nhóm" : "Nhóm"}
            </button>
          </Tooltip>
          <Dropdown menu={{ items: alignItems, onClick: ({ key }) => align(key) }} trigger={["click"]}>
            <Tooltip title="Căn chỉnh">
              <button type="button" className={toolbarBtn} aria-label="Căn chỉnh">
                <AlignCenterVertical size={16} />
              </button>
            </Tooltip>
          </Dropdown>
          <Tooltip title="Nhân đôi (Ctrl+D)">
            <button type="button" className={toolbarBtn} onClick={duplicate} aria-label="Nhân đôi">
              <Copy size={16} />
            </button>
          </Tooltip>
          <Tooltip title="Xóa (Delete)">
            <button type="button" className={toolbarBtn} onClick={remove} aria-label="Xóa các phần tử đã chọn">
              <Trash2 size={16} />
            </button>
          </Tooltip>
        </div>
      </>
    );
  }

  return (
    <div ref={wrapRef} className={`relative ${className}`} style={style}>
      <LedStage
        screen={screen}
        className="w-full rounded-sm bg-ink shadow-[0_8px_30px_rgba(31,32,64,0.18)]"
        onElementPointerDown={onElementPointerDown}
        onBackgroundPointerDown={onBackgroundPointerDown}
        onElementDoubleClick={(id) => {
          if (texts.find((el) => el.id === id)?.locked) return;
          onSelect([id], id);
          setEditingId(id);
        }}
        hiddenId={editingId}
      />
      <div className="pointer-events-none absolute inset-0 z-10" data-led-overlay>
        {guides.x.map((x) => (
          <div key={`gx-${x}`} className="absolute inset-y-0 w-px bg-primary" style={{ left: x }} />
        ))}
        {guides.y.map((y) => (
          <div key={`gy-${y}`} className="absolute inset-x-0 h-px bg-primary" style={{ top: y }} />
        ))}
        {overlay}
        {marquee && (
          <div
            className="absolute border border-primary bg-primary/10"
            style={{ left: marquee.left, top: marquee.top, width: marquee.right - marquee.left, height: marquee.bottom - marquee.top }}
          />
        )}
        {editing && geos[editing.id] && (
          <InlineTextEditor
            key={editing.id}
            element={editing}
            geo={geos[editing.id]}
            stageHeight={H}
            color={elementColor(editing, screen.content)}
            onDone={finishEdit}
          />
        )}
      </div>
    </div>
  );
};

/** Ô gõ chữ đè đúng chỗ hộp văn bản: Enter để xong (Shift+Enter xuống dòng), Esc để huỷ, bấm ra ngoài là lưu */
const InlineTextEditor: React.FC<{
  element: LedElement;
  geo: Geo;
  stageHeight: number;
  color: string;
  onDone: (value: string | null) => void;
}> = ({ element, geo, stageHeight, color, onDone }) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(element.text);
  const done = useRef(false);
  const finish = (next: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(next);
  };
  useLayoutEffect(() => {
    const area = ref.current;
    if (!area) return;
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  }, [value]);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const boxed = element.box === "light" || element.box === "dark";
  return (
    <textarea
      ref={ref}
      value={value}
      maxLength={300}
      rows={1}
      aria-label="Sửa chữ"
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => finish(value)}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") finish(null);
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          finish(value);
        }
      }}
      className="pointer-events-auto absolute resize-none overflow-hidden rounded-sm border-2 border-primary bg-transparent outline-none"
      style={{
        left: geo.cx,
        top: geo.cy,
        width: Math.max(geo.w, 40),
        transform: `translate(-50%, -50%) rotate(${geo.r}deg)`,
        fontFamily: `"${element.font}", serif`,
        fontSize: (element.size / 100) * stageHeight,
        fontWeight: element.weight,
        fontStyle: element.italic ? "italic" : "normal",
        letterSpacing: `${element.spacing}em`,
        lineHeight: element.lineHeight,
        textTransform: element.upper ? "uppercase" : "none",
        textAlign: element.align,
        color,
        padding: boxed ? "0.3em 0.7em" : 0,
        caretColor: color,
      }}
    />
  );
};
