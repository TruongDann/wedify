import { Api, type Card } from "../support/api";
import { expect, signIn, test } from "../support/fixtures";
import { layoutProblems, settle } from "../support/layout";
import { ADMIN_PAGES, dashboardPages, PUBLIC_PAGES, type PageCase } from "../support/pages";
import type { Page } from "@playwright/test";

/** Các cỡ quanh điểm đổi bố cục của dự án: 640 (sm), 768 (md), 1024 (lg), 1280 (xl). */
const VIEWPORTS = [
  { name: "điện thoại nhỏ", width: 320, height: 640 },
  { name: "điện thoại", width: 390, height: 844 },
  { name: "tablet dọc", width: 768, height: 1024 },
  { name: "tablet ngang", width: 1024, height: 768 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "màn hình lớn", width: 1920, height: 1080 },
];

async function check(page: Page, { path }: PageCase, errors: string[]) {
  await page.goto(path);
  await settle(page);
  expect.soft(await layoutProblems(page), "bố cục").toEqual([]);
  expect.soft(errors.filter((error) => path !== "/khong-co-trang-nay" || !error.includes("404")), "lỗi trong trình duyệt").toEqual([]);
}

let owner: Api;
let admin: Api;
let card: Card;
test.beforeAll(async () => {
  [owner, admin] = await Promise.all([Api.register("Nguyễn Thị Phương Thảo Hoàng Gia Bảo"), Api.admin()]);
  card = await owner.createCard({ title: "Lễ thành hôn của Nguyễn Hoàng Minh Quân và Trần Lê Phương Thảo" });
  await Promise.all([
    owner.call("POST", `/invitations/${card.id}/guests`, { name: "Nguyễn Hoàng Phương Uyên Trâm Anh", honorific: "Chị", phone: "0901234567", group: "COLLEAGUE", note: "Đồng nghiệp cũ ở công ty, ngồi bàn số 12 cạnh sân khấu" }),
    owner.call("POST", `/invitations/by-slug/${card.slug}/wishes`, { guestName: "Gia đình cô chú Hoàng Anh Tuấn", message: "Chúc hai cháu trăm năm hạnh phúc, đầu bạc răng long, sớm sinh quý tử! ".repeat(4) }),
    owner.call("POST", `/invitations/by-slug/${card.slug}/rsvp`, { name: "Trần Văn Bình", status: "ATTENDING", numberOfCompanions: 3 }),
  ]);
});
test.afterAll(() => Promise.all([owner?.dispose(), admin?.dispose()]));

for (const { name, ...viewport } of VIEWPORTS) {
  test.describe(`${viewport.width}px ${name}`, () => {
    test.use({ viewport });

    for (const item of PUBLIC_PAGES) {
      test(`công khai: ${item.name}`, ({ page, pageErrors }) => check(page, item, pageErrors));
    }
    test("công khai: thiệp của khách", ({ page, pageErrors }) => check(page, { name: "", path: `/invitation/${card.slug}` }, pageErrors));

    // Danh sách dựng trước beforeAll nên id thiệp được thay vào lúc chạy
    dashboardPages({ id: ":id", slug: "", title: "" }).forEach((item) => {
      test(`dashboard: ${item.name}`, async ({ page, pageErrors }) => {
        await signIn(page, owner.session);
        await check(page, { ...item, path: item.path.replace(":id", card.id) }, pageErrors);
      });
    });

    for (const item of ADMIN_PAGES) {
      test(`quản trị: ${item.name}`, async ({ page, pageErrors }) => {
        await signIn(page, admin.session);
        await check(page, item, pageErrors);
      });
    }
  });
}
