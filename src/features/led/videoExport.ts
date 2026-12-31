import { LED_PAGE_SECONDS, LED_THEMES, isParticleEffect, type LedKind, type LedMusic, type LedScreenData } from "./led";
import { createLedScene, type LedCanvasEffect, type LedCanvasTheme } from "./LedBackground";
import { createParticlePainter } from "./LedParticles";
import { createLed3DScene, type Led3DTheme } from "./LedScene3D";
import type { TextPart } from "./textLayer";
import { drawTextPart } from "./textLayer";
import { MUSIC_BITRATE, musicChunks } from "./videoMusic";
import { backgroundKey, LED_TRANSITION_MS, layerMotion, pageCount, pageViews, type LayerMotion } from "./ledPages";

// Xuất video dạm ngõ và màn hình LED thành MP4 (H.264) ngay trong trình duyệt bằng WebCodecs: vẽ từng khung
// theo thời gian cố định rồi mã hoá, nên không rớt khung dù máy chậm. Đoạn cuối chuyển dần vào đúng các khung
// đứng trước khung đầu tiên, vì vậy TV phát lặp lại không thấy chỗ nối.

/** Độ dài video của bản một trang; nhiều trang thì bằng tổng thời gian các trang */
export const VIDEO_SECONDS = 20;
export const VIDEO_FPS = 30;
/** Độ dài đoạn hoà cuối vào đầu của bản một trang (giây) */
const BLEND_SECONDS = 1.5;
/** Bản một trang có hiệu ứng chữ: chữ cũ tan trong chừng này rồi chữ xuất hiện lại */
const TEXT_OUT_SECONDS = 0.5;
/** Cảnh bắt đầu từ giây này để không hiện khung lúc cảnh mới khởi động */
const START_SECONDS = 6;

export type VideoQuality = "hd" | "uhd";
export interface VideoSize {
  quality: VideoQuality;
  label: string;
  width: number;
  height: number;
  bitrate: number;
  codec: string;
}

/** Giới hạn của H.264 level 5.1 mà TV, đầu phát và card đồ hoạ phổ biến đều đọc được */
const MAX_SIDE = 3840;
const MAX_AREA = 3840 * 2160;
/** File được dựng trong bộ nhớ: lớn hơn mức này thì tab trình duyệt dễ bị đóng giữa chừng */
export const MAX_VIDEO_BYTES = 700_000_000;

const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

const sizeAt = (quality: VideoQuality, label: string, screen: Pick<LedScreenData, "width" | "height">, scale: number): VideoSize => {
  const width = even(screen.width * scale);
  const height = even(screen.height * scale);
  const area = width * height;
  return {
    quality,
    label,
    width,
    height,
    // 12 Mbps cho Full HD, 36 Mbps cho 4K
    bitrate: Math.round(Math.max(4_000_000, 12_000_000 * (area / (1920 * 1080)) ** 0.79)),
    // H.264 High: level 4.0 cho cỡ Full HD trở xuống, còn lại level 5.1
    codec: Math.ceil(width / 16) * Math.ceil(height / 16) <= 8192 ? "avc1.640028" : "avc1.640033",
  };
};

/** Các cỡ video của một màn hình: đúng độ phân giải màn hình, và cỡ lớn nhất nếu màn hình nhỏ hơn mức đó */
export const videoSizes = (screen: Pick<LedScreenData, "width" | "height">): VideoSize[] => {
  const max = Math.min(MAX_SIDE / screen.width, MAX_SIDE / screen.height, Math.sqrt(MAX_AREA / (screen.width * screen.height)));
  const fullHd = screen.width === 1920 && screen.height === 1080;
  const base = sizeAt("hd", fullHd ? "Full HD 1080p" : max < 1 ? "Lớn nhất" : "Đúng cỡ màn hình", screen, Math.min(1, max));
  return max > 1.2 ? [base, sizeAt("uhd", fullHd ? "4K" : "Nét cao", screen, max)] : [base];
};

/** Độ dài file (giây) */
export const videoSeconds = (screen: LedScreenData) =>
  pageCount(screen) < 2 ? VIDEO_SECONDS : pageViews(screen).reduce((sum, view) => sum + (view.content.duration ?? LED_PAGE_SECONDS), 0);

export const VIDEO_FILE_NAME: Record<LedKind, string> = { video: "video-dam-ngo", led: "man-hinh-led" };

const encoderConfig = ({ codec, width, height, bitrate }: VideoSize): VideoEncoderConfig => ({
  codec,
  width,
  height,
  bitrate,
  framerate: VIDEO_FPS,
  latencyMode: "quality",
  avc: { format: "avc" },
});

export class VideoCancelled extends Error {}

