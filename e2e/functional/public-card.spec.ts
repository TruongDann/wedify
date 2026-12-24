import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const isPhone = (page: Page) => page.viewportSize()!.width < 1024;

/** Mở ô viết lời chúc: máy tính có sẵn cột phải, điện thoại phải mở bảng trượt. */
async function wishPanel(page: Page) {
  if (!isPhone(page)) return page.getByRole("complementary").last();
  await page.getByRole("button", { name: "Gửi lời chúc…" }).click();
  const panel = page.getByRole("dialog");
  // Mở xong bảng, trang tự chuyển con trỏ sang ô lời chúc; gõ sớm hơn thì chữ rơi nhầm ô
  await expect(panel.getByLabel("Lời chúc", { exact: true })).toBeFocused();
  return panel;
}
const openRsvp = (page: Page) =>
  page.getByRole("button", { name: isPhone(page) ? /xác nhận tham dự/i : /^(Tham dự|Đã xác nhận)$/ }).click();

test("khách mở thiệp thấy nội dung, tiêu đề và thẻ chia sẻ", async ({ page, owner, pageErrors }) => {
  const card = await owner.createCard();
  await page.goto(`/invitation/${card.slug}`);
  await expect(page.locator("main canvas").first()).toBeVisible();
  await expect(page).toHaveTitle(new RegExp(card.title));
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", card.title);
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  expect(pageErrors).toEqual([]);
});

test("gửi lời chúc, tải lại vẫn thấy; mã HTML hiện thành chữ", async ({ page, owner }) => {
  const { slug } = await owner.createCard();
  await page.goto(`/invitation/${slug}`);
  let panel = await wishPanel(page);
  await panel.getByLabel("Tên của bạn").fill("Bạn Linh");
  await panel.getByLabel("Lời chúc", { exact: true }).fill('Trăm năm hạnh phúc <img src=x onerror="window.hacked=1">');
  await panel.getByRole("button", { name: "Gửi lời chúc" }).click();
  await expect(page.getByText("Đã gửi lời chúc, cảm ơn bạn!")).toBeVisible();
  await page.reload();
  panel = await wishPanel(page);
  await expect(panel.getByText("Trăm năm hạnh phúc <img")).toBeVisible();
  expect(await page.evaluate(() => "hacked" in window)).toBe(false);
});

test("không gửi lời chúc khi thiếu tên hoặc nội dung", async ({ page, owner }) => {
  const { slug } = await owner.createCard();
  await page.goto(`/invitation/${slug}`);
  const panel = await wishPanel(page);
  await panel.getByRole("button", { name: "Gửi lời chúc" }).click();
  await expect(page.getByText("Hãy nhập tên của bạn")).toBeVisible();
  await panel.getByLabel("Tên của bạn").fill("Linh");
  await panel.getByRole("button", { name: "Gửi lời chúc" }).click();
  await expect(page.getByText("Hãy nhập lời chúc")).toBeVisible();
});

test("xác nhận tham dự rồi sửa lại không tạo khách trùng", async ({ page, owner }) => {
  const card = await owner.createCard();
  await page.goto(`/invitation/${card.slug}`);
  await openRsvp(page);
  const dialog = page.getByRole("dialog", { name: "Xác nhận tham dự" });
  await dialog.getByLabel("Tên của bạn").fill("Chú Bảy");
  await dialog.getByRole("spinbutton").fill("2");
  await dialog.getByRole("button", { name: "Gửi xác nhận" }).click();
  await expect(page.getByText(/Cảm ơn Chú Bảy/)).toBeVisible();

  await page.reload();
  await openRsvp(page);
  await expect(dialog.getByText("Sẽ tham dự · 2 người đi cùng")).toBeVisible();
  await dialog.getByRole("button", { name: "Rất tiếc, không đi được" }).click();
  await dialog.getByRole("button", { name: "Cập nhật xác nhận" }).click();
  await expect(dialog).toBeHidden();

  const guests = await owner.call<{ name: string; rsvp: { status: string } }[]>("GET", `/invitations/${card.id}/guests`);
  expect(guests.map(({ name, rsvp }) => [name, rsvp.status])).toEqual([["Chú Bảy", "NOT_ATTENDING"]]);
});

test("link riêng chào đúng tên khách và ghi nhận đã xem", async ({ page, owner }) => {
  const card = await owner.createCard();
  const guest = await owner.call<{ personalizedToken: string }>("POST", `/invitations/${card.id}/guests`, { name: "Minh Châu", honorific: "Chị" });
  await page.goto(`/invitation/${card.slug}?g=${guest.personalizedToken}`);
  await openRsvp(page);
  await expect(page.getByRole("dialog").getByText("Chị Minh Châu")).toBeVisible();
  const [seen] = await owner.call<{ viewedAt: string | null }[]>("GET", `/invitations/${card.id}/guests`);
  expect(seen.viewedAt).toBeTruthy();
});

test("thích thiệp được nhớ sau khi tải lại", async ({ page, owner }) => {
  const { slug } = await owner.createCard();
  await page.goto(`/invitation/${slug}`);
  const [like, liked] = isPhone(page) ? ["Thích thiệp", "Bỏ thích"] : ["Thích", "Đã thích"];
  const saved = page.waitForResponse((response) => response.url().endsWith("/likes") && response.request().method() === "POST");
  await page.getByRole("button", { name: like, exact: true }).click();
  await saved;
  await page.reload();
  await expect(page.getByRole("button", { name: liked, exact: true })).toBeVisible();
});

test("thiệp chưa công bố trả trang 404", async ({ page, owner }) => {
  const { slug } = await owner.createCard({ publish: false });
  const response = await page.goto(`/invitation/${slug}`);
  expect(response?.status()).toBe(404);
  await expect(page.getByText("Không tìm thấy trang này")).toBeVisible();
});
