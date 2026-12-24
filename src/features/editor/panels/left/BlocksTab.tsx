"use client";

import React, { useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import type { EditorElement, WidgetElement } from "@/types/editor";
import { useEditorStore } from "@/features/editor/store/editorStore";
import {
  BLOCK_ACCENT,
  BLOCK_BODY_FONT,
  BLOCK_FONTS,
  BLOCK_GOLD,
  BLOCK_GROUPS,
  BLOCK_ON_ACCENT,
  BLOCK_PAPER,
  BLOCK_WIDTH,
  SECTION_BLOCKS,
  SectionBlock,
} from "@/data/sectionBlocks";
import { INK } from "@/data/templateBuilder";
import { CardTheme, cardTheme, mix, onColor, presetStyle, presetsApply } from "@/features/card/utils/widgetTheme";
import { fetchWeddingProfile, hasProfileData, WeddingProfile } from "@/features/wedding-profile/profile";
import { fillFromProfile } from "@/features/wedding-profile/tokens";
import { userAuth } from "@/lib/auth";
import { SectionTitle } from "./ui";

const GAP = 20;

/** Hồ sơ cưới đọc một lần khi mở tab, để khối chèn vào có sẵn tên, giờ, địa điểm thật. */
let profileCache: WeddingProfile | null = null;
const loadProfile = () =>
  userAuth
    .hydrateSession()
    .then(async () => {
      if (!userAuth.isLoggedIn()) return;
      const profile = await fetchWeddingProfile();
      profileCache = hasProfileData(profile) ? profile : null;
    })
    .catch(() => undefined);

const sameColor = (a: string | undefined, b: string) => a?.toLowerCase() === b.toLowerCase();

/** Màu thiệp dùng cho khối: chỉ màu đọc được từ thiệp, màu còn lại giữ như thiết kế của khối. */
interface BlockColors {
  text?: string;
  accent?: string;
  panel: string;
}

const blockColors = (theme: CardTheme, background: string): BlockColors => {
  // Thiệp nền trắng: tấm nền giấy trắng sẽ chìm mất, nên pha nhẹ từ màu nhấn
  const nearWhite = /^#?(f[a-f0-9]){3}$/i.test(background.trim());
  // Màu nhấn trùng màu của khối mẫu (thiệp chỉ gồm khối) thì giữ nguyên thiết kế của khối
  const ownAccent = sameColor(theme.accent, BLOCK_ACCENT) || sameColor(theme.accent, BLOCK_GOLD);
  return {
    text: theme.found?.text ? theme.text : undefined,
    accent: theme.found?.accent && !ownAccent ? theme.accent : undefined,
    panel: nearWhite ? mix(theme.found?.accent ? theme.accent : BLOCK_ACCENT, 0.92) : theme.paper,
  };
};

const themed = (color: string, c: BlockColors) =>
  sameColor(color, INK) && c.text
    ? c.text
    : (sameColor(color, BLOCK_ACCENT) || sameColor(color, BLOCK_GOLD)) && c.accent
      ? c.accent
      : sameColor(color, BLOCK_ON_ACCENT) && c.accent
        ? onColor(c.accent)
        : sameColor(color, BLOCK_PAPER)
          ? c.panel
          : color;

/**
 * Đổi khối mẫu sang phong cách thiệp đang làm: màu chữ, màu nhấn, nền giấy và font nội dung theo thiệp,
 * tiện ích dùng kiểu mà thiệp đang dùng (trừ khối đặt tiện ích trên ảnh).
 */
const adaptToCard = (
  el: EditorElement,
  theme: CardTheme,
  preset: WidgetElement["stylePreset"],
  keepStyle: boolean,
  colors: BlockColors,
): EditorElement => {
  if (el.type === "text") {
    return {
      ...el,
      color: themed(el.color, colors),
      backgroundColor: themed(el.backgroundColor, colors),
      ...(el.fontFamily === BLOCK_BODY_FONT && !BLOCK_FONTS.has(theme.font) && { fontFamily: theme.font }),
    };
  }
  if (el.type === "shape") return { ...el, fill: themed(el.fill, colors), stroke: themed(el.stroke, colors) };
  if (el.type === "widget" && !keepStyle && presetsApply(el.widget)) {
    return { ...el, ...presetStyle(el.widget, preset ?? "card", theme, el) };
  }
  return el;
};

/** Chèn khối vào dưới cùng thiệp, kéo dài thiệp nếu cần, rồi cuộn tới khối vừa chèn. */
const insertBlock = (block: SectionBlock) => {
  const { elements, canvasSettings, setCanvasSettings, saveHistory } = useEditorStore.getState();
  const bottom = elements.reduce((max, el) => Math.max(max, el.position.y + el.size.height), 0);
  const top = elements.length ? bottom + GAP : 0;
  const dx = (canvasSettings.width - BLOCK_WIDTH) / 2;
  // Phần tử phủ hết bề ngang khối (ảnh tràn viền, lớp phủ, cuộn phim) thì phủ hết bề ngang thiệp
  const place = (el: EditorElement) =>
    el.position.x === 0 && el.size.width === BLOCK_WIDTH
      ? { position: { x: 0, y: el.position.y + top }, size: { ...el.size, width: canvasSettings.width } }
      : { position: { x: el.position.x + dx, y: el.position.y + top } };
  const maxZ = elements.reduce((max, el) => Math.max(max, el.zIndex), 0);

  // Thiệp trống thì giữ nguyên màu của khối; thiệp đã có nội dung thì khối theo thiệp
  const hasContent = elements.some((el) => el.type === "text");
  const theme = hasContent ? cardTheme(elements, canvasSettings) : null;
  const colors = theme ? blockColors(theme, canvasSettings.backgroundColor ?? "") : null;
  const widgets = elements.filter((el): el is WidgetElement => el.type === "widget");
  const preset = widgets.find((el) => el.stylePreset)?.stylePreset;
  // Lịch, đếm ngược, lời nhắc dùng chung ngày cưới với tiện ích đã có
  const eventDate = widgets[0]?.eventDate;

  let added: EditorElement[] = block.build().map((el, i) => {
    const placed = {
      ...el,
      id: uuidv4(),
      zIndex: maxZ + i + 1,
      ...place(el),
      ...(el.type === "widget" && eventDate && { eventDate }),
    } as EditorElement;
    return theme && colors ? adaptToCard(placed, theme, preset, !!block.keepStyle, colors) : placed;
  });

  if (profileCache) {
    const { patches } = fillFromProfile(added, profileCache);
    const byId = new Map(patches.map((p) => [p.id, p.changes]));
    added = added.map((el) => (byId.has(el.id) ? ({ ...el, ...byId.get(el.id) } as EditorElement) : el));
  }

  useEditorStore.setState({
    elements: [...elements, ...added],
    selectedElementId: null,
    selectedElementIds: [],
  });
  const needed = top + block.height + GAP;
  if (needed > canvasSettings.height) setCanvasSettings({ height: needed });
  else saveHistory();

  requestAnimationFrame(() => {
    const scroller = document.querySelector(".canvas-wrapper")?.closest(".overflow-auto");
    scroller?.scrollTo({ top: Math.max(0, top - 40), behavior: "smooth" });
  });
};

export const BlocksTab: React.FC = () => {
  useEffect(() => {
    void loadProfile();
  }, []);

  return (
    <div className="px-4 pt-2 pb-8 flex flex-col gap-5">
      {BLOCK_GROUPS.map((group) => (
        <section key={group.key}>
          <SectionTitle title={group.label} />
          <div className="grid grid-cols-2 gap-2">
            {SECTION_BLOCKS.filter((block) => block.group === group.key).map((block) => (
              <button
                key={block.id}
                type="button"
                title={block.description}
                onClick={() => insertBlock(block)}
                className="aspect-square flex flex-col items-center justify-center text-center gap-1 p-3 rounded-xl border border-line bg-surface-muted hover:border-primary/40 hover:bg-primary-soft transition-colors"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={block.icon} alt="" width={56} height={56} className="w-14 h-14 object-contain mb-1" />
                <span className="text-[13px] font-semibold text-ink">{block.name}</span>
                <span className="text-[11px] leading-tight text-ink-3 line-clamp-2">{block.description}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
