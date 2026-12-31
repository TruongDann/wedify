import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import { EditorElement, CanvasSettings, HistoryState, TextElement } from "@/types/editor";
import { fitTextElement, TEXT_LAYOUT_KEYS } from "@/utils/textLayout";
import { elementBox } from "@/utils/elementBounds";

// Re-export helpers for backward compatibility
export {
  createTextElement,
  createImageElement,
  createShapeElement,
  createWidgetElement,
} from "./helpers";

// =============================================================================
// Types
// =============================================================================
export interface ViewOptions {
  /** Thước kẻ trên và trái vùng làm việc */
  rulers: boolean;
  /** Lưới trên thiệp; khi bật, phần tử hút theo đường lưới */
  grid: boolean;
  /** Màu đường lưới (hex) */
  gridColor: string;
  /** Khoảng cách ô lưới (px trên thiệp), trong khoảng GRID_SIZE_MIN–GRID_SIZE_MAX */
  gridSize: number;
}

/** Khoảng cách ô lưới mặc định (px trên thiệp); đường đậm mỗi GRID_MAJOR ô */
export const GRID_SIZE = 20;
export const GRID_MAJOR = 5;
export const GRID_SIZE_MIN = 5;
export const GRID_SIZE_MAX = 200;
/** Màu lưới cho người dùng chọn (màu hiển thị trên vùng làm việc, không thuộc thiệp) */
export const GRID_COLORS = ["#3B82F6", "#EC4899", "#EF4444", "#22C55E", "#6B7280", "#111827"];

interface EditorStore {
  // Canvas settings
  canvasSettings: CanvasSettings;
  setCanvasSettings: (settings: Partial<CanvasSettings>) => void;

  // Elements
  elements: EditorElement[];
  selectedElementId: string | null;
  selectedElementIds: string[];

