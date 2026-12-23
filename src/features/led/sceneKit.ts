// Đồ dùng chung của các cảnh vẽ bằng canvas 2D (LedBackground, ledTraditionalScenes).
// Đơn vị `u` = cạnh ngắn / 1080 nên cảnh trông giống nhau từ khung xem trước nhỏ tới vách LED 4K.

export interface Scene {
  resize(width: number, height: number): void;
  draw(ctx: CanvasRenderingContext2D, time: number, dt: number): void;
  /** Cảnh dùng ảnh: xong khi ảnh đã tải đủ, báo lỗi khi không tải được */
  ready?: Promise<void>;
}

export const TAU = Math.PI * 2;

/** Nguồn số ngẫu nhiên đang dùng: bình thường là Math.random, cảnh có seed thì dùng dãy số riêng của cảnh */
let source: () => number = Math.random;

export const random = () => source();
export const rand = (min: number, max: number) => min + random() * (max - min);

/** mulberry32: dãy số giả ngẫu nhiên lặp lại được từ một seed */
export const sequence = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Cảnh có seed: hai cảnh cùng seed, cùng bước thời gian vẽ ra các khung giống hệt nhau.
 * Xuất video cần điều này để nối cuối đoạn vào đầu đoạn mà không giật.
 */
export const seededScene = (make: () => Scene, seed: number): Scene => {
  const next = sequence(seed);
  const run = <T,>(work: () => T): T => {
    const previous = source;
    source = next;
    try {
      return work();
    } finally {
      source = previous;
    }
  };
  const scene = run(make);
  return {
    ready: scene.ready,
    resize: (width, height) => run(() => scene.resize(width, height)),
    draw: (ctx, time, dt) => run(() => scene.draw(ctx, time, dt)),
  };
};

/** Đốm sáng mềm vẽ sẵn một lần rồi drawImage cho từng hạt: nhanh hơn nhiều so với tạo gradient mỗi hạt mỗi khung. */
export const glowSprite = (rgb: string, size = 64) => {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(${rgb},1)`);
  g.addColorStop(0.22, `rgba(${rgb},0.6)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
};
