import { expect, signIn, test } from "../support/fixtures";

test.beforeEach(({ page, owner }) => signIn(page, owner.session));

test("tài khoản mới thấy trạng thái trống và nút tạo thiệp", async ({ page }) => {
  await page.goto("/dashboard/invitations");
  await expect(page.getByText("Bạn chưa có thiệp nào")).toBeVisible();
  await page.getByRole("link", { name: "Khám phá mẫu thiệp" }).click();
  await expect(page).toHaveURL(/\/dashboard\/templates/);
});

test("tìm, lọc, xuất bản và xoá thiệp", async ({ page, owner }) => {
  const card = await owner.createCard({ title: "Thiệp của Đức và Ngọc", publish: false });
  await page.goto("/dashboard/invitations");
  const item = page.getByRole("article").filter({ hasText: card.title });
  await expect(item).toBeVisible();

  const search = page.getByPlaceholder("Tìm theo tên thiệp");
  await search.fill("không có");
  await expect(page.getByText("Không có thiệp phù hợp")).toBeVisible();
  await search.fill("đức");
  await expect(item).toBeVisible();

  await item.getByRole("button", { name: "Thao tác với thiệp" }).click();
  await page.getByRole("menuitem", { name: "Xuất bản" }).click();
  await expect(page.getByText("Đã xuất bản thiệp")).toBeVisible();
  await page.getByRole("button", { name: /^Đang mở 1/ }).click();
  await expect(item).toBeVisible();

  await item.getByRole("button", { name: "Thao tác với thiệp" }).click();
  await page.getByRole("menuitem", { name: "Xoá thiệp" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Xoá thiệp" }).click();
  await expect(page.getByText("Đã xoá thiệp")).toBeVisible();
  expect(await owner.call("GET", "/invitations/mine")).toEqual([]);
});

test("thêm, sửa, xoá khách mời", async ({ page, owner }) => {
  const card = await owner.createCard();
  await page.goto(`/dashboard/invitations/${card.id}?tab=guests`);
  await page.getByRole("button", { name: "Thêm khách" }).first().click();
  const form = page.getByRole("dialog");
  await form.getByRole("button", { name: "Thêm khách", exact: true }).click();
  await expect(form.getByText("Nhập tên khách")).toBeVisible();
  await form.getByLabel("Tên khách").fill("Quốc Huy");
  await form.getByLabel("Số điện thoại").fill("0901234567");
  await form.getByRole("button", { name: "Thêm khách", exact: true }).click();
  const row = page.getByRole("listitem").filter({ hasText: "Quốc Huy" });
  await expect(row).toContainText("0901234567");

  await row.getByRole("button", { name: "Thao tác khác" }).click();
  await page.getByRole("menuitem", { name: "Sửa thông tin" }).click();
  await form.getByLabel("Tên khách").fill("Quốc Huy sửa");
  await form.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Quốc Huy sửa" })).toBeVisible();

  await page.getByRole("button", { name: "Thao tác khác" }).click();
  await page.getByRole("menuitem", { name: "Xoá khách" }).click();
  await page.locator(".ant-modal-confirm-btns .ant-btn-dangerous, .ant-modal-confirm-btns .ant-btn-primary").first().click();
  await expect(page.getByText("Chưa có khách mời nào")).toBeVisible();
});

test("ẩn lời chúc thì khách không còn thấy", async ({ page, owner }) => {
  const card = await owner.createCard();
  const wishes = `/invitations/by-slug/${card.slug}/wishes`;
  await owner.call("POST", wishes, { guestName: "Bạn Linh", message: "Chúc mừng hai bạn" });
  await page.goto("/dashboard/wishes");
  await expect(page.getByText("Chúc mừng hai bạn")).toBeVisible();
  await page.getByRole("switch", { name: "Ẩn lời chúc" }).click();
  await expect(page.getByRole("switch", { name: "Hiện lời chúc" })).toBeVisible();
  expect(await owner.call("GET", wishes)).toEqual([]);
});

test("trang tham dự đếm đúng số người dự kiến", async ({ page, owner }) => {
  const card = await owner.createCard();
  await owner.call("POST", `/invitations/by-slug/${card.slug}/rsvp`, { name: "Cô Tư", status: "ATTENDING", numberOfCompanions: 1 });
  await page.goto("/dashboard/rsvp");
  await expect(page.getByText("Người dự kiến").locator("..")).toContainText("2");
});

test("API lỗi thì báo cho người dùng, không trắng trang", async ({ page }) => {
  await page.route("**/api/v1/invitations/mine", (route) => route.fulfill({ status: 500, json: { message: "Lỗi thử" } }));
  await page.goto("/dashboard/invitations");
  await expect(page.getByRole("button", { name: /Thử lại|Tải lại/ })).toBeVisible();
});
