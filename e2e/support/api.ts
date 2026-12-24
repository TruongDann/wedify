import { randomInt, randomUUID } from "node:crypto";
import { request, type APIRequestContext } from "@playwright/test";
import { ADMIN, API_URL } from "../env.mjs";

export const PASSWORD = "MatKhau-e2e-123";

/** IP giả cho mỗi test: API giới hạn lượt gọi theo IP, dùng chung một IP thì các test chặn lẫn nhau. */
export const fakeIp = () => `203.${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}`;
export const uniqueEmail = () => `e2e-${randomUUID().slice(0, 13)}@e2e.test`;

export interface Session {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; name?: string };
}
export interface Card {
  id: string;
  slug: string;
  title: string;
}

/** Gọi thẳng API để dựng dữ liệu; lỗi thì ném kèm nội dung trả về. */
export class Api {
  private constructor(
    private context: APIRequestContext,
    readonly session: Session,
  ) {}

  private static async open(path: "register" | "login", data: object) {
    const headers = { "X-Forwarded-For": fakeIp() };
    const anonymous = await request.newContext({ extraHTTPHeaders: headers });
    const response = await anonymous.post(`${API_URL}/auth/${path}`, { data });
    if (!response.ok()) throw new Error(`${path}: ${response.status()} ${await response.text()}`);
    const session = (await response.json()) as Session;
    await anonymous.dispose();
    return new Api(
      await request.newContext({ extraHTTPHeaders: { ...headers, Authorization: `Bearer ${session.accessToken}` } }),
      session,
    );
  }

  static register = (name = "Khách Test") => Api.open("register", { email: uniqueEmail(), password: PASSWORD, name });
  static admin = () => Api.open("login", ADMIN);

  raw(method: string, path: string, data?: object) {
    return this.context.fetch(`${API_URL}${path}`, { method, data });
  }

  async call<T>(method: string, path: string, data?: object): Promise<T> {
    const response = await this.raw(method, path, data);
    if (!response.ok()) throw new Error(`${method} ${path}: ${response.status()} ${await response.text()}`);
    return (await response.json()) as T;
  }

  async createCard({ title = "Minh An và Thu Hà", publish = true } = {}): Promise<Card> {
    const card = await this.call<Card>("POST", "/invitations", {
      title,
      eventDate: "2027-05-20T12:00:00.000Z",
      location: "Trung tâm tiệc cưới Test",
      profileJson: { groomName: "Minh An", brideName: "Thu Hà", weddingDate: "2027-05-20", weddingTime: "18:00", location: "Trung tâm tiệc cưới Test" },
      contentJson: { canvasSettings: { width: 600, height: 1400, backgroundColor: "#fff7f3" }, elements: CARD_ELEMENTS },
    });
    if (publish) await this.call("POST", `/invitations/${card.id}/publish`);
    return card;
  }

  dispose() {
    return this.context.dispose();
  }
}

const text = (id: string, content: string, y: number, fontSize: number) => ({
  id,
  type: "text",
  content,
  position: { x: 60, y },
  size: { width: 480, height: fontSize * 2 },
  rotation: 0,
  opacity: 1,
  zIndex: 1,
  locked: false,
  fontFamily: "Arial",
  fontSize,
  fontWeight: 400,
  textAlign: "center",
  color: "#3b2a2a",
});
const CARD_ELEMENTS = [
  text("title", "Minh An & Thu Hà", 160, 44),
  text("invite", "Trân trọng kính mời", 320, 24),
  text("place", "Trung tâm tiệc cưới Test", 900, 22),
];
