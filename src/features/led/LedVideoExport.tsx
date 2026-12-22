"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, App, Button, Modal, Progress, Segmented } from "antd";
import { Download } from "lucide-react";
import { getAnimation } from "@/features/card/components/ElementFrame";
import { errorText } from "@/features/dashboard/api";
import { LED_KIND_NOUN, type LedKind, type LedScreenData } from "./led";
import { pageViews } from "./ledPages";
import { LedStage } from "./LedStage";
import { renderTextLayer } from "./textLayer";
import {
  MAX_VIDEO_BYTES,
  VIDEO_FILE_NAME,
  VIDEO_FPS,
  VideoCancelled,
  canExportVideo,
  exportVideo,
  videoSeconds,
  videoSizes,
  type VideoQuality,
  type VideoSize,
} from "./videoExport";

// Hộp thoại tải video dạm ngõ, màn hình LED: chọn độ nét, dựng video trong trình duyệt, xem thử rồi lưu file MP4.

type Result = { url: string; bytes: number; size: VideoSize };

const megabytes = (bytes: number) => Math.max(1, Math.round(bytes / 1024 / 1024));

const fileName = (title: string, kind: LedKind) => {
  const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || VIDEO_FILE_NAME[kind]}.mp4`;
};

const saveFile = (url: string, name: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
};

const ExportBody: React.FC<{ screen: LedScreenData; kind: LedKind; onBusy: (busy: boolean) => void }> = ({ screen, kind, onBusy }) => {
  const { message } = App.useApp();
  const stage = useRef<HTMLDivElement>(null);
  const job = useRef<AbortController | null>(null);
  const [quality, setQuality] = useState<VideoQuality>("hd");
  const [support, setSupport] = useState<Partial<Record<VideoQuality, boolean>> | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = progress !== null;
  const { width, height } = screen;
  const sizes = useMemo(() => videoSizes({ width, height }), [width, height]);
  const output = sizes.find((item) => item.quality === quality) ?? sizes[0];
  const views = useMemo(() => pageViews(screen), [screen]);
  const seconds = videoSeconds(screen);
  const bytesOf = (size: VideoSize) => (size.bitrate * seconds) / 8;
  const tooLong = (size: VideoSize) => bytesOf(size) > MAX_VIDEO_BYTES;
  const elements = views.flatMap((view) => view.content.texts ?? []);
  // Những thứ có khi chiếu bằng link nhưng không vào được file: chỉ nhắc khi màn hình này có dùng
  const missing = [
    ...(screen.content.music?.tracks.length ? ["nhạc"] : []),
    ...(elements.some((element) => getAnimation(element.animation)) ? ["hiệu ứng xuất hiện của chữ"] : []),
  ];

  useEffect(() => {
    let active = true;
    void Promise.all(sizes.map(async (size) => [size.quality, await canExportVideo(size).catch(() => false)] as const)).then(
      (list) => active && setSupport(Object.fromEntries(list)),
    );
    return () => {
      active = false;
    };
  }, [sizes]);

  useEffect(() => () => job.current?.abort(), []);

  const url = result?.url;
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const run = async () => {
    const stages = Array.from(stage.current?.querySelectorAll<HTMLElement>("[data-led-stage]") ?? []);
    if (stages.length !== views.length) return;
    const controller = new AbortController();
    job.current = controller;
    setError(null);
    setResult(null);
    setProgress(0);
    onBusy(true);
    try {
      const texts: HTMLCanvasElement[] = [];
      for (const [index, element] of stages.entries()) {
        const families = Array.from(new Set((views[index].content.texts ?? []).filter((item) => item.kind === "text").map((item) => item.font)));
        texts.push(await renderTextLayer(element, families, screen, output.width, output.height));
      }
      const blob = await exportVideo({ screen, texts, size: output, signal: controller.signal, onProgress: setProgress });
      const next = { url: URL.createObjectURL(blob), bytes: blob.size, size: output };
      setResult(next);
      saveFile(next.url, fileName(screen.title, kind));
    } catch (err) {
      if (err instanceof VideoCancelled) message.info("Đã huỷ tạo video");
      else setError(errorText(err, "Chưa tạo được video, hãy thử lại"));
    } finally {
      job.current = null;
      setProgress(null);
      onBusy(false);
    }
  };

  const unsupported = support && !support.hd;
  const shrunk = output.width < width - 1 && output.height < height - 1;
  const sizeHint =
    output.quality === "uhd"
      ? "Tạo lâu hơn vài lần, chỉ cần khi màn hình là loại 4K."
      : shrunk
        ? "Màn hình này lớn hơn cỡ MP4 tối đa nên video được thu nhỏ đúng tỉ lệ, phần mềm chiếu sẽ phóng lại."
        : sizes.some(tooLong)
          ? "Video dài nên chỉ tạo được cỡ này."
          : kind === "video"
            ? "Hợp với hầu hết TV và máy chiếu."
            : "Khớp với khung hình đang chọn.";

  return (
    <>
      <p className="mt-0 mb-4 text-sm leading-5 text-ink-3">
        MP4 dài {Math.round(seconds)} giây{views.length > 1 && `, đủ ${views.length} trang`}, {VIDEO_FPS} hình/giây, không tiếng. Cuối video nối liền vào đầu nên bật
        chế độ lặp lại không thấy ngắt quãng.
        {missing.length > 0 && ` File không có ${missing.join(" và ")}; cần thì chiếu bằng link.`}
      </p>

      {unsupported ? (
        <Alert
          type="warning"
          showIcon
          title="Trình duyệt này chưa tạo được video"
          description="Hãy mở trang này bằng Chrome hoặc Edge bản mới trên máy tính."
        />
      ) : (
        <>
          {sizes.length > 1 && (
            <>
              <span className="mb-1.5 block text-[13px] font-medium text-ink-2">Độ nét</span>
              <Segmented<VideoQuality>
                block
                disabled={busy}
                value={quality}
                onChange={setQuality}
                options={sizes.map((size) => ({
                  value: size.quality,
                  label: size.label,
                  disabled: (support ? !support[size.quality] : false) || tooLong(size),
                }))}
              />
            </>
          )}
          <p className="mt-1.5 mb-4 text-xs leading-4 text-ink-3">
            {output.width}×{output.height}, tối đa khoảng {megabytes(bytesOf(output))}MB. {sizeHint}
          </p>

          {error && <Alert type="error" showIcon title={error} className="mb-4!" />}

          {busy && (
            <div className="mb-4">
              <Progress percent={Math.round(progress * 100)} />
              <p className="m-0 text-xs leading-4 text-ink-3">Đang tạo video, hãy giữ trang này mở.</p>
            </div>
          )}

          {result && (
            <div className="mb-4">
              <video src={result.url} autoPlay loop muted playsInline controls className="max-h-[45vh] w-full rounded-xl bg-ink object-contain" style={{ aspectRatio: `${result.size.width} / ${result.size.height}` }} />
              <p className="mt-1.5 mb-0 text-xs leading-4 text-ink-3">
                Đã tải về máy: {fileName(screen.title, kind)}, {result.size.width}×{result.size.height}, {megabytes(result.bytes)}MB.{" "}
                {kind === "video" ? "Chép vào USB, cắm vào TV rồi bật lặp lại." : "Gửi cho đội kỹ thuật hoặc chép vào USB, nhớ bật phát lặp lại."}
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2">
            {busy ? (
              <Button shape="round" onClick={() => job.current?.abort()}>
                Huỷ
              </Button>
            ) : (
              <>
                {result && (
                  <Button shape="round" onClick={() => saveFile(result.url, fileName(screen.title, kind))}>
                    Tải lại file
                  </Button>
                )}
                <Button type="primary" shape="round" icon={<Download size={16} />} loading={!support} onClick={() => void run()}>
                  {result ? "Tạo lại" : "Tạo video"}
                </Button>
              </>
            )}
          </div>
        </>
      )}

      {/* Lớp chữ ở đúng cỡ thiết kế, nằm ngoài màn hình để chụp vào video */}
      <div ref={stage} aria-hidden inert className="pointer-events-none fixed top-0 -left-[20000px]">
        {views.map((view, index) => (
          <LedStage key={index} screen={view} paused layer="text" style={{ width: screen.width }} />
        ))}
      </div>
    </>
  );
};

export const LedVideoExport: React.FC<{ open: boolean; screen: LedScreenData; kind: LedKind; onClose: () => void }> = ({ open, screen, kind, onClose }) => {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={kind === "video" ? "Tải video" : `Tải ${LED_KIND_NOUN[kind]} thành video`} open={open} onCancel={onClose} footer={null} destroyOnHidden width={480} closable={!busy} maskClosable={!busy} keyboard={!busy}>
      <ExportBody screen={screen} kind={kind} onBusy={setBusy} />
    </Modal>
  );
};
