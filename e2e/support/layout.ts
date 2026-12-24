import type { Page } from "@playwright/test";

/** Đợi trang yên: hết khung chờ và vòng xoay của antd, ảnh trong màn hình đã tải, không còn đổi chiều cao. */
export async function settle(page: Page) {
  await page.waitForLoadState("load");
  await page.waitForFunction(
    () => {
      const shown = (el: Element) => el.getClientRects().length > 0;
      if ([...document.querySelectorAll(".ant-skeleton-active, .ant-spin-spinning")].some(shown)) return false;
      const state = window as unknown as { __height?: number; __stable?: number };
      const height = document.documentElement.scrollHeight;
      state.__stable = state.__height === height ? (state.__stable ?? 0) + 1 : 0;
      state.__height = height;
      return state.__stable >= 3;
    },
    undefined,
    { polling: 100, timeout: 15_000 },
  );
}

/** Các lỗi bố cục nhìn thấy được ở cỡ màn hình hiện tại; mảng rỗng là đạt. */
export const layoutProblems = (page: Page) =>
  page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const problems: string[] = [];
    const describe = (el: Element) => {
      const label = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("src") || "").trim().replace(/\s+/g, " ").slice(0, 50);
      const classes = typeof el.className === "string" ? el.className.split(/\s+/).slice(0, 4).join(".") : "";
      return `<${el.tagName.toLowerCase()}${classes ? ` .${classes}` : ""}> "${label}"`;
    };
    const visible = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest("[inert], [aria-hidden=true]");
    /** Nằm trong khung cuộn ngang hoặc khung cắt phần thừa: tràn ra ngoài là chủ ý */
    const contained = (el: Element) => {
      for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
        const { overflowX } = getComputedStyle(node);
        if (overflowX !== "visible" && node.getBoundingClientRect().right <= width + 1) return true;
      }
      return false;
    };

    if (document.documentElement.scrollWidth > width + 1) {
      const wide = [...document.body.querySelectorAll("*")].filter((el) => visible(el) && el.getBoundingClientRect().right > width + 1 && !contained(el));
      problems.push(`Trang cuộn ngang ${document.documentElement.scrollWidth - width}px: ${wide.slice(-3).map(describe).join("; ")}`);
    }

    for (const el of document.querySelectorAll("a[href], button, input, select, textarea, h1, h2, h3")) {
      if (!visible(el)) continue;
      const box = el.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1) continue;
      if ((box.right > width + 1 || box.left < -1) && !contained(el)) problems.push(`Bị khuất ngoài mép màn hình: ${describe(el)} (${Math.round(box.left)}–${Math.round(box.right)}/${width})`);
      // Chữ trong nút bị cắt mà không có dấu "…"
      if (el.tagName === "BUTTON" && el.scrollWidth > el.clientWidth + 2) {
        const style = getComputedStyle(el);
        if (style.overflowX === "hidden" && style.textOverflow !== "ellipsis") problems.push(`Chữ trong nút bị cắt: ${describe(el)}`);
      }
    }

    for (const image of document.images) {
      if (visible(image) && image.complete && image.naturalWidth === 0 && image.currentSrc) problems.push(`Ảnh hỏng: ${image.currentSrc}`);
    }
    return problems;
  });