/** Trình duyệt mã hoá được MP4 H.264 ở cỡ này không */
export const canExportVideo = async (size: VideoSize) => {
  if (typeof VideoEncoder === "undefined") return false;
  const { supported } = await VideoEncoder.isConfigSupported(encoderConfig(size));
  return supported === true;
};

/** Chờ bộ mã hoá xử lý bớt để không dồn hàng trăm khung 4K trong bộ nhớ */
const drain = (encoder: VideoEncoder) =>
  encoder.encodeQueueSize < 6 || encoder.state !== "configured"
    ? Promise.resolve()
    : new Promise<void>((resolve) => encoder.addEventListener("dequeue", () => resolve(), { once: true }));

interface Painter {
  /** Vẽ kín khung nền tại một thời điểm. Cảnh có hạt phải được gọi lần lượt từng khung. */
  paint(ctx: CanvasRenderingContext2D, time: number, dt: number): void;
  /** Khung chỉ phụ thuộc thời gian: dùng chung một painter cho cả đoạn chính và đoạn nối */
  stateless: boolean;
  dispose(): void;
}

const loadBackdrop = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    // Ảnh tải lên nằm ở máy chủ API (khác tên miền): cần CORS thì canvas mới xuất được
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Không tải được ảnh nền, hãy chọn lại ảnh rồi thử lại"));
    image.src = src;
  });

const newCanvas = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không đủ bộ nhớ để dựng video, hãy thử bản Full HD");
  return { canvas, ctx };
};

const createBasePainter = async (screen: LedScreenData, width: number, height: number): Promise<Painter> => {
  const { content } = screen;
  const scale = width / screen.width;
  const seed = 20261222;

  if (content.backdrop) {
    const image = await loadBackdrop(content.backdrop);
    // Như object-fit: cover + object-position
    const k = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const w = image.naturalWidth * k;
    const h = image.naturalHeight * k;
    const x = ((width - w) * (content.backdropX ?? 50)) / 100;
    const y = ((height - h) * (content.backdropY ?? 50)) / 100;
    const effect = content.effect ?? "sparkle";
    const animated = effect !== "none" && !isParticleEffect(effect);
    const overlay = animated ? newCanvas(width, height) : null;
    const scene = animated ? createLedScene({ effect: effect as LedCanvasEffect }, seed) : null;
    overlay?.ctx.setTransform(scale, 0, 0, scale, 0, 0);
    scene?.resize(screen.width, screen.height);
    return {
      stateless: !scene,
      paint(ctx, time, dt) {
        ctx.drawImage(image, x, y, w, h);
        if (!scene || !overlay) return;
        scene.draw(overlay.ctx, time, dt);
        ctx.drawImage(overlay.canvas, 0, 0);
      },
      dispose() {},
    };
  }

  if (LED_THEMES[screen.theme].webgl) {
    const THREE = await import("three");
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    const handle = createLed3DScene(THREE, renderer, screen.theme as Led3DTheme);
    handle.resize(width, height);
    return {
      stateless: true,
      paint(ctx, time) {
        handle.render(time);
        ctx.drawImage(renderer.domElement, 0, 0, width, height);
      },
      dispose() {
        handle.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      },
    };
  }

  const scene = createLedScene({ theme: screen.theme as LedCanvasTheme }, seed);
  await scene.ready;
  scene.resize(screen.width, screen.height);
  return {
    stateless: false,
    paint(ctx, time, dt) {
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      scene.draw(ctx, time, dt);
      ctx.restore();
    },
    dispose() {},
  };
};

/** Nền + hiệu ứng của một trang, giống lớp "background" của LedStage */
const createPainter = async (screen: LedScreenData, width: number, height: number): Promise<Painter> => {
  const base = await createBasePainter(screen, width, height);
  const effect = screen.content.effect ?? "sparkle";
  if (!isParticleEffect(effect)) return base;
  const particles = await createParticlePainter(effect, screen.content.accentColor, width, height, 20261222).catch((error) => {
    base.dispose();
    throw error;
  });
  return {
    stateless: false,
    paint(ctx, time, dt) {
      base.paint(ctx, time, dt);
      particles.step(dt);
      ctx.drawImage(particles.canvas, 0, 0, width, height);
    },
    dispose() {
      base.dispose();
      particles.dispose();
    },
  };
};

export interface ExportVideoInput {
  screen: LedScreenData;
  /** Lớp chữ trong suốt của từng trang, đúng cỡ khung xuất */
  texts: TextPart[][];
  size: VideoSize;
  /** Phát lặp bao nhiêu vòng trong một file (nhạc dài hơn hình) */
  loops?: number;
  /** Nhạc kèm theo; `start` là giây bắt đầu của bài đầu tiên */
  music?: { playlist: LedMusic; start: number };
  /** 0 – 1 */
  onProgress?: (value: number) => void;
  signal?: AbortSignal;
}

