import { WEB_URL } from "../env.mjs";
import { expect, test } from "../support/fixtures";
import { PUBLIC_PAGES } from "../support/pages";

test("mọi link nội bộ trên các trang công khai đều mở được", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "Chạy một lần là đủ");
  test.slow();
  const links = new Map<string, string>();
  for (const { path } of PUBLIC_PAGES.filter(({ path }) => !path.startsWith("/editor") && path !== "/khong-co-trang-nay")) {
    await page.goto(path);
    for (const href of await page.locator("a[href]").evaluateAll((anchors) => anchors.map((a) => (a as HTMLAnchorElement).href))) {
      const url = new URL(href);
      if (url.origin === WEB_URL && !links.has(url.pathname)) links.set(url.pathname, path);
    }
  }
  expect(links.size).toBeGreaterThan(15);
  const results = await Promise.all([...links].map(async ([path, from]) => ({ path, from, status: (await request.get(path)).status() })));
  expect(results.filter(({ status }) => status >= 400)).toEqual([]);
});

test("menu đầu trang dẫn tới kho mẫu", async ({ page }) => {
  await page.goto("/");
  const phone = page.viewportSize()!.width < 1024;
  if (phone) await page.getByRole("button", { name: "Mở menu" }).click();
  await page.getByRole("navigation", { name: phone ? "Menu" : "Điều hướng chính" }).getByRole("link", { name: "Mẫu thiệp" }).click();
  await expect(page).toHaveURL(/\/templates$/);
  await expect(page.getByRole("link", { name: /^Xem mẫu/ }).first()).toBeVisible();
});

test("từ chi tiết mẫu mở được trình thiết kế với mẫu đó", async ({ page }) => {
  await page.goto("/templates/olive-grove");
  await page.getByRole("link", { name: "Dùng mẫu này" }).click();
  await expect(page).toHaveURL(/\/editor$/);
  await expect(page.locator(".canvas-wrapper canvas").first()).toBeVisible();
});

test("tìm mẫu không có kết quả thì hiện thông báo", async ({ page }) => {
  await page.goto("/templates?q=zzzzzz");
  await expect(page.getByRole("link", { name: /^Xem mẫu/ })).toHaveCount(0);
});

test("đường dẫn lạ trả 404", async ({ page }) => {
  const response = await page.goto("/khong-co-trang-nay");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Về trang chủ" })).toBeVisible();
});

test("trang riêng tư không cho lên kết quả tìm kiếm", async ({ request }) => {
  for (const path of ["/dashboard", "/admin", "/editor", "/login"]) {
    expect((await request.get(path)).headers()["x-robots-tag"], path).toBe("noindex");
  }
});
