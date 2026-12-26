import { TAU, glowSprite, rand, random, sequence, type Scene } from "./sceneKit";

// Cảnh 3D nhiều lớp: ảnh nền xa + các mảnh ảnh trong suốt (cột, hoa, đồi cỏ, mây, bóng bay) xếp theo chiều sâu,
// mỗi lớp trôi, đung đưa riêng, xen giữa là tia nắng, cánh hoa xoay vòng, bướm, bong bóng vẽ bằng code.
// Mảnh hai bên neo vào mép khung (bên phải soi gương) nên hợp mọi tỉ lệ, giữa khung để trống cho tên.

type Ctx = CanvasRenderingContext2D;

const FOLDER = "/assets/images/led/layers/";

/** Ảnh dùng chung giữa các khung (thumbnail, trình sửa, trình chiếu, xuất video): chỉ tải một lần */
const cache = new Map<string, Promise<HTMLImageElement>>();
export const loadLayer = (name: string) => {
  const known = cache.get(name);
  if (known) return known;
  const loading = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => image.decode().then(() => resolve(image), () => resolve(image));
    image.onerror = () => {
      // Mạng chập chờn: lần mở sau được tải lại
      cache.delete(name);
      reject(new Error("Không tải được hình của nền, hãy kiểm tra mạng rồi thử lại"));
    };
    image.src = `${FOLDER}${name}.webp`;
  });
  cache.set(name, loading);
  return loading;
};

interface Piece {
  image: string;
  /** edge: neo mép trái, soi gương sang phải · left / right: chỉ một bên · center: neo giữa khung */
  place: "edge" | "left" | "right" | "center";
  /** Bề ngang: nhỏ hơn giữa % bề ngang khung và số đơn vị u */
  width: [number, number];
  /** Dịch từ mép (edge) hoặc từ giữa (center), tính theo bề ngang mảnh */
  x: number;
  /** Đáy mảnh tính theo % chiều cao khung (1 = sát đáy) */
  bottom: number;
  /** Tâm mảnh theo % chiều cao khung, thay cho `bottom` */
  middle?: number;
  /** Treo từ mép trên, đung đưa quanh điểm treo; `bottom` là chỗ đáy mảnh */
  hang?: boolean;
  /** Đỉnh ảnh ghim vào mép trên khung (ảnh đã vẽ sẵn dây, cành chạm mép); gió lay phần dưới theo `wind` */
  pinned?: boolean;
  /** Đẩy đáy xuống thêm, tính theo chiều cao mảnh */
  sink?: number;
  /** Độ gần: lớp càng gần càng dịch nhiều theo máy quay */
  depth: number;
  /** Đung đưa quanh gốc (rad) */
  sway?: number;
  /** Gió thổi: ngọn nghiêng qua lại, gốc đứng yên (độ xiên) */
  wind?: number;
  /** Bay lên xuống (u) */
  float?: number;
  /** Trôi ngang (u) */
  drift?: number;
  phase?: number;
  /** Lật ngang mảnh ở giữa */
  flip?: boolean;
  /** Bóng đổ dưới chân, cho đồ vật đặt trên bàn */
  shadow?: boolean;
  /** Quầng sáng sau mảnh */
  halo?: number;
}

interface LayeredLook {
  sky: string;
  /** Màu tạm khi ảnh chưa tải xong */
  base: [string, string];
  /** Phần của ảnh trời được giữ khi khung rộng hơn ảnh (0 trên – 1 dưới) */
  skyFocus: number;
  /** Phần được giữ khi khung hẹp hơn ảnh (0 trái – 1 phải), mặc định giữa */
  skySide?: number;
  back: Piece[];
  front: Piece[];
  rays: number;
  raysColor: string;
  dust: string;
  /** Vòng cánh hoa xoay quanh khung */
  swirl: number;
  petals: string[];
  butterflies: number;
  bubbles: number;
  /** Cảnh kiểu ảnh chụp: bỏ bụi sáng, ít cánh hoa, thêm hạt phim và chim xa */
  natural?: {
    /** Tỉ lệ cánh hoa rơi so với cảnh thường */
    petals: number;
    birds?: number;
    /** Chỗ đàn chim bay (% chiều cao) và màu */
    birdsAt?: { y: number; color: string };
    /** Dây đèn bóng tròn vắt ngang phía trên */
    lights?: boolean;
  };
}

export type LayeredKey = "garden" | "meadow" | "swan" | "spring" | "garden-aisle" | "beach-vow" | "evening-party" | "silk-hall" | "glass-house" | "family-rite" | "chapel" | "hoi-an" | "ballroom" | "boho";

