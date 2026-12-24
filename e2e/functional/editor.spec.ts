import type { Page } from "@playwright/test";
import { expect, signIn, test } from "../support/fixtures";

const isPhone = (page: Page) => page.viewportSize()!.width < 768;
const openTab = async (page: Page, label: string) => {
  const button = page.getByRole("button", { name: label, exact: true }).first();
  if (isPhone(page) && (await button.getAttribute("aria-pressed")) === "true") return;
  await button.click();
};
/** Mỗi phần tử là một hàng trong tab Lớp, có nút khoá riêng. */
const layers = async (page: Page) => {
  await openTab(page, "Lớp");
  return page.getByRole("button", { name: "Khóa vị trí" });
};
const addTitle = async (page: Page) => {
  await openTab(page, "Văn bản");
  await page.getByRole("button", { name: "Thêm tiêu đề", exact: true }).click();
};
// Trình chỉnh sửa nặng: khi máy bận, 45s mặc định không đủ và test báo đỏ nhầm.
test.describe.configure({ timeout: 120_000 });

// Mẫu có hàng trăm phần tử nên lần lưu đầu có thể lâu khi máy đang tải nặng
const saved = (page: Page) => expect(page.getByLabel("Đã lưu nháp")).toBeVisible({ timeout: 60_000 });

test("thêm chữ, hoàn tác, làm lại và giữ bản nháp sau khi tải lại", async ({ page, pageErrors }) => {
  await page.goto("/editor");
  await saved(page);
  const before = await (await layers(page)).count();
  await addTitle(page);
  await expect(await layers(page)).toHaveCount(before + 1);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(await layers(page)).toHaveCount(before);
  await page.getByRole("button", { name: "Làm lại" }).click();
  await expect(await layers(page)).toHaveCount(before + 1);
  await page.waitForTimeout(700); // qua khoảng chờ tự lưu 600ms
  await saved(page);
  await page.reload();
  await saved(page);
  await expect(await layers(page)).toHaveCount(before + 1);
  expect(pageErrors).toEqual([]);
});

test("phím tắt nhân đôi và xoá", async ({ page }) => {
  test.skip(isPhone(page), "Điện thoại không có bàn phím");
  await page.goto("/editor");
  await saved(page);
  const before = await (await layers(page)).count();
  await addTitle(page);
  await page.keyboard.press("Control+d");
  await expect(await layers(page)).toHaveCount(before + 2);
  await page.keyboard.press("Delete");
  await expect(await layers(page)).toHaveCount(before + 1);
});

test("xem trước rồi quay lại chỉnh sửa", async ({ page }) => {
  await page.goto("/editor?template=olive-grove");
  await saved(page);
  await page.getByRole("button", { name: "Xem trước" }).click();
  const card = page.frameLocator('iframe[title="Xem trước thiệp"]');
  await card.getByText("Mở thiệp").first().click();
  await expect(card.getByText("Hoàng Nam").first()).toBeVisible();
  await page.getByRole("button", { name: "Chỉnh sửa" }).first().click();
  await expect(page.locator('iframe[title="Xem trước thiệp"]')).toHaveCount(0);
});

const openPublish = async (page: Page) => {
  const button = page.getByRole("button", { name: "Xuất bản", exact: true });
  await (isPhone(page) ? button.click() : button.hover());
  await page.getByRole("menuitem", { name: "Xuất bản lên Wedify…" }).click();
  return page.getByRole("dialog", { name: "Xuất bản thiệp" });
};

test("đổi màu đang trong suốt ở bảng Màu trên thiệp thì giữ nguyên độ trong", async ({ page }) => {
  test.skip(isPhone(page), "bảng màu giống nhau, chỉ cần thử trên máy tính");
  await page.goto("/editor?template=olive-grove");
  await saved(page);
  await page.getByRole("button", { name: "Màu trên thiệp" }).click();
  const swatches = page.getByRole("button", { name: /^Đổi màu #/ });
  await expect(swatches.first()).toBeVisible();
  const colorOf = (label: string | null) => label!.match(/#[0-9a-f]+/)![0];
  const labels = await swatches.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label")));
  const index = labels.findIndex((label) => colorOf(label).length === 9);
  const before = colorOf(labels[index]);

  await swatches.nth(index).click();
  const after = async () => colorOf(await swatches.nth(index).getAttribute("aria-label"));
  // Bảng màu mở dần nên cú bấm đầu có thể trượt: bấm lại tới khi màu đổi
  await expect(async () => {
    await page.locator(".ant-color-picker-palette").click({ position: { x: 150, y: 30 }, timeout: 2000 });
    await expect.poll(after, { timeout: 1000 }).not.toBe(before);
  }).toPass();
  expect((await after()).slice(7), "độ trong của màu mới").toBe(before.slice(7));
});

test("ảnh QR mừng cưới gọi thẳng bản SVG", async ({ page }) => {
  // VietQR chuyển hướng .png sang .svg mà bước chuyển hướng thiếu CORS, nên canvas không tải được bản .png
  const urls: string[] = [];
  page.on("request", (request) => {
    if (request.url().startsWith("https://img.vietqr.io/")) urls.push(request.url());
  });
  await page.goto("/editor?template=olive-grove");
  await expect.poll(() => urls.length).toBeGreaterThan(0);
  expect(urls.map((url) => new URL(url).pathname).filter((path) => !path.endsWith(".svg"))).toEqual([]);
});

test("chưa đăng nhập mà xuất bản thì được mời đăng nhập", async ({ page }) => {
  await page.goto("/editor");
  await saved(page);
  await addTitle(page);
  await (await openPublish(page)).getByRole("button", { name: "Xuất bản", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Feditor/);
});

test("từ mẫu tới thiệp công khai", async ({ page, owner, context }) => {
  await signIn(page, owner.session);
  await page.goto("/editor?template=olive-grove");
  await saved(page);
  const dialog = await openPublish(page);
  await dialog.getByLabel("Tên thiệp").fill("Hải và Yến");
  const popup = context.waitForEvent("page");
  await dialog.getByRole("button", { name: "Xuất bản", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/invitations$/);
  await expect(page.getByRole("heading", { name: "Hải và Yến" })).toBeVisible();
  const card = await popup;
  await expect(card).toHaveURL(/\/invitation\/hai-va-yen-/);
  await expect(card.locator("canvas").first()).toBeVisible();
});
