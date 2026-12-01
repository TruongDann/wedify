import { useCallback } from "react";
import Konva from "konva";
import { EditorElement } from "@/types/editor";
import { Box, elementBox, unionBox } from "@/utils/elementBounds";

/**
 * Đường gióng khi kéo / co giãn:
 * - "align": hai cạnh hoặc hai tâm thẳng hàng (vẽ một đường liền)
 * - "spacing": khoảng cách hai bên bằng nhau (vẽ đoạn đo kèm số px)
 */
export interface GuideLine {
  kind: "align" | "spacing";
  orientation: "horizontal" | "vertical";
  points: number[];
  label?: string;
}

/** Ngưỡng hút tính theo pixel màn hình, đổi ra pixel thiệp theo mức zoom */
const SNAP_SCREEN_PX = 6;
/** Sai số coi như trùng khi vẽ đường gióng sau lúc đã hút */
const EPS = 0.5;

interface UseSnapLinesProps {
  elements: EditorElement[];
  canvasWidth: number;
  canvasHeight: number;
  zoom: number;
  /** Ô lưới (px) khi đang bật lưới; hút theo lưới nếu không có gì gần hơn */
  gridSize?: number;
}

type Axis = "x" | "y";

interface Target {
  value: number;
  /** Khoảng trên trục kia để vẽ đường gióng (canvas thì vẽ hết chiều dài) */
  span: [number, number];
  /** Ưu tiên thấp hơn khi bằng khoảng cách (lưới < phần tử, thiệp) */
  weak?: boolean;
}

const edges = (box: Box, axis: Axis) =>
  axis === "x"
    ? [box.left, (box.left + box.right) / 2, box.right]
    : [box.top, (box.top + box.bottom) / 2, box.bottom];

const shift = (box: Box, dx: number, dy: number): Box => ({
  left: box.left + dx,
  right: box.right + dx,
  top: box.top + dy,
  bottom: box.bottom + dy,
});