const LOOKS: Record<LayeredKey, LayeredLook> = {
  garden: {
    sky: "garden-sky",
    base: ["#f3d3e4", "#f8e6dc"],
    skyFocus: 0.55,
    back: [
      { image: "garden-crown", place: "center", width: [0.2, 330], x: 0, bottom: 0.245, depth: 0.3, float: 9, halo: 1.5 },
      { image: "garden-columns", place: "edge", width: [0.27, 415], x: -0.06, bottom: 1, sink: 0.05, depth: 0.55 },
    ],
    front: [{ image: "garden-roses", place: "edge", width: [0.44, 860], x: -0.04, bottom: 1, sink: 0.05, depth: 1.5, sway: 0.008 }],
    rays: 0.26,
    raysColor: "255,240,214",
    dust: "255,236,196",
    swirl: 60,
    petals: ["#f7b3c6", "#ef8fae", "#fbd5de", "#e3a5d2"],
    butterflies: 5,
    bubbles: 0,
  },
  meadow: {
    sky: "meadow-sky",
    base: ["#bfe0f3", "#d9ecc9"],
    skyFocus: 0.72,
    back: [
      { image: "meadow-cloud", place: "center", width: [0.2, 360], x: -1.62, bottom: 0.215, depth: 0.25, float: 8, drift: 46 },
      { image: "meadow-cloud", place: "center", width: [0.15, 270], x: 2.1, bottom: 0.18, depth: 0.2, float: 7, drift: 38, phase: 2, flip: true },
      { image: "meadow-hill", place: "edge", width: [0.62, 1240], x: -0.03, bottom: 1, sink: 0.03, depth: 0.6 },
      { image: "meadow-balloons", place: "edge", width: [0.14, 250], x: 0.5, bottom: 0.66, depth: 0.85, float: 14, sway: 0.03 },
    ],
    front: [{ image: "meadow-flowers", place: "edge", width: [0.46, 860], x: -0.02, bottom: 1, sink: 0.1, depth: 1.5, sway: 0.006 }],
    rays: 0.12,
    raysColor: "255,250,225",
    dust: "255,250,220",
    swirl: 0,
    petals: ["#ffffff", "#fbd5de", "#f9c3d2"],
    butterflies: 6,
    bubbles: 15,
  },
  swan: {
    sky: "swan-garden",
    base: ["#fbe3ea", "#f3d3d8"],
    skyFocus: 1,
    back: [
      { image: "swan-column", place: "edge", width: [0.2, 330], x: -0.16, bottom: 1, sink: 0.02, depth: 0.45 },
      { image: "swan-frame", place: "center", width: [0.86, 1330], x: 0, bottom: 1, middle: 0.44, depth: 0.25, float: 5 },
      { image: "swan-lantern", place: "edge", width: [0.085, 150], x: 1.75, bottom: 0.4, hang: true, depth: 0.8, sway: 0.045 },
      { image: "swan-lantern", place: "edge", width: [0.11, 196], x: 0.28, bottom: 0.56, hang: true, depth: 1.1, sway: 0.04, phase: 1.4 },
    ],
    front: [{ image: "swan-bird", place: "edge", width: [0.36, 640], x: -0.03, bottom: 1, sink: 0.02, depth: 1.35, sway: 0.006, float: 4 }],
    rays: 0.16,
    raysColor: "255,240,226",
    dust: "255,240,214",
    swirl: 40,
    petals: ["#f9c0d0", "#f29ab5", "#fde1e8", "#ffffff"],
    butterflies: 4,
    bubbles: 0,
  },
  spring: {
    sky: "spring-sky",
    base: ["#3f9fc4", "#8fc46a"],
    skyFocus: 0.8,
    back: [
      { image: "spring-green", place: "left", width: [0.34, 640], x: -0.14, bottom: 0.97, depth: 0.5, sway: 0.005 },
      { image: "spring-cherry", place: "right", width: [0.39, 740], x: -0.16, bottom: 1.01, depth: 0.55, sway: 0.006 },
    ],
    front: [{ image: "spring-flowers", place: "edge", width: [0.5, 980], x: -0.03, bottom: 1, sink: 0.08, depth: 1.6, sway: 0.008 }],
    rays: 0.24,
    raysColor: "255,240,190",
    dust: "255,244,196",
    swirl: 0,
    petals: ["#ffc3d4", "#ff9fbd", "#ffe3ea"],
    butterflies: 5,
    bubbles: 0,
  },
  // Kiểu ảnh chụp: hai bên là hai cụm cây khác nhau, không soi gương, không tia sáng hay lấp lánh
  "garden-aisle": {
    sky: "aisle-sky",
    base: ["#e6ecec", "#a9b894"],
    skyFocus: 0.55,
    back: [],
    front: [
      { image: "aisle-right", place: "right", width: [0.46, 660], x: -0.04, bottom: 1, sink: 0.02, depth: 1.1, wind: 0.003, phase: 1.3 },
      { image: "aisle-left", place: "left", width: [0.58, 740], x: -0.03, bottom: 1, sink: 0.03, depth: 1.5, wind: 0.005, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#f3d3d3", "#fbeeea", "#ffffff"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.5 },
  },
  "beach-vow": {
    sky: "beach-sky",
    base: ["#dbe7ec", "#d9c9ae"],
    skyFocus: 0.64,
    back: [],
    front: [
      { image: "beach-right", place: "right", width: [0.44, 640], x: -0.02, bottom: 1, sink: 0.02, depth: 1, wind: 0.004, phase: 1.2 },
      { image: "beach-left", place: "left", width: [0.54, 660], x: -0.03, bottom: 1, sink: 0.03, depth: 1.4, wind: 0.005, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#ffffff", "#f7e6da"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.3, birds: 6, birdsAt: { y: 0.4, color: "rgba(92,100,108,0.55)" } },
  },
  "evening-party": {
    sky: "evening-sky",
    base: ["#26384f", "#4a4a44"],
    skyFocus: 0.6,
    back: [],
    front: [
      { image: "evening-right", place: "right", width: [0.46, 640], x: -0.03, bottom: 1, sink: 0.02, depth: 1.1, wind: 0.003, phase: 1.3 },
      { image: "evening-left", place: "left", width: [0.56, 700], x: -0.03, bottom: 1, sink: 0.03, depth: 1.4, wind: 0.005, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#f3e6d6", "#e9cfc4"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.25, lights: true },
  },
  "silk-hall": {
    sky: "silk-sky",
    base: ["#efe9e0", "#d9d2c6"],
    skyFocus: 0.5,
    back: [],
    front: [
      { image: "silk-right", place: "right", width: [0.48, 660], x: 0.03, bottom: 1, sink: 0.02, depth: 1.1, wind: 0.003, phase: 1.3 },
      { image: "silk-left", place: "left", width: [0.56, 720], x: -0.03, bottom: 1, sink: 0.03, depth: 1.4, wind: 0.004, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#ffffff", "#f6e7df"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.4 },
  },
  "glass-house": {
    sky: "glass-sky",
    base: ["#eef1ec", "#b9c4a8"],
    skyFocus: 0.5,
    back: [],
    front: [
      { image: "glass-right", place: "right", width: [0.48, 680], x: -0.03, bottom: 1, sink: 0.02, depth: 1.1, wind: 0.005, phase: 1.3 },
      { image: "glass-left", place: "left", width: [0.58, 740], x: -0.03, bottom: 1, sink: 0.03, depth: 1.4, wind: 0.006, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#ffffff", "#f8e2d8"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.45 },
  },
  "family-rite": {
    sky: "family-sky",
    base: ["#8f1f20", "#4a1612"],
    skyFocus: 1,
    back: [],
    front: [
      { image: "family-right", place: "right", width: [0.5, 680], x: 0.03, bottom: 0.975, sink: 0, depth: 0.12, wind: 0, shadow: true, phase: 1.3 },
      { image: "family-left", place: "left", width: [0.56, 740], x: -0.02, bottom: 0.985, sink: 0, depth: 0.12, wind: 0, shadow: true, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#c93a36", "#f0b9a0", "#e8d2b0"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.45 },
  },
  chapel: {
    sky: "chapel-sky",
    base: ["#e6e0d4", "#cfc6b6"],
    skyFocus: 0.7,
    back: [],
    front: [
      { image: "chapel-right", place: "right", width: [0.44, 620], x: -0.02, bottom: 1, sink: 0.02, depth: 1.1, wind: 0.002, phase: 1.3 },
      { image: "chapel-left", place: "left", width: [0.52, 680], x: -0.03, bottom: 1, sink: 0.03, depth: 1.4, wind: 0.004, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#ffffff", "#f7f1e6"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.35 },
  },
  "hoi-an": {
    sky: "hoian-sky",
    base: ["#e0a93f", "#8a4f34"],
    skyFocus: 0.75,
    back: [],
    front: [
      { image: "hoian-right", place: "right", width: [0.46, 640], x: -0.02, bottom: 1, sink: 0.02, depth: 1.1, wind: 0.002, phase: 1.3 },
      { image: "hoian-left", place: "left", width: [0.5, 560], x: -0.02, bottom: 0, pinned: true, depth: 1.4, wind: 0.018, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#e0508c", "#f08ab0"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.35 },
  },
  ballroom: {
    sky: "ballroom-sky",
    base: ["#b0696a", "#8f5556"],
    skyFocus: 0.1,
    skySide: 0.92,
    back: [],
    front: [
      { image: "ballroom-right", place: "right", width: [0.44, 620], x: -0.02, bottom: 1, sink: 0.02, depth: 1.1, phase: 1.3 },
      { image: "ballroom-left", place: "left", width: [0.56, 720], x: -0.03, bottom: 1, sink: 0.02, depth: 1.4, wind: 0.002, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#f3d3cf", "#e3aeb0"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.3 },
  },
  boho: {
    sky: "boho-sky",
    base: ["#ecc6a5", "#a8784c"],
    skyFocus: 0.7,
    back: [],
    front: [
      { image: "boho-right", place: "right", width: [0.44, 620], x: -0.02, bottom: 1, sink: 0.02, depth: 1.1, wind: 0.002, phase: 1.3 },
      { image: "boho-left", place: "left", width: [0.56, 720], x: -0.03, bottom: 1, sink: 0.03, depth: 1.4, wind: 0.008, phase: 0 },
    ],
    rays: 0,
    raysColor: "255,255,255",
    dust: "255,255,255",
    swirl: 0,
    petals: ["#f6e3cf", "#e6b08c"],
    butterflies: 0,
    bubbles: 0,
    natural: { petals: 0.25, birds: 5, birdsAt: { y: 0.6, color: "rgba(96,62,44,0.5)" } },
  },
};

export const layeredScene = (key: LayeredKey) => (): Scene => {
  const look = LOOKS[key];
  const names = Array.from(new Set([look.sky, "butterfly", ...look.back.map((p) => p.image), ...look.front.map((p) => p.image)]));
  const images = new Map<string, HTMLImageElement>();
  const ready = Promise.all(names.map((name) => loadLayer(name).then((image) => images.set(name, image)))).then(() => undefined);
  // Lỗi tải ảnh: người gọi `ready` tự báo; khung xem vẫn có màu nền và chuyển động
  ready.catch(() => undefined);

  let w = 0;
  let h = 0;
  let u = 1;
  let glow: HTMLCanvasElement | null = null;
  let dustSprite: HTMLCanvasElement | null = null;
  let beam: HTMLCanvasElement | null = null;
  let bubble: HTMLCanvasElement | null = null;
  let dust: Array<{ x: number; y: number; r: number; speed: number; phase: number; tw: number }> = [];
  let swirl: Array<{ a: number; y: number; r: number; size: number; speed: number; rise: number; phase: number; color: string }> = [];
  let falling: Array<{ x: number; y: number; size: number; speed: number; phase: number; color: string }> = [];
  let flies: Array<{ x: number; y: number; size: number; phase: number; dir: number }> = [];
  let bubbles: Array<{ x: number; y: number; r: number; speed: number; phase: number }> = [];
  let grain: HTMLCanvasElement | null = null;
  let shade: HTMLCanvasElement | null = null;
  let lamp: HTMLCanvasElement | null = null;
  let birds: Array<{ x: number; y: number; size: number; beat: number; phase: number }> = [];

  /** Bong bóng xà phòng: viền óng ánh, vệt sáng cong */
  const makeBubble = () => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d") as Ctx;
    const c = size / 2;
    const r = c * 0.94;
    const rim = ctx.createRadialGradient(c, c, r * 0.62, c, c, r);
    rim.addColorStop(0, "rgba(255,255,255,0)");
    rim.addColorStop(0.62, "rgba(190,222,255,0.26)");
    rim.addColorStop(0.84, "rgba(255,170,222,0.5)");
    rim.addColorStop(0.94, "rgba(190,240,255,0.6)");
    rim.addColorStop(1, "rgba(255,255,255,0.75)");
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, TAU);
    ctx.fill();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = size * 0.035;
    ctx.beginPath();
    ctx.arc(c, c, r * 0.76, Math.PI * 1.12, Math.PI * 1.4);
    ctx.stroke();
    ctx.lineWidth = size * 0.018;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(c, c, r * 0.8, Math.PI * 0.18, Math.PI * 0.36);
    ctx.stroke();
    return canvas;
  };

  /** Hạt phim: nhiễu xám mịn, lặp ô */
  const makeGrain = () => {
    const next = sequence(909);
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 320;
    const ctx = canvas.getContext("2d") as Ctx;
    const data = ctx.createImageData(320, 320);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = next() > 0.5 ? 255 : 0;
      data.data[i] = v;
      data.data[i + 1] = v;
      data.data[i + 2] = v;
      data.data[i + 3] = next() * 17;
    }
    ctx.putImageData(data, 0, 0);
    return canvas;
  };

  /** Chim ở xa: một nét cong hai cánh, vỗ rồi lượn */
  const drawBirds = (ctx: Ctx, t: number, at: { y: number; color: string }) => {
    ctx.save();
    ctx.strokeStyle = at.color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Cả đàn bay chậm ngang trời rồi vòng lại từ mép kia
    const travel = (((t * 0.011 + 0.16) % 1.3) + 1.3) % 1.3;
    for (const b of birds) {
      const s = b.size * u;
      const glide = 0.5 + 0.5 * Math.sin(t * 0.7 + b.phase);
      const flap = 0.35 + 0.5 * glide * Math.sin(t * b.beat + b.phase);
      ctx.save();
      ctx.translate(w * (travel - 0.15) + b.x * u, h * at.y + b.y * u + Math.sin(t * 0.5 + b.phase) * 9 * u);
      ctx.lineWidth = Math.max(1, s * 0.13);
      ctx.beginPath();
      ctx.moveTo(-s, -s * flap * 0.7);
      ctx.quadraticCurveTo(-s * 0.45, -s * flap, 0, 0);
      ctx.quadraticCurveTo(s * 0.45, -s * flap, s, -s * flap * 0.7);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  /** Quầng đèn ấm, tắt dần thật êm để không lộ viền */
  const makeLamp = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d") as Ctx;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 10; i += 1) g.addColorStop(i / 10, `rgba(255,158,66,${((1 - i / 10) ** 3).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return canvas;
  };

  /** Dây đèn sợi đốt: dây võng giữa hai điểm treo ngoài khung, bóng sáng ấm chập chờn rất nhẹ */
  const drawLights = (ctx: Ctx, t: number) => {
    if (!lamp) return;
    // Mỗi dây: điểm treo trái, phải (% khung), độ võng (u)
    const wires = [
      [-0.06, 0.1, 0.42, -0.03, 90],
      [0.24, -0.03, 1.06, 0.06, 105],
      [0.62, -0.03, 1.06, 0.2, 80],
    ];
    for (const [i, [x1, y1, x2, y2, sag]] of wires.entries()) {
      const drop = (sag + 5 * Math.sin(t * 0.7 + i * 2)) * u;
      const at = (k: number) => [w * (x1 + (x2 - x1) * k), h * (y1 + (y2 - y1) * k) + drop * 4 * k * (1 - k)];
      ctx.strokeStyle = "rgba(18,20,26,0.75)";
      ctx.lineWidth = Math.max(1, 2.2 * u);
      ctx.beginPath();
      for (let k = 0; k <= 24; k += 1) {
        const [x, y] = at(k / 24);
        if (k) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
      const count = Math.max(3, Math.round((w * (x2 - x1)) / (104 * u)));
      for (let k = 1; k < count; k += 1) {
        const [x, top] = at(k / count);
        const y = top + 15 * u;
        const beat = i * 7.3 + k * 2.17;
        ctx.fillStyle = "rgba(18,20,26,0.85)";
        ctx.fillRect(x - 3 * u, top, 6 * u, 9 * u);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const glow = 1 + 0.12 * Math.sin(t * 1.3 + beat) + 0.07 * Math.sin(t * 5.1 + beat * 3);
        ctx.globalAlpha = 0.2 * glow;
        ctx.drawImage(lamp, x - 95 * u, y - 95 * u, 190 * u, 190 * u);
        ctx.globalAlpha = 0.6 * glow;
        ctx.drawImage(lamp, x - 26 * u, y - 26 * u, 52 * u, 52 * u);
        ctx.restore();
        ctx.fillStyle = "#ffe9bf";
        ctx.beginPath();
        ctx.ellipse(x, y, 6.5 * u, 8.5 * u, 0, 0, TAU);
        ctx.fill();
      }
    }
  };

  /** Tia nắng: vệt sáng loe dần, mờ hai mép */
  const makeBeam = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 512;
    const ctx = canvas.getContext("2d") as Ctx;
    const across = ctx.createLinearGradient(0, 0, 128, 0);
    across.addColorStop(0, `rgba(${look.raysColor},0)`);
    across.addColorStop(0.5, `rgba(${look.raysColor},1)`);
    across.addColorStop(1, `rgba(${look.raysColor},0)`);
    ctx.fillStyle = across;
    ctx.fillRect(0, 0, 128, 512);
    ctx.globalCompositeOperation = "destination-in";
    const down = ctx.createLinearGradient(0, 0, 0, 512);
    down.addColorStop(0, "rgba(0,0,0,0.9)");
    down.addColorStop(0.5, "rgba(0,0,0,0.35)");
    down.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = down;
    ctx.fillRect(0, 0, 128, 512);
    return canvas;
  };

  const petal = (ctx: Ctx, x: number, y: number, size: number, rot: number, tilt: number, color: string, alpha: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, 0.3 + 0.7 * Math.abs(tilt));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.95, -size * 0.7, size * 0.7, size * 0.7, 0, size);
    ctx.bezierCurveTo(-size * 0.7, size * 0.7, -size * 0.95, -size * 0.7, 0, -size);
    ctx.fill();
    // Nửa cánh hứng sáng, nửa kia khuất: cánh hoa có nếp gập
    ctx.globalAlpha = alpha * 0.32;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.22, 0, 0, size);
    ctx.bezierCurveTo(-size * 0.7, size * 0.7, -size * 0.95, -size * 0.7, 0, -size);
    ctx.fill();
    ctx.restore();
  };

  const drawPiece = (ctx: Ctx, piece: Piece, t: number, camX: number, camY: number) => {
    const image = images.get(piece.image);
    if (!image) return;
    const phase = piece.phase ?? 0;
    const width = Math.min(w * piece.width[0], piece.width[1] * u);
    const height = (width * image.naturalHeight) / image.naturalWidth;
    const lift = (piece.float ?? 0) * u;
    const run = (piece.drift ?? 0) * u;
    const centered = piece.place === "center";
    const sides = piece.place === "edge" ? [1, -1] : piece.place === "right" || (centered && piece.flip) ? [-1] : [1];
    for (const side of sides) {
      const beat = phase + (side < 0 && !centered ? 1.7 : 0);
      const dy = Math.sin(t * 0.6 + beat) * lift;
      const dx = Math.sin(t * 0.13 + beat) * run;
      const baseX = centered ? w / 2 + piece.x * width : side > 0 ? 0 : w;
      const baseY = piece.middle === undefined ? h * piece.bottom + (piece.sink ?? 0) * height : h * piece.middle + height / 2;
      ctx.save();
      if (piece.hang) {
        // Dây treo dài tới mép trên: kéo giãn 2% đầu ảnh (đoạn dây thẳng) cho phủ phần còn hở
        const x = baseX + side * (piece.x + 0.5) * width + camX * piece.depth;
        const top = h * piece.bottom - height;
        const cap = image.naturalHeight * 0.02;
        ctx.translate(x, Math.min(0, top) - 20 * u);
        ctx.rotate((piece.sway ?? 0) * Math.sin(t * 0.8 + beat));
        const y = top - (Math.min(0, top) - 20 * u);
        ctx.drawImage(image, 0, 0, image.naturalWidth, cap, -width / 2, 0, width, y + 1);
        ctx.drawImage(image, -width / 2, y, width, height);
        ctx.restore();
        continue;
      }
      if (piece.pinned) {
        ctx.translate(baseX + camX * piece.depth, -14 * u);
        ctx.scale(side, 1);
        ctx.transform(1, 0, (piece.wind ?? 0) * (Math.sin(t * 0.7 + beat) + 0.4 * Math.sin(t * 1.7 + beat * 2)), 1, 0, 0);
        ctx.drawImage(image, piece.x * width, 0, width, height);
        ctx.restore();
        continue;
      }
      ctx.translate(baseX + camX * piece.depth + dx, baseY + camY * piece.depth + dy);
      if (piece.halo && glow) {
        const r = width * piece.halo;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.26 + 0.1 * Math.sin(t * 0.9);
        ctx.drawImage(glow, -r / 2, -height / 2 - r / 2, r, r);
        ctx.restore();
      }
      ctx.scale(side, 1);
      if (piece.shadow && shade) {
        ctx.save();
        ctx.globalAlpha = 0.75;
        ctx.drawImage(shade, (piece.x - 0.08) * width, -58 * u, width * 1.16, 84 * u);
        ctx.restore();
      }
      ctx.rotate((piece.sway ?? 0) * Math.sin(t * 0.55 + beat));
      // Gió lúc mạnh lúc nhẹ: hai nhịp lệch nhau
      if (piece.wind) ctx.transform(1, 0, piece.wind * (Math.sin(t * 0.9 + beat) + 0.45 * Math.sin(t * 2.1 + beat * 2)), 1, 0, 0);
      ctx.drawImage(image, centered ? -width / 2 : piece.x * width, -height, width, height);
      ctx.restore();
    }
  };

  const drawFly = (ctx: Ctx, fly: (typeof flies)[number], t: number) => {
    const image = images.get("butterfly");
    if (!image) return;
    // Bay lượn theo đường số 8, cánh gập quanh thân
    const x = w * fly.x + Math.sin(t * 0.23 + fly.phase) * Math.min(w * 0.07, 150 * u);
    const y = h * fly.y + Math.sin(t * 0.46 + fly.phase) * 46 * u + Math.sin(t * 3.4 + fly.phase) * 5 * u;
    const flap = 0.28 + 0.72 * Math.abs(Math.cos(t * 3.4 + fly.phase));
    const size = fly.size * u;
    const height = (size * image.naturalHeight) / image.naturalWidth;
    const half = image.naturalWidth / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(fly.dir * 0.5 + 0.16 * Math.sin(t * 0.7 + fly.phase));
    ctx.transform(1, 0.1 * fly.dir, 0, 0.86, 0, 0);
    // Mỗi cánh là một nửa ảnh, co vào thân; chồng 1 px để không hở ở giữa
    ctx.drawImage(image, 0, 0, half + 1, image.naturalHeight, -(size / 2) * flap, -height / 2, (size / 2) * flap + 0.5, height);
    ctx.drawImage(image, half - 1, 0, half + 1, image.naturalHeight, -0.5, -height / 2, (size / 2) * flap + 0.5, height);
    ctx.restore();
  };

  return {
    ready,
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      glow ??= glowSprite(look.raysColor, 256);
      dustSprite ??= glowSprite(look.dust);
      beam ??= makeBeam();
      if (look.bubbles) bubble ??= makeBubble();
      const area = (w * h) / (u * u);
      const natural = look.natural;
      if (natural) grain ??= makeGrain();
      if (look.front.some((piece) => piece.shadow)) shade ??= glowSprite("20,4,4", 128);
      if (natural?.lights) lamp ??= makeLamp();
      birds = Array.from({ length: natural?.birds ?? 0 }, (_, i) => ({ x: i * 46 + rand(-24, 24), y: rand(-60, 60), size: rand(11, 19), beat: rand(5, 7.5), phase: random() * TAU }));
      dust = Array.from({ length: natural ? 0 : Math.min(200, Math.round(area / 17000)) }, () => ({
        x: random(),
        y: random(),
        r: rand(1, 3.4) * u,
        speed: rand(0.006, 0.022),
        phase: random() * TAU,
        tw: rand(0.7, 2.2),
      }));
      const pick = () => look.petals[Math.floor(random() * look.petals.length)];
      swirl = Array.from({ length: look.swirl }, (_, i) => ({
        a: (i / Math.max(1, look.swirl)) * TAU * 2.2,
        y: random(),
        r: rand(0.8, 1.14),
        size: rand(9, 21) * u,
        speed: rand(0.2, 0.3),
        rise: rand(0.022, 0.036),
        phase: random() * TAU,
        color: pick(),
      }));
      falling = Array.from({ length: Math.round(Math.min(34, area / 80000) * (natural?.petals ?? 1)) }, () => ({
        x: random(),
        y: random(),
        size: rand(8, 17) * u,
        speed: rand(0.035, 0.07),
        phase: random() * TAU,
        color: pick(),
      }));
      // Bướm bay hai bên, tránh hàng tên ở giữa
      flies = Array.from({ length: look.butterflies }, (_, i) => ({
        x: i % 2 === 0 ? rand(0.12, 0.27) : rand(0.73, 0.88),
        y: rand(0.22, 0.68),
        size: rand(54, 104),
        phase: random() * TAU,
        dir: i % 2 === 0 ? 1 : -1,
      }));
      bubbles = Array.from({ length: look.bubbles }, (_, i) => ({
        x: i % 3 === 0 ? random() : i % 2 ? rand(0, 0.28) : rand(0.72, 1),
        y: random(),
        r: rand(16, 78) * u,
        speed: rand(0.012, 0.028),
        phase: random() * TAU,
      }));
    },
    draw(ctx, t) {
      if (!glow || !dustSprite || !beam) return;
      const camX = Math.sin(t * 0.16) * 24 * u;
      const camY = Math.sin(t * 0.12 + 1) * 8 * u;

      const sky = images.get(look.sky);
      if (sky) {
        const k = Math.max((w + 60 * u) / sky.naturalWidth, (h + 30 * u) / sky.naturalHeight);
        const sw = sky.naturalWidth * k;
        const sh = sky.naturalHeight * k;
        ctx.drawImage(sky, (w - sw) * (w < h ? (look.skySide ?? 0.5) : 0.5) + camX * 0.12, Math.min(0, Math.max(h - sh, (h - sh) * look.skyFocus + camY * 0.12)), sw, sh);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, look.base[0]);
        g.addColorStop(1, look.base[1]);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      const natural = look.natural;
      if (natural?.birds) drawBirds(ctx, t, natural.birdsAt ?? { y: 0.2, color: "rgba(70,78,88,0.6)" });
      if (natural?.lights) drawLights(ctx, t);

      // Tia nắng quét chậm từ trên cao
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; look.rays && i < 7; i += 1) {
        const spread = Math.min(w * 0.36, 900 * u);
        ctx.save();
        ctx.translate(w / 2 + (i - 3) * spread * 0.1, -h * 0.08);
        ctx.rotate(-(i - 3) * 0.24 + 0.07 * Math.sin(t * 0.21 + i * 1.3));
        ctx.globalAlpha = look.rays * (0.45 + 0.35 * Math.sin(t * 0.37 + i * 2.1));
        ctx.drawImage(beam, -spread * 0.16, 0, spread * 0.32, h * 1.25);
        ctx.restore();
      }
      ctx.restore();

      for (const piece of look.back) drawPiece(ctx, piece, t, camX, camY);

      // Dải cánh hoa xoắn quanh khung như gió cuốn: phía sau nhỏ và mờ, phía trước to và rõ
      for (const p of swirl) {
        const angle = p.a + t * p.speed;
        const y = (((p.y - t * p.rise) % 1) + 1) % 1;
        const near = 0.5 + 0.5 * Math.sin(angle);
        const rx = Math.min(w * 0.4, 1150 * u) * p.r;
        const x = w / 2 + Math.cos(angle) * rx * (0.72 + 0.28 * Math.sin(y * Math.PI));
        const fade = Math.min(1, y * 6, (1 - y) * 6);
        petal(ctx, x, h * (y * 1.05) + Math.sin(angle) * 90 * u, p.size * (0.55 + 0.7 * near), angle * 1.4 + p.phase, Math.sin(t * 1.1 + p.phase), p.color, (0.4 + 0.55 * near) * fade);
      }

      if (bubble) {
        for (const b of bubbles) {
          const y = (((b.y - t * b.speed) % 1.2) + 1.2) % 1.2;
          const wobble = 1 + 0.03 * Math.sin(t * 2 + b.phase);
          const x = w * b.x + Math.sin(t * 0.4 + b.phase) * 34 * u + camX * 0.8;
          ctx.drawImage(bubble, x - b.r * wobble, h * (y - 0.1) - b.r / wobble, b.r * 2 * wobble, (b.r * 2) / wobble);
        }
      }

      for (const fly of flies) drawFly(ctx, fly, t);
      for (const piece of look.front) drawPiece(ctx, piece, t, camX, camY);

      for (const p of falling) {
        const y = (((p.y + t * p.speed) % 1.1) + 1.1) % 1.1;
        petal(ctx, w * p.x + Math.sin(t * 0.7 + p.phase) * 46 * u + camX * 1.6, h * (y - 0.05), p.size, t * 0.6 + p.phase, Math.sin(t * 1.3 + p.phase), p.color, 0.9);
      }

      if (grain) {
        // Hạt phim đổi 12 lần mỗi giây, cỡ hạt theo khung để màn lớn vẫn thấy mịn như nhau
        const step = Math.floor(t * 12);
        const size = Math.max(320, 320 * u);
        const ox = -((step * 97) % 320) * (size / 320);
        const oy = -((step * 61) % 320) * (size / 320);
        for (let x = ox; x < w; x += size) for (let y = oy; y < h; y += size) ctx.drawImage(grain, x, y, size, size);
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const d of dust) {
        const y = (((d.y - t * d.speed) % 1) + 1) % 1;
        ctx.globalAlpha = 0.75 * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * d.tw + d.phase)));
        ctx.drawImage(dustSprite, w * d.x + Math.sin(t * 0.5 + d.phase) * 12 * u - d.r * 3, h * y - d.r * 3, d.r * 6, d.r * 6);
      }
      ctx.restore();
    },
  };
};