/** Một nền đang chạy: `since` là khung (tính theo vòng phát) mà nền bắt đầu hiện */
interface Run {
  painter: Painter;
  since: number;
}

export const exportVideo = async ({ screen, texts, size, loops = 1, music, onProgress, signal }: ExportVideoInput): Promise<Blob> => {
  const { Output, Mp4OutputFormat, BufferTarget, EncodedPacket, EncodedVideoPacketSource, AudioBufferSource, Quality } = await import("mediabunny");
  const { width, height } = size;
  const dt = 1 / VIDEO_FPS;
  const views = pageViews(screen);
  const many = views.length > 1;
  const keys = views.map(backgroundKey);
  const transition = screen.content.transition ?? "fade";
  /** Số khung của một lần chuyển cảnh (bản một trang: đoạn hoà cuối vào đầu) */
  const lead = Math.round((many ? LED_TRANSITION_MS / 1000 : BLEND_SECONDS) * VIDEO_FPS);
  const lengths = many ? views.map((view) => Math.round((view.content.duration ?? LED_PAGE_SECONDS) * VIDEO_FPS)) : [VIDEO_SECONDS * VIDEO_FPS];
  const starts = lengths.map((_, index) => lengths.slice(0, index).reduce((sum, length) => sum + length, 0));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  /** Bản một trang có chữ xuất hiện: file bắt đầu đúng lúc chữ sắp hiện, thay vì khi chữ đã đứng yên */
  const replays = !many && texts[0].some((part) => part.motion?.appear);
  const textOut = Math.round(TEXT_OUT_SECONDS * VIDEO_FPS);
  const opening = replays ? total + textOut - lead : 0;
  /** Phải giữ lại các gói hình để xếp lại thứ tự hoặc lặp thêm vòng */
  const keep = loops > 1 || opening > 0;
  const check = () => {
    if (signal?.aborted) throw new VideoCancelled();
  };

  const frame = newCanvas(width, height);
  const leaving = newCanvas(width, height);
  const entering = newCanvas(width, height);
  const painters = new Set<Painter>();
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const source = new EncodedVideoPacketSource("avc");

  // Mã hoá cả đoạn chạy đà (`lead` khung trước khung đầu tiên) rồi bỏ đi: bộ mã hoá lúc mới khởi động cho
  // khung đầu rất mờ, để lại thì mỗi lần video lặp TV sẽ nhoè một nhịp.
  let failure: unknown = null;
  let meta: EncodedVideoChunkMetadata | undefined;
  let writing: Promise<void> = Promise.resolve();
  const kept: InstanceType<typeof EncodedPacket>[] = [];
  const encoder = new VideoEncoder({
    output: (chunk, info) => {
      if (info?.decoderConfig) meta = info;
      const timestamp = chunk.timestamp / 1e6 - lead * dt;
      if (timestamp < -dt / 2) return;
      const packet = EncodedPacket.fromEncodedChunk(chunk).clone({ timestamp: Math.max(0, timestamp), duration: dt });
      if (keep) {
        kept.push(packet);
        return;
      }
      const config = meta;
      writing = writing.then(() => source.add(packet, config));
      writing.catch((error) => (failure ??= error));
    },
    error: (error) => (failure ??= error),
  });
  const encode = async (index: number, keyFrame: boolean) => {
    const video = new VideoFrame(frame.canvas, { timestamp: Math.round(index * dt * 1e6), duration: Math.round(dt * 1e6) });
    encoder.encode(video, { keyFrame });
    video.close();
    await drain(encoder);
    if (failure) throw failure;
  };

  const startRun = async (page: number, since: number): Promise<Run> => {
    const painter = await createPainter(views[page], width, height);
    painters.add(painter);
    return { painter, since };
  };
  const paintRun = (run: Run, ctx: CanvasRenderingContext2D, at: number) => run.painter.paint(ctx, START_SECONDS + (at - run.since) * dt, dt);
  /** Vẽ một lớp với độ mờ, vị trí, độ phóng của lúc chuyển cảnh (khớp transform CSS của LedSlides) */
  const drawLayer = (layer: HTMLCanvasElement | (() => void), { opacity, x, scale }: LayerMotion) => {
    if (opacity <= 0) return;
    const { ctx } = frame;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(width / 2 + Math.round(x * width), height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-width / 2, -height / 2);
    if (typeof layer === "function") layer();
    else ctx.drawImage(layer, 0, 0);
    ctx.restore();
  };
  /** Chữ của một trang, `frames` là số khung kể từ lúc trang bắt đầu hiện */
  const drawText = (index: number, frames: number) => texts[index].forEach((part) => drawTextPart(frame.ctx, part, frames * dt));
  /** Chữ của bản một trang: phần tử lặp chạy trọn số chu kỳ trong một vòng, phần tử xuất hiện thì tan đi rồi hiện lại */
  const drawOnlyText = (at: number, local: number, looped: boolean) => {
    for (const part of texts[0]) {
      const { motion } = part;
      if (!motion) drawTextPart(frame.ctx, part, 0);
      else if (motion.appear) {
        if (looped && local < textOut) drawTextPart(frame.ctx, part, (at - textOut) * dt, 1 - local / textOut);
        else drawTextPart(frame.ctx, part, (local - textOut) * dt);
      } else {
        const cycles = Math.max(1, Math.round((total * dt) / motion.seconds));
        drawTextPart(frame.ctx, part, (at / total) * cycles * motion.seconds);
      }
    }
  };

  try {
    const first = await startRun(0, 0);
    let run = first;
    let previous: Run | null = null;
    check();

    encoder.configure(encoderConfig(size));
    output.addVideoTrack(source, { frameRate: VIDEO_FPS });
    const sound = music && new AudioBufferSource({ codec: "aac", quality: new Quality({ bitrate: MUSIC_BITRATE }) });
    if (sound) output.addAudioTrack(sound);
    await output.start();
    if (music && sound) {
      for await (const chunk of musicChunks(music.playlist, music.start, total * dt * loops, signal)) {
        check();
        await sound.add(chunk);
      }
      sound.close();
    }

    // `at` đếm theo vòng phát: trang đầu bắt đầu ở 0, file bắt đầu ở khung `lead` (trang đầu đã vào xong) và kết thúc
    // khi vòng sau vừa vào xong trang đầu, nên khung cuối nối đúng vào khung đầu.
    let page = 0;
    /** Khung mà trang vừa rời đi đã bắt đầu hiện */
    let leftSince = 0;
    for (let at = 0; at < lead + total; at += 1) {
      check();
      const looped = at >= total;
      if (at === total || (!looped && page + 1 < views.length && at === starts[page + 1])) {
        const next = looped ? 0 : page + 1;
        if (looped || keys[next] !== keys[page]) {
          previous = run;
          // Cảnh chỉ phụ thuộc thời gian thì dùng lại, khỏi mở thêm một WebGL
          run = looped && first === previous && first.painter.stateless ? { painter: first.painter, since: at } : await startRun(next, at);
        }
        leftSince = starts[page];
        page = next;
      }
      const local = at - (looped ? total : starts[page]);
      const changing = local < lead && at >= lengths[0];
      const k = (local + 1) / (lead + 1);
      if (!changing && previous) {
        painters.delete(previous.painter);
        previous.painter.dispose();
        previous = null;
      }

      if (changing && previous) {
        // Nền trang cuối trùng nền trang đầu (hoặc chỉ có một trang): hoà dần thay vì trượt, vì khi chiếu nền này chạy tiếp
        const kind = looped && keys[views.length - 1] === keys[0] ? "fade" : transition;
        paintRun(previous, leaving.ctx, at);
        paintRun(run, entering.ctx, at);
        drawLayer(leaving.canvas, layerMotion(kind, "leave", "background", k));
        drawLayer(entering.canvas, layerMotion(kind, "enter", "background", k));
      } else {
        paintRun(run, frame.ctx, at);
      }
      if (changing && many) {
        drawLayer(() => drawText((page + views.length - 1) % views.length, at - leftSince), layerMotion(transition, "leave", "text", k));
        drawLayer(() => drawText(page, local), layerMotion(transition, "enter", "text", k));
      } else if (many) {
        drawText(page, local);
      } else {
        drawOnlyText(at, local, looped);
      }

      const index = at - lead;
      await encode(at, at === 0 || index === opening || (index >= 0 && index % (VIDEO_FPS * 2) === 0));
      if (at % 5 === 4) {
        onProgress?.(Math.max(0, index + 1) / total);
        // Nhường luồng chính để thanh tiến độ và nút Huỷ còn phản hồi
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    await encoder.flush();
    await writing;
    if (keep) {
      for (let index = 0; index < kept.length * loops; index += 1) {
        await source.add(kept[(index + opening) % kept.length].clone({ timestamp: index * dt }), meta);
      }
    }
    if (failure) throw failure;
    await output.finalize();
  } catch (error) {
    if (output.state === "started" || output.state === "pending") await output.cancel().catch(() => undefined);
    throw error;
  } finally {
    if (encoder.state !== "closed") encoder.close();
    painters.forEach((painter) => painter.dispose());
    for (const item of [frame, leaving, entering]) item.canvas.width = item.canvas.height = 0;
  }
  if (!target.buffer) throw new Error("Chưa tạo được file video, hãy thử lại");
  return new Blob([target.buffer], { type: "video/mp4" });
};
