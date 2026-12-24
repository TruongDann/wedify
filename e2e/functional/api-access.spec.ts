import { Api } from "../support/api";
import { expect, test } from "../support/fixtures";

test("người khác không đọc, sửa, xoá được thiệp và khách mời", async ({ owner }) => {
  const [card, stranger] = await Promise.all([owner.createCard(), Api.register()]);
  const statuses = await Promise.all(
    (
      [
        ["GET", `/invitations/${card.id}`],
        ["PATCH", `/invitations/${card.id}`, { title: "Bị sửa" }],
        ["POST", `/invitations/${card.id}/unpublish`],
        ["GET", `/invitations/${card.id}/guests`],
        ["POST", `/invitations/${card.id}/guests`, { name: "Lạ" }],
        ["GET", `/invitations/${card.id}/wishes`],
        ["GET", `/invitations/${card.id}/rsvp-stats`],
        ["GET", `/invitations/${card.id}/activity`],
        ["DELETE", `/invitations/${card.id}`],
      ] as [string, string, object?][]
    ).map(async ([method, path, data]) => `${method} ${path.replace(card.id, ":id")} ${(await stranger.raw(method, path, data)).status()}`),
  );
  await stranger.dispose();
  expect(statuses.filter((line) => !line.endsWith(" 403"))).toEqual([]);
  expect((await owner.call<{ title: string }>("GET", `/invitations/${card.id}`)).title).toBe(card.title);
});

test("tài khoản thường bị chặn ở API quản trị", async ({ owner }) => {
  for (const path of ["/admin/users", "/admin/orders", "/admin/withdrawals", "/admin/invitations"]) {
    expect((await owner.raw("GET", path)).status(), path).toBeGreaterThanOrEqual(403);
  }
});

test("bản nháp và thiệp đã tắt không lộ qua link công khai", async ({ owner }) => {
  const card = await owner.createCard({ publish: false });
  const open = async () => (await owner.raw("GET", `/invitations/by-slug/${card.slug}`)).status();
  expect(await open()).toBe(404);
  await owner.call("POST", `/invitations/${card.id}/publish`);
  expect(await open()).toBe(200);
  await owner.call("POST", `/invitations/${card.id}/unpublish`);
  expect(await open()).toBe(404);
});

test("gói Free: chặn thiệp thứ 2 và khách mời thứ 11", async ({ owner }) => {
  const card = await owner.createCard();
  const second = await owner.raw("POST", "/invitations", { title: "Thiệp 2", contentJson: {} });
  expect(second.status()).toBe(400);
  const add = (index: number) => owner.raw("POST", `/invitations/${card.id}/guests`, { name: `Khách ${index}` });
  for (let index = 1; index <= 10; index += 1) expect((await add(index)).status()).toBe(201);
  expect((await add(11)).ok()).toBe(false);
});

test("dữ liệu khách gửi sai bị từ chối", async ({ owner }) => {
  const { slug } = await owner.createCard();
  const send = async (path: string, data: object) => (await owner.raw("POST", `/invitations/by-slug/${slug}/${path}`, data)).status();
  expect(await send("wishes", { guestName: "An", message: "" })).toBe(400);
  expect(await send("wishes", { guestName: "   ", message: "   " }), "chỉ có khoảng trắng").toBe(400);
  expect(await send("wishes", { guestName: "An", message: "x".repeat(1001) })).toBe(400);
  expect(await send("rsvp", { name: "An", status: "MAYBE" })).toBe(400);
  expect(await send("rsvp", { name: "An", status: "ATTENDING", numberOfCompanions: -1 })).toBe(400);
});

test("lời chúc: chặn nội dung rỗng ở cả link mời riêng, cắt khoảng trắng thừa", async ({ owner }) => {
  const { id, slug } = await owner.createCard();
  const guest = await owner.call<{ personalizedToken: string }>("POST", `/invitations/${id}/guests`, { name: "Cô Lan" });
  const viaGuest = (message: string) => owner.raw("POST", `/guest-links/${guest.personalizedToken}/wishes`, { message });
  const viaCard = (guestName: string, message: string) =>
    owner.raw("POST", `/invitations/by-slug/${slug}/wishes`, { guestName, message });

  for (const blank of ["", "   ", "\n\t "]) expect((await viaGuest(blank)).status(), JSON.stringify(blank)).toBe(400);
  expect((await viaCard("An", " \n ")).status(), "nội dung rỗng").toBe(400);
  expect((await viaCard("  ", "Chúc mừng")).status(), "tên rỗng").toBe(400);

  expect((await viaGuest("  Trăm năm hạnh phúc \n")).status()).toBe(201);
  expect((await viaCard(" An ", " Chúc mừng ")).status()).toBe(201);
  const wishes = await owner.call<{ guestName: string; message: string }[]>("GET", `/invitations/${id}/wishes`);
  expect(wishes.map(({ guestName, message }) => `${guestName}: ${message}`).sort()).toEqual([
    "An: Chúc mừng",
    "Cô Lan: Trăm năm hạnh phúc",
  ]);
});

test("xác nhận tham dự: chặn tên rỗng và không tạo khách không tên", async ({ owner }) => {
  const { id, slug } = await owner.createCard();
  const send = (name: string) => owner.raw("POST", `/invitations/by-slug/${slug}/rsvp`, { name, status: "ATTENDING" });

  const statuses: number[] = [];
  for (const blank of ["", "   ", "\n\t "]) statuses.push((await send(blank)).status());
  expect(statuses).toEqual([400, 400, 400]);

  expect((await send("  Chú Bảy \n")).status()).toBe(201);
  const guests = await owner.call<{ name: string }[]>("GET", `/invitations/${id}/guests`);
  expect(guests.map(({ name }) => name)).toEqual(["Chú Bảy"]);
});
