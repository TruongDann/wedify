import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, signIn, test } from "../support/fixtures";
import { settle } from "../support/layout";
import { dashboardPages, PUBLIC_PAGES } from "../support/pages";

/** WCAG 2.2 AA, chỉ lấy lỗi nghiêm trọng (chặn hoặc cản trở người dùng). */
async function violations(page: Page) {
  const { violations: found } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("canvas")
    .analyze();
  return found
    .filter(({ impact }) => impact === "critical" || impact === "serious")
    .map(({ id, help, nodes }) => `${id} (${nodes.length} chỗ) ${help}: ${nodes.slice(0, 3).map(({ target }) => target.join(" ")).join(" | ")}`);
}

test.use({ viewport: { width: 390, height: 844 } });

for (const { name, path } of PUBLIC_PAGES) {
  test(`công khai: ${name}`, async ({ page }) => {
    await page.goto(path);
    await settle(page);
    expect(await violations(page)).toEqual([]);
  });
}

dashboardPages({ id: ":id", slug: "", title: "" }).forEach(({ name, path }) => {
  test(`dashboard: ${name}`, async ({ page, owner }) => {
    const card = await owner.createCard();
    await signIn(page, owner.session);
    await page.goto(path.replace(":id", card.id));
    await settle(page);
    expect(await violations(page)).toEqual([]);
  });
});