export const useSnapLines = ({
  elements,
  canvasWidth,
  canvasHeight,
  zoom,
  gridSize,
}: UseSnapLinesProps) => {
  const threshold = SNAP_SCREEN_PX / (zoom || 1);

  /** Các đường có thể hút tới trên một trục: mép, tâm của thiệp và của các phần tử khác */
  const collectTargets = useCallback(
    (axis: Axis, others: Box[]): Target[] => {
      const size = axis === "x" ? canvasWidth : canvasHeight;
      const across: [number, number] = [0, axis === "x" ? canvasHeight : canvasWidth];
      const targets: Target[] = [0, size / 2, size].map((value) => ({ value, span: across }));
      others.forEach((box) => {
        const span: [number, number] =
          axis === "x" ? [box.top, box.bottom] : [box.left, box.right];
        edges(box, axis).forEach((value) => targets.push({ value, span }));
      });
      return targets;
    },
    [canvasHeight, canvasWidth],
  );

  /** Độ dịch tốt nhất trên một trục để một cạnh/tâm của `box` trùng một đường đích */
  const bestOffset = (box: Box, axis: Axis, targets: Target[]) => {
    let best: { offset: number; score: number } | null = null;
    for (const s of edges(box, axis)) {
      for (const t of targets) {
        const offset = t.value - s;
        const score = Math.abs(offset) + (t.weak ? 0.01 : 0);
        if (Math.abs(offset) <= threshold && (!best || score < best.score)) {
          best = { offset, score };
        }
      }
    }
    return best?.offset ?? null;
  };

  /** Đường lưới gần nhất với từng cạnh (chỉ khi bật lưới) */
  const gridTargets = (box: Box, axis: Axis): Target[] => {
    if (!gridSize) return [];
    return edges(box, axis).map((v) => ({
      value: Math.round(v / gridSize) * gridSize,
      span: [0, 0] as [number, number],
      weak: true,
    }));
  };

  /**
   * Hút để khoảng cách tới hai hàng xóm gần nhất bằng nhau (theo trục `axis`).
   * Trả về độ dịch và hai đoạn đo để vẽ.
   */
  const equalSpacing = (box: Box, axis: Axis, others: Box[]) => {
    const [lo, hi] = axis === "x" ? ["left", "right"] as const : ["top", "bottom"] as const;
    const [alo, ahi] = axis === "x" ? ["top", "bottom"] as const : ["left", "right"] as const;
    const overlapping = others.filter((o) => o[alo] < box[ahi] && o[ahi] > box[alo]);
    const before = overlapping
      .filter((o) => o[hi] <= box[lo] + threshold)
      .sort((a, b) => b[hi] - a[hi])[0];
    const after = overlapping
      .filter((o) => o[lo] >= box[hi] - threshold)
      .sort((a, b) => a[lo] - b[lo])[0];
    if (!before || !after) return null;
    const gapBefore = box[lo] - before[hi];
    const gapAfter = after[lo] - box[hi];
    const offset = (gapAfter - gapBefore) / 2;
    if (Math.abs(offset) > threshold || gapBefore + offset < 1) return null;
    return { offset, before, after };
  };

  /** Dựng đường gióng cho vị trí đã hút xong */
  const buildGuides = (box: Box, others: Box[], spacing: { x: ReturnType<typeof equalSpacing>; y: ReturnType<typeof equalSpacing> }) => {
    const guides: GuideLine[] = [];
    const seen = new Set<string>();
    const push = (g: GuideLine) => {
      const key = `${g.kind}:${g.orientation}:${g.points.map((p) => Math.round(p)).join(",")}`;
      if (!seen.has(key)) {
        seen.add(key);
        guides.push(g);
      }
    };

    (["x", "y"] as Axis[]).forEach((axis) => {
      const targets = collectTargets(axis, others);
      const [a0, a1] = axis === "x" ? [box.top, box.bottom] : [box.left, box.right];
      edges(box, axis).forEach((s) => {
        // Gộp mọi đích trùng đường này thành một đường gióng phủ từ đầu tới cuối
        const hits = targets.filter((t) => Math.abs(t.value - s) <= EPS);
        if (hits.length === 0) return;
        const from = Math.min(a0, ...hits.map((h) => h.span[0]));
        const to = Math.max(a1, ...hits.map((h) => h.span[1]));
        push({
          kind: "align",
          orientation: axis === "x" ? "vertical" : "horizontal",
          points: axis === "x" ? [s, from, s, to] : [from, s, to, s],
        });
      });

      const sp = spacing[axis];
      if (sp) {
        const mid =
          axis === "x"
            ? (Math.max(box.top, sp.before.top, sp.after.top) + Math.min(box.bottom, sp.before.bottom, sp.after.bottom)) / 2
            : (Math.max(box.left, sp.before.left, sp.after.left) + Math.min(box.right, sp.before.right, sp.after.right)) / 2;
        const gap = Math.round(axis === "x" ? box.left - sp.before.right : box.top - sp.before.bottom);
        const segs =
          axis === "x"
            ? [[sp.before.right, box.left], [box.right, sp.after.left]]
            : [[sp.before.bottom, box.top], [box.bottom, sp.after.top]];
        segs.forEach(([p0, p1]) =>
          push({
            kind: "spacing",
            orientation: axis === "x" ? "horizontal" : "vertical",
            points: axis === "x" ? [p0, mid, p1, mid] : [mid, p0, mid, p1],
            label: String(gap),
          }),
        );
      }
    });
    return guides;
  };

  /**
   * Hút khi kéo: dịch `node` để vùng đang kéo (cả nhóm nếu chọn nhiều) thẳng hàng
   * với thiệp / phần tử khác / lưới, rồi trả về các đường gióng cần vẽ.
   */
  const getSnapLines = useCallback(
    (draggedId: string, node: Konva.Node, selectedIds: string[] = [draggedId]): GuideLine[] => {
      const dragged = elements.find((el) => el.id === draggedId);
      if (!dragged) return [];
      const ids = new Set(selectedIds.includes(draggedId) ? selectedIds : [draggedId]);
      const dx = node.x() - dragged.position.x;
      const dy = node.y() - dragged.position.y;
      const start = unionBox(
        elements.filter((el) => ids.has(el.id)).map((el) => elementBox(el)),
      );
      if (!start) return [];
      let box = shift(start, dx, dy);
      const others = elements
        .filter((el) => !ids.has(el.id))
        .map((el) => elementBox(el));

      const offsets = { x: 0, y: 0 };
      const spacing: { x: ReturnType<typeof equalSpacing>; y: ReturnType<typeof equalSpacing> } = { x: null, y: null };
      (["x", "y"] as Axis[]).forEach((axis) => {
        const align = bestOffset(box, axis, [
          ...collectTargets(axis, others),
          ...gridTargets(box, axis),
        ]);
        const eq = equalSpacing(box, axis, others);
        // Thẳng hàng ưu tiên hơn giãn đều; giãn đều chỉ thắng khi gần hơn hẳn
        if (eq && (align === null || Math.abs(eq.offset) + 0.5 < Math.abs(align))) {
          offsets[axis] = eq.offset;
          spacing[axis] = eq;
        } else if (align !== null) {
          offsets[axis] = align;
        }
      });

      if (offsets.x || offsets.y) {
        node.position({ x: node.x() + offsets.x, y: node.y() + offsets.y });
        box = shift(box, offsets.x, offsets.y);
      }
      // Đã hút xong: giãn đều phải được tính lại theo vị trí mới để vẽ đúng
      return buildGuides(box, others, {
        x: spacing.x ? equalSpacing(box, "x", others) : null,
        y: spacing.y ? equalSpacing(box, "y", others) : null,
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [elements, collectTargets, threshold, gridSize],
  );

  /**
   * Hút khi kéo điểm co giãn (phần tử không xoay): đưa điểm về đường gióng gần nhất.
   * `pos` là toạ độ trên thiệp; trả về toạ độ đã hút và các đường gióng.
   */
  const snapPoint = useCallback(
    (pos: { x: number; y: number }, excludeIds: string[]) => {
      const exclude = new Set(excludeIds);
      const others = elements
        .filter((el) => !exclude.has(el.id))
        .map((el) => elementBox(el));
      const out = { ...pos };
      const guides: GuideLine[] = [];
      (["x", "y"] as Axis[]).forEach((axis) => {
        const targets = [
          ...collectTargets(axis, others),
          ...(gridSize
            ? [{ value: Math.round(pos[axis] / gridSize) * gridSize, span: [0, 0] as [number, number], weak: true }]
            : []),
        ];
        let best: Target | null = null;
        for (const t of targets) {
          const d = Math.abs(t.value - pos[axis]);
          if (d <= threshold && (!best || d < Math.abs(best.value - pos[axis]))) best = t;
        }
        if (!best) return;
        out[axis] = best.value;
        const other = axis === "x" ? pos.y : pos.x;
        const hits = targets.filter((t) => Math.abs(t.value - best!.value) <= EPS && !t.weak);
        const from = Math.min(other, ...hits.map((h) => h.span[0]));
        const to = Math.max(other, ...hits.map((h) => h.span[1]));
        guides.push({
          kind: "align",
          orientation: axis === "x" ? "vertical" : "horizontal",
          points: axis === "x" ? [best.value, from, best.value, to] : [from, best.value, to, best.value],
        });
      });
      return { pos: out, guides };
    },
    [elements, collectTargets, threshold, gridSize],
  );

  return { getSnapLines, snapPoint };
};
