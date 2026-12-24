import { ADMIN, API_URL, WEB_URL } from "../env.mjs";
import { PASSWORD, uniqueEmail } from "../support/api";
import { expect, signIn, test } from "../support/fixtures";

test.describe("đăng ký", () => {
  test("tạo tài khoản mới rồi vào dashboard", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel("Họ và tên").fill("Trần Thu Hà");
    await page.getByLabel("Email").fill(uniqueEmail());
    await page.getByLabel("Mật khẩu").fill(PASSWORD);
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText("Trần Thu Hà").first()).toBeVisible();
  });

  test("báo lỗi khi bỏ trống và sai định dạng email", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel("Email").fill("khong-phai-email");
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();
    await expect(page.getByText("Vui lòng nhập họ tên")).toBeVisible();
    await expect(page.getByText("Email không hợp lệ")).toBeVisible();
    await expect(page.getByText("Vui lòng nhập mật khẩu")).toBeVisible();
  });

  for (const [label, password] of [["ngắn hơn 8", "1234567"], ["dài hơn 72", "a".repeat(73)]]) {
    test(`mật khẩu ${label} ký tự bị chặn ngay ở form`, async ({ page }) => {
      let sent = false;
      page.on("request", (request) => {
        if (request.url() === `${API_URL}/auth/register`) sent = true;
      });
      await page.goto("/register");
      await page.getByLabel("Họ và tên").fill("Trần Thu Hà");
      await page.getByLabel("Email").fill(uniqueEmail());
      await page.getByLabel("Mật khẩu").fill(password);
      await page.getByRole("button", { name: "Tạo tài khoản" }).click();
      await expect(page.locator(".ant-form-item-explain-error, .ant-alert-error")).toBeVisible();
      expect(sent, "form phải dùng cùng mức 8–72 ký tự với API").toBe(false);
    });
  }

  test("email đã dùng thì báo lỗi, không vào dashboard", async ({ page, owner }) => {
    await page.goto("/register");
    await page.getByLabel("Họ và tên").fill("Người khác");
    await page.getByLabel("Email").fill(owner.session.user.email);
    await page.getByLabel("Mật khẩu").fill(PASSWORD);
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();
    await expect(page.locator(".ant-alert-error")).toBeVisible();
    await expect(page).toHaveURL(/\/register$/);
  });
});

test.describe("đăng nhập", () => {
  const login = async (page: import("@playwright/test").Page, email: string, password: string) => {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Mật khẩu").fill(password);
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  };

  test("đúng thông tin thì vào dashboard, tải lại vẫn còn phiên", async ({ page, owner }) => {
    await page.goto("/login");
    await login(page, owner.session.user.email, PASSWORD);
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.reload();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("sai mật khẩu thì báo lỗi", async ({ page, owner }) => {
    await page.goto("/login");
    await login(page, owner.session.user.email, "sai-mat-khau");
    await expect(page.locator(".ant-alert-error")).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("quay lại đúng trang ở ?next=", async ({ page, owner }) => {
    await page.goto("/login?next=/dashboard/plan");
    await login(page, owner.session.user.email, PASSWORD);
    await expect(page).toHaveURL(/\/dashboard\/plan$/);
  });

  test("?next= giữ nguyên tham số và phần sau dấu #", async ({ page, owner }) => {
    await page.goto(`/login?next=${encodeURIComponent("/templates?q=a%20b#x")}`);
    await login(page, owner.session.user.email, PASSWORD);
    await expect(page).toHaveURL(`${WEB_URL}/templates?q=a%20b#x`);
  });
});

test.describe("?next= không đưa ra trang ngoài", () => {
  const targets = ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "/.//evil.example"];
  for (const path of ["/login", "/register"]) {
    for (const next of targets) {
      test(`${path}: ${JSON.stringify(next)}`, async ({ page, owner }) => {
        const outside: string[] = [];
        page.on("request", (request) => {
          if (request.isNavigationRequest() && !request.url().startsWith(WEB_URL)) outside.push(request.url());
        });
        await page.goto(`${path}?next=${encodeURIComponent(next)}`);
        const signUp = path === "/register";
        if (signUp) {
          await page.getByLabel("Họ và tên").fill("Trần Thu Hà");
        }
        await page.getByLabel("Email").fill(signUp ? uniqueEmail() : owner.session.user.email);
        await page.getByLabel("Mật khẩu").fill(PASSWORD);
        await page.getByRole("button", { name: signUp ? "Tạo tài khoản" : "Đăng nhập", exact: true }).click();
        await expect.poll(() => outside.length > 0 || new URL(page.url()).pathname !== path).toBe(true);
        expect(outside).toEqual([]);
        await expect(page).toHaveURL(`${WEB_URL}/dashboard`);
      });
    }
  }
});

test("chưa đăng nhập mở dashboard thì về trang đăng nhập", async ({ page }) => {
  await page.goto("/dashboard/invitations");
  await expect(page).toHaveURL(/\/login/);
});

test("đăng xuất xoá phiên", async ({ page, owner }) => {
  await signIn(page, owner.session);
  await page.goto("/editor");
  await page.getByRole("banner").getByRole("button").last().click();
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});

test.describe("khu quản trị", () => {
  test("quản trị viên vào được", async ({ page }) => {
    await page.goto("/login?next=/admin");
    await page.getByLabel("Email").fill(ADMIN.email);
    await page.getByLabel("Mật khẩu").fill(ADMIN.password);
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(page.getByRole("link", { name: "Người dùng" }).first()).toBeVisible();
  });

  test("khách thường không thấy menu quản trị", async ({ page, owner }) => {
    await signIn(page, owner.session);
    await page.goto("/admin/users");
    await expect(page.getByRole("link", { name: "Đối soát tiền vào" })).toHaveCount(0);
  });
});