  // Element actions
  addElement: (element: Omit<EditorElement, "id" | "zIndex">) => void;
  updateElement: (id: string, updates: Partial<EditorElement>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  selectElement: (id: string | null) => void;
  selectElements: (ids: string[]) => void;
  addToSelection: (id: string) => void;
  moveElement: (id: string, position: { x: number; y: number }) => void;
  resizeElement: (id: string, size: { width: number; height: number }) => void;
  rotateElement: (id: string, rotation: number) => void;
  /**
   * Cập nhật nhiều phần tử trong một lần (xoay nhóm, kéo co giãn trực tiếp).
   * Mặc định không lưu lịch sử — gọi saveHistory khi thao tác kết thúc.
   */
  patchElements: (
    patches: { id: string; changes: Partial<EditorElement> }[],
    options?: { history?: boolean },
  ) => void;
  /** Đo lại khung mọi phần tử chữ (vd. khi font vừa tải xong); giữ tâm để chữ không xê dịch */
  refitTextElements: () => void;

  // Hiển thị vùng làm việc (không thuộc thiệp, không lưu lịch sử)
  viewOptions: ViewOptions;
  setViewOption: <K extends keyof ViewOptions>(key: K, value: ViewOptions[K]) => void;

  // Thao tác trên các phần tử đang chọn (phím tắt)
  clipboard: EditorElement[];
  copySelection: () => void;
  cutSelection: () => void;
  paste: () => void;
  duplicateSelection: () => void;
  deleteSelection: () => void;
  selectAll: () => void;
  /** Dịch các phần tử đang chọn; không lưu lịch sử — gọi saveHistory khi nhả phím */
  nudgeSelection: (dx: number, dy: number) => void;
  /** Đổi thứ tự lớp: ids xếp từ trên cùng xuống dưới cùng */
  reorderLayers: (ids: string[]) => void;
  /** Gom các phần tử đang chọn thành một nhóm (lớp của nhóm xếp liền nhau) */
  groupSelection: () => void;
  ungroupSelection: () => void;
  /** Bấm Shift/Ctrl: thêm hoặc bỏ phần tử (cả nhóm của nó) khỏi vùng chọn */
  toggleSelection: (id: string) => void;
  /** Căn các phần tử đang chọn theo cạnh / tâm của cả vùng chọn */
  alignSelection: (
    mode: "left" | "centerX" | "right" | "top" | "centerY" | "bottom",
  ) => void;
  /** Giãn đều khoảng cách giữa các phần tử đang chọn (cần từ 3 phần tử) */
  distributeSelection: (axis: "x" | "y") => void;

  // Layer actions
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;

  // History
  history: HistoryState[];
  historyIndex: number;
  undo: () => void;
  redo: () => void;
  saveHistory: () => void;

  // Clear & Template
  clearCanvas: () => void;
  loadTemplate: (
    elements: EditorElement[],
    canvasSettings: CanvasSettings,
  ) => void;
}

// =============================================================================
// Default Values
// =============================================================================
export const defaultCanvasSettings: CanvasSettings = {
  width: 600,
  height: 800,
  backgroundColor: "#ffffff",
  backgroundImage: null,
  backgroundSize: "cover",
  backgroundMusic: null,
  isMusicPlaying: false,
};

/** Id các phần tử đang chọn (một hoặc nhiều) */
const getSelectedIds = (state: {
  selectedElementId: string | null;
  selectedElementIds: string[];
}) =>
  state.selectedElementIds.length > 0
    ? state.selectedElementIds
    : state.selectedElementId
      ? [state.selectedElementId]
      : [];

/**
 * Khung chữ luôn ôm vừa nội dung: đo lại khi thêm mới hoặc khi đổi thuộc tính ảnh hưởng kích thước.
 * `anchor` "center" dùng khi đo lại thiết kế có sẵn (giữ chữ đứng yên), "top" khi người dùng sửa.
 */
const fitText = (
  el: EditorElement,
  canvasWidth: number,
  prev?: EditorElement,
  anchor: "top" | "center" = "top",
): EditorElement => {
  if (el.type !== "text") return el;
  if (prev && !TEXT_LAYOUT_KEYS.some((key) => el[key] !== (prev as TextElement)[key])) return el;
  const padding = el.padding ?? { left: 0, right: 0 };
  return fitTextElement(el, {
    anchor,
    maxWidth: canvasWidth - padding.left - padding.right,
  });
};

/** Mở rộng danh sách id để gồm mọi phần tử cùng nhóm */
const expandGroups = (elements: EditorElement[], ids: string[]) => {
  const groupIds = new Set(
    elements
      .filter((el) => ids.includes(el.id) && el.groupId)
      .map((el) => el.groupId),
  );
  if (groupIds.size === 0) return ids;
  const extra = elements
    .filter(
      (el) => el.groupId && groupIds.has(el.groupId) && !ids.includes(el.id),
    )
    .map((el) => el.id);
  return [...ids, ...extra];
};

interface AlignUnit {
  ids: string[];
  locked: boolean;
  box: { left: number; top: number; right: number; bottom: number };
}

/**
 * Đơn vị để căn: mỗi nhóm nằm trọn trong vùng chọn là một khối, phần tử lẻ là một khối.
 * Nếu cả vùng chọn chỉ là một nhóm thì căn từng phần tử bên trong nhóm.
 */
const alignUnits = (elements: EditorElement[], ids: string[]): AlignUnit[] => {
  const selected = elements.filter((el) => ids.includes(el.id));
  const singleGroup =
    !!selected[0]?.groupId &&
    selected.every((el) => el.groupId === selected[0].groupId);
  const buckets = new Map<string, EditorElement[]>();
  selected.forEach((el) => {
    const key = !singleGroup && el.groupId ? `g:${el.groupId}` : el.id;
    buckets.set(key, [...(buckets.get(key) ?? []), el]);
  });
  return [...buckets.values()].map((members) => {
    const boxes = members.map((el) => elementBox(el));
    return {
      ids: members.map((el) => el.id),
      locked: members.some((el) => el.locked),
      box: {
        left: Math.min(...boxes.map((b) => b.left)),
        top: Math.min(...boxes.map((b) => b.top)),
        right: Math.max(...boxes.map((b) => b.right)),
        bottom: Math.max(...boxes.map((b) => b.bottom)),
      },
    };
  });
};

/** Dịch từng khối theo độ lệch tương ứng; khối có phần tử khóa thì giữ nguyên */
const shiftUnits = (
  elements: EditorElement[],
  shifts: { unit: AlignUnit; dx: number; dy: number }[],
) => {
  const delta = new Map<string, { dx: number; dy: number }>();
  shifts.forEach(({ unit, dx, dy }) => {
    if (unit.locked) return;
    unit.ids.forEach((id) => delta.set(id, { dx, dy }));
  });
  return elements.map((el) => {
    const d = delta.get(el.id);
    return d
      ? {
          ...el,
          position: { x: el.position.x + d.dx, y: el.position.y + d.dy },
        }
      : el;
  });
};

/** Cấp id mới cho cả nhóm phần tử; nút "cuộn tới" trỏ sang phần tử trong nhóm thì đi theo id mới của nó */
const withNewIds = (source: EditorElement[]): EditorElement[] => {
  const newIds = new Map(source.map((el) => [el.id, uuidv4()]));
  return source.map((el) => {
    const next = { ...el, id: newIds.get(el.id) ?? uuidv4() };
    const action = el.clickAction;
    if (action?.type !== "scroll") return next;
    return { ...next, clickAction: { ...action, targetId: newIds.get(action.targetId) ?? action.targetId } };
  });
};

/** Bản sao có id mới, lệch một chút để không đè lên bản gốc; nhóm được sao thành nhóm mới */
const cloneElements = (
  source: EditorElement[],
  startZIndex: number,
  offset: number,
): EditorElement[] => {
  const newGroupIds = new Map<string, string>();
  const groupFor = (groupId?: string) => {
    if (!groupId) return undefined;
    if (!newGroupIds.has(groupId)) newGroupIds.set(groupId, uuidv4());
    return newGroupIds.get(groupId);
  };
  return withNewIds(source)
    .sort((a, b) => a.zIndex - b.zIndex)
    .map(
      (el, i) =>
        ({
          ...JSON.parse(JSON.stringify(el)),
          groupId: groupFor(el.groupId),
          zIndex: startZIndex + i + 1,
          position: { x: el.position.x + offset, y: el.position.y + offset },
        }) as EditorElement,
    );
};

/**
 * Một thao tác của người dùng có thể gọi saveHistory nhiều lần trong cùng một lượt sự kiện
 * (vd. kéo cả nhóm: Konva bắn dragend / transformend cho từng phần tử). Các lần gọi đó được gộp
 * thành một bước hoàn tác; hết lượt sự kiện (setTimeout 0) thì bước tiếp theo mới tách riêng.
 */
let historyBatchTimer: ReturnType<typeof setTimeout> | null = null;

// =============================================================================
// Store
// =============================================================================
export const useEditorStore = create<EditorStore>((set, get) => ({
  // ---------------------------------------------------------------------------
  // Initial State
  // ---------------------------------------------------------------------------
  canvasSettings: defaultCanvasSettings,
  elements: [],
  selectedElementId: null,
  selectedElementIds: [],
  clipboard: [],
  history: [],
  historyIndex: -1,
  viewOptions: { rulers: true, grid: false, gridColor: GRID_COLORS[2], gridSize: GRID_SIZE },

  setViewOption: (key, value) => {
    set((state) => ({ viewOptions: { ...state.viewOptions, [key]: value } }));
  },

  // ---------------------------------------------------------------------------
  // Canvas Settings
  // ---------------------------------------------------------------------------
  setCanvasSettings: (settings) => {
    set((state) => ({
      canvasSettings: { ...state.canvasSettings, ...settings },
    }));
    get().saveHistory();
  },

  // ---------------------------------------------------------------------------
  // Element CRUD
  // ---------------------------------------------------------------------------
  addElement: (element) => {
    const id = uuidv4();
    const maxZIndex = Math.max(0, ...get().elements.map((e) => e.zIndex));
    const newElement = fitText(
      { ...element, id, zIndex: maxZIndex + 1 } as EditorElement,
      get().canvasSettings.width,
    );

    set((state) => ({
      elements: [...state.elements, newElement],
      selectedElementId: id,
    }));
    get().saveHistory();
  },

  updateElement: (id, updates) => {
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id
          ? fitText({ ...el, ...updates } as EditorElement, state.canvasSettings.width, el)
          : el,
      ),
    }));
    get().saveHistory();
  },

  deleteElement: (id) => {
    set((state) => ({
      elements: state.elements.filter((el) => el.id !== id),
      selectedElementId:
        state.selectedElementId === id ? null : state.selectedElementId,
    }));
    get().saveHistory();
  },

  duplicateElement: (id) => {
    const element = get().elements.find((el) => el.id === id);
    if (element) {
      const newId = uuidv4();
      const maxZIndex = Math.max(0, ...get().elements.map((e) => e.zIndex));
      const newElement = {
        ...element,
        id: newId,
        zIndex: maxZIndex + 1,
        position: {
          x: element.position.x + 20,
          y: element.position.y + 20,
        },
      };
      set((state) => ({
        elements: [...state.elements, newElement],
        selectedElementId: newId,
      }));
      get().saveHistory();
    }
  },

  // ---------------------------------------------------------------------------
  // Selection
  // ---------------------------------------------------------------------------
  // Chọn một phần tử thuộc nhóm thì chọn cả nhóm; selectedElementId vẫn là phần tử được bấm
  // để bảng thuộc tính chỉnh đúng phần tử đó
  selectElement: (id) => {
    set({
      selectedElementId: id,
      selectedElementIds: id ? expandGroups(get().elements, [id]) : [],
    });
  },

  selectElements: (ids) => {
    const expanded = expandGroups(get().elements, ids);
    set({
      selectedElementIds: expanded,
      selectedElementId: expanded[0] ?? null,
    });
  },

  toggleSelection: (id) => {
    const state = get();
    const current = getSelectedIds(state);
    const members = expandGroups(state.elements, [id]);
    const next = current.includes(id)
      ? current.filter((x) => !members.includes(x))
      : [...current, ...members.filter((x) => !current.includes(x))];
    set({
      selectedElementIds: next,
      selectedElementId: next.includes(id) ? id : (next[0] ?? null),
    });
  },

  addToSelection: (id) => {
    const { selectedElementIds } = get();
    if (!selectedElementIds.includes(id)) {
      const newSelection = [...selectedElementIds, id];
      set({
        selectedElementIds: newSelection,
        selectedElementId:
          newSelection.length === 1 ? newSelection[0] : newSelection[0],
      });
    }
  },

  // ---------------------------------------------------------------------------
  // Element Transform
  // ---------------------------------------------------------------------------
  moveElement: (id, position) => {
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, position } : el,
      ),
    }));
  },

  resizeElement: (id, size) => {
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id ? fitText({ ...el, size }, state.canvasSettings.width, el) : el,
      ),
    }));
  },

  rotateElement: (id, rotation) => {
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, rotation } : el,
      ),
    }));
  },

  patchElements: (patches, options) => {
    if (patches.length === 0) return;
    const byId = new Map(patches.map((p) => [p.id, p.changes]));
    set((state) => ({
      elements: state.elements.map((el) => {
        const changes = byId.get(el.id);
        return changes
          ? fitText({ ...el, ...changes } as EditorElement, state.canvasSettings.width, el)
          : el;
      }),
    }));
    if (options?.history) get().saveHistory();
  },

  refitTextElements: () => {
    const { elements, canvasSettings, history, historyIndex } = get();
    let changed = false;
    const next = elements.map((el) => {
      const fitted = fitText(el, canvasSettings.width, undefined, "center");
      if (fitted !== el) changed = true;
      return fitted;
    });
    if (!changed) return;
    // Ghi đè bước lịch sử hiện tại: đây là đo lại cho đúng, không phải một thao tác để hoàn tác
    const nextHistory = history.slice();
    if (historyIndex >= 0 && nextHistory[historyIndex]) {
      nextHistory[historyIndex] = {
        ...nextHistory[historyIndex],
        elements: JSON.parse(JSON.stringify(next)),
      };
    }
    set({ elements: next, history: nextHistory });
  },

  // ---------------------------------------------------------------------------
  // Selection Operations (keyboard shortcuts)
  // ---------------------------------------------------------------------------
  copySelection: () => {
    const ids = getSelectedIds(get());
    if (ids.length === 0) return;
    set((state) => ({
      clipboard: JSON.parse(
        JSON.stringify(state.elements.filter((el) => ids.includes(el.id))),
      ),
    }));
  },

  cutSelection: () => {
    get().copySelection();
    get().deleteSelection();
  },

  paste: () => {
    const { clipboard, elements } = get();
    if (clipboard.length === 0) return;
    const maxZIndex = Math.max(0, ...elements.map((e) => e.zIndex));
    const pasted = cloneElements(clipboard, maxZIndex, 20);
    set((state) => ({
      elements: [...state.elements, ...pasted],
      selectedElementId: pasted[0].id,
      selectedElementIds: pasted.map((el) => el.id),
      // Dán lần nữa thì lệch thêm, không chồng lên bản vừa dán
      clipboard: pasted,
    }));
    get().saveHistory();
  },

  duplicateSelection: () => {
    const ids = getSelectedIds(get());
    if (ids.length === 0) return;
    const { elements } = get();
    const maxZIndex = Math.max(0, ...elements.map((e) => e.zIndex));
    const copies = cloneElements(
      elements.filter((el) => ids.includes(el.id)),
      maxZIndex,
      20,
    );
    set((state) => ({
      elements: [...state.elements, ...copies],
      selectedElementId: copies[0].id,
      selectedElementIds: copies.map((el) => el.id),
    }));
    get().saveHistory();
  },

  deleteSelection: () => {
    const ids = getSelectedIds(get());
    if (ids.length === 0) return;
    set((state) => ({
      elements: state.elements.filter((el) => !ids.includes(el.id)),
      selectedElementId: null,
      selectedElementIds: [],
    }));
    get().saveHistory();
  },

  selectAll: () => {
    const ids = get().elements.map((el) => el.id);
    set({ selectedElementIds: ids, selectedElementId: ids[0] ?? null });
  },

  nudgeSelection: (dx, dy) => {
    const ids = getSelectedIds(get());
    if (ids.length === 0) return;
    set((state) => ({
      elements: state.elements.map((el) =>
        ids.includes(el.id) && !el.locked
          ? {
              ...el,
              position: { x: el.position.x + dx, y: el.position.y + dy },
            }
          : el,
      ),
    }));
  },

  reorderLayers: (ids) => {
    // ids[0] là lớp trên cùng → zIndex lớn nhất
    const zIndexById = new Map(ids.map((id, i) => [id, ids.length - i]));
    set((state) => ({
      elements: state.elements.map((el) =>
        zIndexById.has(el.id) ? { ...el, zIndex: zIndexById.get(el.id)! } : el,
      ),
    }));
    get().saveHistory();
  },

  groupSelection: () => {
    const ids = getSelectedIds(get());
    if (ids.length < 2) return;
    const groupId = uuidv4();
    // Xếp các lớp của nhóm liền nhau, ngay tại vị trí lớp cao nhất của nhóm
    const layers = [...get().elements].sort((a, b) => b.zIndex - a.zIndex);
    const members = layers.filter((el) => ids.includes(el.id));
    const others = layers.filter((el) => !ids.includes(el.id));
    const insertAt = layers.findIndex((el) => ids.includes(el.id));
    const ordered = [
      ...others.slice(0, insertAt),
      ...members,
      ...others.slice(insertAt),
    ];
    const zIndexById = new Map(
      ordered.map((el, i) => [el.id, ordered.length - i]),
    );
    set((state) => ({
      elements: state.elements.map((el) => ({
        ...el,
        zIndex: zIndexById.get(el.id) ?? el.zIndex,
        groupId: ids.includes(el.id) ? groupId : el.groupId,
      })),
    }));
    get().saveHistory();
  },

  alignSelection: (mode) => {
    const units = alignUnits(get().elements, getSelectedIds(get()));
    if (units.length < 2) return;
    const left = Math.min(...units.map((u) => u.box.left));
    const right = Math.max(...units.map((u) => u.box.right));
    const top = Math.min(...units.map((u) => u.box.top));
    const bottom = Math.max(...units.map((u) => u.box.bottom));
    const shifts = units.map((unit) => {
      const { box } = unit;
      const w = box.right - box.left;
      const h = box.bottom - box.top;
      const dx =
        mode === "left"
          ? left - box.left
          : mode === "right"
            ? right - box.right
            : mode === "centerX"
              ? (left + right) / 2 - (box.left + w / 2)
              : 0;
      const dy =
        mode === "top"
          ? top - box.top
          : mode === "bottom"
            ? bottom - box.bottom
            : mode === "centerY"
              ? (top + bottom) / 2 - (box.top + h / 2)
              : 0;
      return { unit, dx, dy };
    });
    set((state) => ({ elements: shiftUnits(state.elements, shifts) }));
    get().saveHistory();
  },

  distributeSelection: (axis) => {
    const units = alignUnits(get().elements, getSelectedIds(get()));
    if (units.length < 3) return;
    const startKey = axis === "x" ? "left" : "top";
    const endKey = axis === "x" ? "right" : "bottom";
    const sorted = [...units].sort(
      (a, b) => a.box[startKey] - b.box[startKey],
    );
    // Khoảng trống bằng nhau giữa các khối, hai khối ngoài cùng giữ nguyên
    const span = sorted[sorted.length - 1].box[endKey] - sorted[0].box[startKey];
    const sizes = sorted.reduce(
      (sum, u) => sum + (u.box[endKey] - u.box[startKey]),
      0,
    );
    const gap = (span - sizes) / (sorted.length - 1);
    let cursor = sorted[0].box[startKey];
    const shifts = sorted.map((unit) => {
      const delta = cursor - unit.box[startKey];
      cursor += unit.box[endKey] - unit.box[startKey] + gap;
      return axis === "x"
        ? { unit, dx: delta, dy: 0 }
        : { unit, dx: 0, dy: delta };
    });
    set((state) => ({ elements: shiftUnits(state.elements, shifts) }));
    get().saveHistory();
  },

  ungroupSelection: () => {
    const ids = getSelectedIds(get());
    if (!get().elements.some((el) => ids.includes(el.id) && el.groupId)) return;
    set((state) => ({
      elements: state.elements.map((el) =>
        ids.includes(el.id) ? { ...el, groupId: undefined } : el,
      ),
    }));
    get().saveHistory();
  },

  // ---------------------------------------------------------------------------
  // Layer Management
  // ---------------------------------------------------------------------------
  bringToFront: (id) => {
    const maxZIndex = Math.max(...get().elements.map((e) => e.zIndex));
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, zIndex: maxZIndex + 1 } : el,
      ),
    }));
    get().saveHistory();
  },

  sendToBack: (id) => {
    const minZIndex = Math.min(...get().elements.map((e) => e.zIndex));
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, zIndex: minZIndex - 1 } : el,
      ),
    }));
    get().saveHistory();
  },

  bringForward: (id) => {
    const elements = get().elements;
    const element = elements.find((el) => el.id === id);
    if (element) {
      const higherElements = elements.filter(
        (el) => el.zIndex > element.zIndex,
      );
      if (higherElements.length > 0) {
        const nextElement = higherElements.reduce((prev, curr) =>
          curr.zIndex < prev.zIndex ? curr : prev,
        );
        set((state) => ({
          elements: state.elements.map((el) => {
            if (el.id === id) return { ...el, zIndex: nextElement.zIndex };
            if (el.id === nextElement.id)
              return { ...el, zIndex: element.zIndex };
            return el;
          }),
        }));
        get().saveHistory();
      }
    }
  },

  sendBackward: (id) => {
    const elements = get().elements;
    const element = elements.find((el) => el.id === id);
    if (element) {
      const lowerElements = elements.filter((el) => el.zIndex < element.zIndex);
      if (lowerElements.length > 0) {
        const prevElement = lowerElements.reduce((prev, curr) =>
          curr.zIndex > prev.zIndex ? curr : prev,
        );
        set((state) => ({
          elements: state.elements.map((el) => {
            if (el.id === id) return { ...el, zIndex: prevElement.zIndex };
            if (el.id === prevElement.id)
              return { ...el, zIndex: element.zIndex };
            return el;
          }),
        }));
        get().saveHistory();
      }
    }
  },

  // ---------------------------------------------------------------------------
  // History (Undo/Redo)
  // ---------------------------------------------------------------------------
  saveHistory: () => {
    const { elements, canvasSettings, history, historyIndex } = get();
    const snapshot = {
      elements: JSON.parse(JSON.stringify(elements)),
      canvasSettings: { ...canvasSettings },
    };
    const newHistory = history.slice(0, historyIndex + 1);
    // Cùng lượt sự kiện với lần lưu trước (và chưa hoàn tác): ghi đè bước cuối thay vì thêm bước mới
    const merge = historyBatchTimer !== null && historyIndex >= 1 && historyIndex === history.length - 1;
    if (merge) newHistory[newHistory.length - 1] = snapshot;
    else newHistory.push(snapshot);

    // Keep only last 50 states
    if (newHistory.length > 50) {
      newHistory.shift();
    }

    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });

    if (historyBatchTimer) clearTimeout(historyBatchTimer);
    historyBatchTimer = setTimeout(() => {
      historyBatchTimer = null;
    }, 0);
  },

  undo: () => {
    const { historyIndex, history } = get();
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      set({
        elements: JSON.parse(JSON.stringify(prevState.elements)),
        canvasSettings: { ...prevState.canvasSettings },
        historyIndex: historyIndex - 1,
        selectedElementIds: [],
        selectedElementId: null,
      });
    }
  },

  redo: () => {
    const { historyIndex, history } = get();
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      set({
        elements: JSON.parse(JSON.stringify(nextState.elements)),
        canvasSettings: { ...nextState.canvasSettings },
        historyIndex: historyIndex + 1,
        selectedElementIds: [],
        selectedElementId: null,
      });
    }
  },

  // ---------------------------------------------------------------------------
  // Canvas Operations
  // ---------------------------------------------------------------------------
  clearCanvas: () => {
    set({
      elements: [],
      selectedElementId: null,
      canvasSettings: defaultCanvasSettings,
    });
    get().saveHistory();
  },

  loadTemplate: (elements, canvasSettings) => {
    set({
      elements: withNewIds(elements),
      canvasSettings,
      selectedElementId: null,
      selectedElementIds: [],
    });
    get().saveHistory();
  },
}));
