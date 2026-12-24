import { expect, signIn, test } from "../support/fixtures";
import { settle } from "../support/layout";

/**
 * So ảnh chụp với ảnh chuẩn trong visual.spec.ts-snapshots/. Đổi giao diện có chủ ý thì chạy
 * `npm run test:e2e:update` rồi xem lại ảnh trước khi commit.
 * Ảnh chuẩn chụp trên Windows; hệ điều hành khác vẽ chữ khác nên bỏ qua.
 */
test.skip(process.platform !== "win32", "Ảnh chuẩn chụp trên Windows");

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];
const PAGES = [
  { name: "home", path: "/" },
  { name: "templates", path: "/templates" },
  { name: "pricing", path: "/pricing" },
  { name: "login", path: "/login" },
  { name: "register", path: "/register" },
  { name: "editor", path: "/editor" },
  { name: "dashboard", path: "/dashboard", login: true },
  { name: "invitations", path: "/dashboard/invitations", login: true },
  { name: "plan", path: "/dashboard/plan", login: true },
];

for (const { name: size, ...viewport } of VIEWPORTS) {
  test.describe(size, () => {
    test.use({ viewport });
    for (const { name, path, login } of PAGES) {
      test(name, async ({ page, owner }) => {
        if (login) await signIn(page, owner.session);
        await page.goto(path);
        await settle(page);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await expect(page).toHaveScreenshot(`${name}-${size}.png`);
      });
    }

    test("card", async ({ page, owner }) => {
      const card = await owner.createCard();
      await page.goto(`/invitation/${card.slug}`);
      await page.locator("main canvas").first().waitFor();
      await settle(page);
      await expect(page).toHaveScreenshot(`card-${size}.png`);
    });
  });
}
