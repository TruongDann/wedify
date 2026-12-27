/**
 * Theo dõi tốc độ cuộn để thiệp không làm việc nặng trong lúc khách đang lướt:
 * lướt nhanh thì hiệu ứng xuất hiện chạy gọn lại, vụt rất nhanh thì bỏ qua; bản đồ chỉ tải khi khách dừng lại.
 */

/** "playing": hiệu ứng đầy đủ · "quick": hiệu ứng rút gọn · "done": hiện ngay */
export type RevealPhase = "playing" | "quick" | "done";

// Tốc độ tính bằng px mỗi mili giây, trung bình trong SPEED_WINDOW để một nấc lăn chuột không bị coi là lướt nhanh
const SPEED_WINDOW = 400;
/** Từ mức này hiệu ứng rút gọn */
const FAST_SCROLL = 1.6;
/** Từ mức này khách không kịp nhìn hiệu ứng */
const FLYING_SCROLL = 2.2;
/** Dưới mức này coi như đang dừng để xem (kể cả khi thiệp tự cuộn chậm) */
const SLOW_SCROLL = 0.3;
/** Phần nhìn thấy tối thiểu để bắt đầu hiện */
const VISIBLE_RATIO = 0.15;
const SETTLE_CHECK = 150;
/** Khi vụt nhanh, cách chừng này mới cho hiện thêm một cụm (ms) */
const BATCH_INTERVAL = 150;

let scroller: EventTarget | null = null;
let samples: { top: number; time: number }[] = [];
let trackers = 0;

const scrollSpeed = () => {
  const now = performance.now();
  samples = samples.filter(({ time }) => now - time < SPEED_WINDOW);
  return samples.length < 2 ? 0 : Math.abs(samples[samples.length - 1].top - samples[0].top) / SPEED_WINDOW;
};

const onScroll = ({ target }: Event) => {
  if (target !== scroller) samples = [];
  scroller = target;
  samples.push({ top: target instanceof Element ? target.scrollTop : window.scrollY, time: performance.now() });
  revealBatch();
};

/** Bắt đầu đo tốc độ cuộn; trả về hàm dừng đo. */
const trackScroll = () => {
  // capture: bắt cả khi thiệp nằm trong một khung cuộn riêng
  if (trackers++ === 0) window.addEventListener("scroll", onScroll, { capture: true, passive: true });
  return () => {
    if (--trackers === 0) window.removeEventListener("scroll", onScroll, { capture: true });
  };
};

const listeners = new Map<Element, (phase: RevealPhase) => void>();
/** Phần tử đang chờ nằm cách màn hình không quá một màn */
const nearby = new Set<Element>();
let observer: IntersectionObserver | null = null;
let nearbyObserver: IntersectionObserver | null = null;
let lastBatch = 0;

/**
 * Mỗi lần có phần tử hiện ra, trình duyệt vẽ lại cả tấm thiệp. Vụt nhanh thì cho hiện sẵn một cụm ở màn kế tiếp
 * thay vì từng phần tử ở từng khung hình.
 */
const revealBatch = () => {
  const now = performance.now();
  if (nearby.size === 0 || now - lastBatch < BATCH_INTERVAL || scrollSpeed() < FLYING_SCROLL) return;
  lastBatch = now;
  for (const node of nearby) listeners.get(node)?.("done");
};

const onNearby = (entries: IntersectionObserverEntry[]) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) nearby.add(target);
    else nearby.delete(target);
  }
};

const onIntersect = (entries: IntersectionObserverEntry[]) => {
  const speed = scrollSpeed();
  const phase = speed >= FLYING_SCROLL ? "done" : speed >= FAST_SCROLL ? "quick" : "playing";
  for (const entry of entries) {
    if (entry.isIntersecting && entry.intersectionRatio >= VISIBLE_RATIO) listeners.get(entry.target)?.(phase);
  }
};

/**
 * Báo lúc phần tử được cuộn tới, kèm kiểu hiện hợp với tốc độ cuộn: nếu lúc nào cũng chạy đầy đủ thì lướt nhanh
 * sẽ có hàng chục hiệu ứng cùng lúc, cuộn bị giật và khách chỉ thấy khoảng trống. Trả về hàm ngừng theo dõi.
 */
export const watchReveal = (node: Element, notify: (phase: RevealPhase) => void) => {
  observer ??= new IntersectionObserver(onIntersect, { threshold: VISIBLE_RATIO });
  nearbyObserver ??= new IntersectionObserver(onNearby, { rootMargin: "100% 0px" });
  const untrack = trackScroll();
  listeners.set(node, notify);
  observer.observe(node);
  nearbyObserver.observe(node);
  return () => {
    untrack();
    listeners.delete(node);
    nearby.delete(node);
    observer?.unobserve(node);
    nearbyObserver?.unobserve(node);
  };
};

/** Báo một lần khi phần tử nằm trong màn hình và khách đã dừng (hoặc cuộn rất chậm). Trả về hàm ngừng theo dõi. */
export const watchSettled = (node: Element, notify: () => void) => {
  let timer: ReturnType<typeof setInterval> | undefined;
  const untrack = trackScroll();
  const visibility = new IntersectionObserver((entries) => {
    clearInterval(timer);
    if (!entries[entries.length - 1].isIntersecting) return;
    timer = setInterval(() => {
      if (scrollSpeed() >= SLOW_SCROLL) return;
      stop();
      notify();
    }, SETTLE_CHECK);
  });
  const stop = () => {
    clearInterval(timer);
    visibility.disconnect();
  };
  visibility.observe(node);
  return () => {
    stop();
    untrack();
  };
};
