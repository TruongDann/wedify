"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Button, Drawer, Input, InputNumber, Modal, Spin, Tooltip, message as antMessage } from "antd";
import { QRCodeSVG } from "qrcode.react";
import {
  CalendarCheck,
  CalendarDays,
  CalendarX,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  MapPin,
  MessageCircle,
  RotateCw,
  Send,
  Share2,
  Smartphone,
  UserCheck,
  X,
} from "lucide-react";

import { NOTO_ANIMATED_ATTRIBUTION, isNotoAnimatedSrc } from "@/constants/animatedStock";
import { editorTemplateHref, getEditorTemplate } from "@/data/editorTemplates";
import { setViewerRuntime } from "@/lib/viewerRuntime";
import { subscribeNothing, useIsClient } from "@/hooks/useIsClient";
import { IntroOverlay } from "@/features/card/components/IntroOverlay";
import { bindMusicTrim, musicVolume } from "@/features/card/utils/musicTrim";
import { PanelTabs } from "@/features/editor/panels/left/ui";
import { EmptyState, Illustration } from "@/features/dashboard/ui";
import GiftModal, { type GiftCatalogItem } from "@/features/invitation/components/GiftModal";
import { cardTailStyle } from "@/features/invitation/cardTail";
import { GiftArt, INVITATION_ICONS } from "@/features/invitation/giftArt";
import { PrivacyNote } from "@/features/legal/components/PrivacyNote";
import { MusicDisc } from "@/features/card/musicIcons";
import type { WidgetActionProps } from "@/features/card/context/ViewerContext";
import type { CanvasSettings, EditorElement, ImageElement, InvitationProfile, WidgetElement } from "@/types/editor";

const PublicCanvas = dynamic(() => import("@/features/invitation/components/PublicCanvas"), { ssr: false });

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
const DESKTOP_QUERY = "(min-width: 1024px)";
// Màu hạt hiệu ứng quà, khớp bảng màu ảnh quà 3D (hồng, san hô, kem, vàng).
const FX_COLORS = ["#FF8FAB", "#FF5C7A", "#FFD6A5", "#F9C74F", "#C4B5FD"];

type InvitationPublicData = {
  id: string;
  title: string;
  slug: string;
  templateId?: string | null;
  eventDate?: string;
  location?: string;
  profileJson?: InvitationProfile;
  contentJson?: {
    canvasSettings?: Partial<CanvasSettings>;
    elements?: EditorElement[];
  };
  /** API đã kiểm tra gói của chủ thiệp: true thì ẩn logo và chữ "Made with Wedify" */
  hideBranding?: boolean;
};

type RsvpStatusLabel = "ATTENDING" | "NOT_ATTENDING" | "PENDING";
type RsvpRecord = { status: RsvpStatusLabel; numberOfCompanions: number; note?: string | null };
type GuestLinkData = {
  id: string;
  name: string;
  honorific?: string;
  personalizedToken: string;
  invitationId?: string;
  invitation?: { slug?: string } | null;
  rsvp?: RsvpRecord | null;
};
type PublicWish = { id: string; guestName: string; message: string; giftCode?: string | null; createdAt: string };
/** Xác nhận tham dự của khách mở link chung, lưu ở trình duyệt để lần sau sửa thay vì tạo khách mới. */
type StoredRsvp = RsvpRecord & { token: string; name: string };

const timeAgo = (iso: string) => {
  const diff = Math.max(Date.now() - new Date(iso).getTime(), 0);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
};

const isRsvpElement = (element: EditorElement) => {
  const id = typeof element?.id === "string" ? element.id : "";
  const content = element?.type === "text" && typeof element.content === "string" ? element.content : "";
  // Khối RSVP trong canvas được thay bằng nút "Tham dự" của trang xuất bản.
  if (id.includes("-rsvpBox") || id.startsWith("rsvp-footer-element-")) return true;
  return content.toLowerCase().includes("rsvp");
};

const readStorage = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};
const writeStorage = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* bỏ qua: trình duyệt chặn lưu trữ */
  }
};

// Mã ngẫu nhiên của trình duyệt này, dùng để tính lượt thích (1 lượt / trình duyệt / thiệp).
const getVisitorId = () => {
  const key = "wedify:visitor-id";
  let id = readStorage<string>(key);
  if (!id || !/^[A-Za-z0-9-]{8,64}$/.test(id)) {
    id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    writeStorage(key, id);
  }
  return id;
};

const isDesktop = () => typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches;

const errorText = (data: unknown, fallback: string): string => {
  const raw = (data as { message?: unknown } | null)?.message;
  const text = Array.isArray(raw) ? raw[0] : raw;
  return typeof text === "string" && text ? text : fallback;
};

const rsvpSummary = (rsvp: RsvpRecord) =>
  rsvp.status === "ATTENDING"
    ? `Sẽ tham dự${rsvp.numberOfCompanions ? ` · ${rsvp.numberOfCompanions} người đi cùng` : ""}`
    : rsvp.status === "NOT_ATTENDING"
      ? "Không tham dự được"
      : "Chưa xác nhận";

/** Nút tròn ở cột tiện ích bên cạnh thiệp. */
function ActionButton({
  label,
  icon,
  onClick,
  active,
  badge,
  showLabel = true,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  badge?: number;
  showLabel?: boolean;
}) {
  return (
    <Tooltip title={label} placement="left">
      <button type="button" onClick={onClick} aria-label={label} className="group flex flex-col items-center gap-1">
        <span
          className={`relative flex h-11 w-11 items-center justify-center rounded-full border shadow-sm transition-colors ${
            active
              ? "border-primary bg-primary-soft text-link"
              : "border-line bg-white text-ink group-hover:border-line-strong group-hover:bg-surface-muted"
          }`}
        >
          {icon}
          {badge ? (
            <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-white">
              {badge > 99 ? "99+" : badge}
            </span>
          ) : null}
        </span>
        {showLabel ? (
          <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-[11px] font-medium leading-none text-ink-2 lg:bg-transparent lg:px-0">
            {label}
          </span>
        ) : null}
      </button>
    </Tooltip>
  );
}

export default function PublicInvitationPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get("g");
  const slug = params?.slug ?? "";

  const [invitation, setInvitation] = useState<InvitationPublicData | null>(null);
  const [guestLink, setGuestLink] = useState<GuestLinkData | null>(null);
  const [wishes, setWishes] = useState<PublicWish[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(slug !== "");
  const [networkError, setNetworkError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Đổi thiệp hoặc bấm "Thử lại": đặt lại trạng thái tải ngay khi render, effect bên dưới chỉ việc gọi API.
  const loadKey = `${slug}|${reloadKey}`;
  const [loadingFor, setLoadingFor] = useState(loadKey);
  if (loadingFor !== loadKey) {
    setLoadingFor(loadKey);
    setLoading(slug !== "");
    setError(null);
  }

  const [sideTab, setSideTab] = useState<"wishes" | "phone">("wishes");
  const [wishName, setWishName] = useState("");
  const [wishText, setWishText] = useState("");
  const [sendingWish, setSendingWish] = useState(false);

  const [modal, setModal] = useState<null | "rsvp" | "gift" | "share" | "wishes">(null);
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatusLabel>("ATTENDING");
  const [rsvpCompanions, setRsvpCompanions] = useState(0);
  const [rsvpNote, setRsvpNote] = useState("");
  const [sendingRsvp, setSendingRsvp] = useState(false);
  const [rsvpDone, setRsvpDone] = useState<RsvpRecord | null>(null);
  const [storedRsvp, setStoredRsvp] = useState<StoredRsvp | null>(null);

  const [catalog, setCatalog] = useState<{ gifts: GiftCatalogItem[]; packages: number[]; buyRateVnd: number } | null>(null);
  const [giftFx, setGiftFx] = useState<{ gift: GiftCatalogItem; sender: string; key: number } | null>(null);
  const giftFxTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [giftInitial, setGiftInitial] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState(false);
  const [likePop, setLikePop] = useState(0);
  const [flyingHearts, setFlyingHearts] = useState<Array<{ id: number; left: number; size: number; drift: number; duration: number }>>([]);
  const [bubbleIndex, setBubbleIndex] = useState(0);
  const [toolbarOpen, setToolbarOpen] = useState(true);
  const hideBranding = invitation?.hideBranding === true;
  const heartSeq = useRef(0);
  const [coverOpen, setCoverOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  // Chỉ có ở trình duyệt: server và lúc hydrate trả về "" như trước.
  const origin = useSyncExternalStore(
    subscribeNothing,
    () => window.location.origin,
    () => "",
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicOn, setMusicOn] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const [scrollInfo, setScrollInfo] = useState({ top: 0, height: 900 });
  const scrollRaf = useRef<number | null>(null);

  // Chỉ dùng token khách khi link hợp lệ và đúng thiệp này; token sai/thiệp khác thì coi như link chung.
  const guestToken = guestLink ? guestLink.personalizedToken : null;

  const handleScroll = () => {
    if (scrollRaf.current !== null) return;
    scrollRaf.current = requestAnimationFrame(() => {
      scrollRaf.current = null;
      const node = scrollRef.current;
      if (node) setScrollInfo({ top: node.scrollTop, height: node.clientHeight });
    });
  };

  const [msgApi, msgHolder] = antMessage.useMessage();

  // Trả về null khi lỗi mạng/máy chủ để giữ nguyên danh sách đang hiển thị (không xoá trắng lời chúc).
  const fetchWishes = useCallback(async (s: string): Promise<PublicWish[] | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/invitations/by-slug/${s}/wishes`);
      const data = await response.json().catch(() => null);
      return response.ok && Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  }, []);
  const refreshWishes = useCallback(async () => {
    const list = await fetchWishes(slug);
    if (list) setWishes(list);
  }, [fetchWishes, slug]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/hearts/catalog`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data && setCatalog(data))
      .catch(() => undefined);
  }, []);

  // Làm mới lời chúc/quà tặng định kỳ để thấy người khác vừa gửi.
  useEffect(() => {
    if (!slug) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refreshWishes();
    }, 20000);
    return () => clearInterval(timer);
  }, [slug, refreshWishes]);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      let redirecting = false;
      try {
        const [res, wishList] = await Promise.all([fetch(`${API_BASE_URL}/invitations/by-slug/${slug}`), fetchWishes(slug)]);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(errorText(data, "Không thể tải thiệp"));
        // Chủ thiệp đã đổi đường dẫn: link cũ chuyển sang đường dẫn mới, giữ ?g= của khách
        if (typeof data.slug === "string" && data.slug !== slug) {
          const path = window.location.pathname.replace(/[^/]+\/?$/, encodeURIComponent(data.slug));
          redirecting = true;
          router.replace(`${path}${window.location.search}${window.location.hash}`);
          return;
        }
        setInvitation(data);
        if (wishList) setWishes(wishList);
      } catch (err) {
        // fetch() ném TypeError khi mất mạng / máy chủ không phản hồi: báo lỗi dễ hiểu và cho thử lại.
        setNetworkError(err instanceof TypeError);
        setError(err instanceof TypeError ? "Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại." : err instanceof Error ? err.message : "Không thể mở thiệp");
      } finally {
        if (!redirecting) setLoading(false);
      }
    })();
  }, [slug, fetchWishes, reloadKey, router]);

  useEffect(() => {
    if (!tokenParam || !slug) return;
    fetch(`${API_BASE_URL}/guest-links/${tokenParam}`)
      .then(async (res) => {
        const data: GuestLinkData | null = await res.json().catch(() => null);
        if (!res.ok || !data) return;
        // Link cá nhân của thiệp khác (dán nhầm token) thì bỏ qua để không gửi lời chúc/xác nhận nhầm thiệp.
        if (data.invitation?.slug && data.invitation.slug !== slug) return;
        setGuestLink(data);
        setRsvpName(data.name || "");
        if (data.rsvp && data.rsvp.status !== "PENDING") {
          setRsvpDone(data.rsvp);
          setRsvpStatus(data.rsvp.status);
          setRsvpCompanions(data.rsvp.numberOfCompanions ?? 0);
          setRsvpNote(data.rsvp.note ?? "");
        }
      })
      .catch(() => undefined);
  }, [tokenParam, slug]);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const sync = () => setMobileView(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Mobile: lời chúc mới nhất hiện luân phiên dạng bong bóng trên thanh dưới.
  useEffect(() => {
    if (wishes.length < 2) return;
    const timer = setInterval(() => setBubbleIndex((i) => i + 1), 4500);
    return () => clearInterval(timer);
  }, [wishes.length]);

  // Khách mở link chung đã từng xác nhận: điền lại form từ bản lưu (link cá nhân ưu tiên dữ liệu từ máy chủ).
  const applyStoredRsvp = (saved: StoredRsvp) => {
    setStoredRsvp(saved);
    if (guestLink) return;
    setRsvpDone(saved);
    setRsvpName(saved.name);
    setRsvpStatus(saved.status);
    setRsvpCompanions(saved.numberOfCompanions ?? 0);
    setRsvpNote(saved.note ?? "");
  };

  // Dữ liệu lưu ở trình duyệt: lượt thích, tên đã nhập, xác nhận tham dự qua link chung.
  // Đọc một lần cho mỗi thiệp, ngay lần render đầu tiên sau khi hydrate (server không có localStorage).
  const isClient = useIsClient();
  const [storageReadFor, setStorageReadFor] = useState<string | null>(null);
  if (isClient && slug && storageReadFor !== slug) {
    setStorageReadFor(slug);
    setLiked(readStorage<boolean>(`wedify:liked:${slug}`) === true);
    const savedName = readStorage<string>("wedify:guest-name");
    if (savedName) setWishName(savedName);
    const saved = readStorage<StoredRsvp>(`wedify:rsvp:${slug}`);
    if (saved?.token) applyStoredRsvp(saved);
  }

  // Chùm tim bay lên trong khung thiệp (thích thiệp, quà loại "hearts").
  const shootHearts = () => {
    const batch = Array.from({ length: 7 }, (_, i) => {
      heartSeq.current += 1;
      return {
        id: heartSeq.current,
        left: 52 + Math.random() * 30,
        size: 18 + Math.round(Math.random() * 16),
        drift: Math.round((Math.random() - 0.5) * 120),
        duration: 1.6 + Math.random() * 1.2 + i * 0.05,
      };
    });
    setFlyingHearts((prev) => [...prev.slice(-28), ...batch]);
    const ids = new Set(batch.map((h) => h.id));
    setTimeout(() => setFlyingHearts((prev) => prev.filter((h) => !ids.has(h.id))), 3200);
  };

  // Lượt thích lưu trên máy chủ: mỗi trình duyệt có một visitorId ngẫu nhiên, tính 1 lượt / thiệp.
  const postLike = useCallback(
    async (next: boolean) => {
      const response = await fetch(`${API_BASE_URL}/invitations/by-slug/${slug}/likes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: getVisitorId(), liked: next }),
      });
      if (!response.ok) throw new Error("like failed");
      return (await response.json()) as { count: number; liked: boolean };
    },
    [slug],
  );

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/invitations/by-slug/${slug}/likes?visitorId=${encodeURIComponent(getVisitorId())}`);
        if (!response.ok) return;
        let data = (await response.json()) as { count: number; liked: boolean };
        // Lượt thích cũ chỉ lưu ở trình duyệt (trước khi có API): đồng bộ lên máy chủ một lần.
        if (!data.liked && readStorage<boolean>(`wedify:liked:${slug}`) === true) data = await postLike(true);
        if (cancelled) return;
        setLikeCount(data.count);
        setLiked(data.liked);
        writeStorage(`wedify:liked:${slug}`, data.liked);
      } catch {
        /* giữ trạng thái lưu ở trình duyệt */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, postLike]);

  const toggleLike = async () => {
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => Math.max(0, c + (next ? 1 : -1)));
    writeStorage(`wedify:liked:${slug}`, next);
    if (next) {
      setLikePop((n) => n + 1);
      shootHearts();
    }
    try {
      const data = await postLike(next);
      setLikeCount(data.count);
      setLiked(data.liked);
      writeStorage(`wedify:liked:${slug}`, data.liked);
    } catch {
      setLiked(!next);
      setLikeCount((c) => Math.max(0, c + (next ? -1 : 1)));
      writeStorage(`wedify:liked:${slug}`, !next);
      msgApi.error("Không thể lưu lượt thích, hãy thử lại");
    }
  };

  const profile = useMemo<InvitationProfile>(() => (invitation?.profileJson && typeof invitation.profileJson === "object" ? invitation.profileJson : {}), [invitation]);
  const viewerData = useMemo(
    () => ({ slug, guestToken, guestName: guestLink?.name ?? "", title: invitation?.title ?? "", apiBase: API_BASE_URL, profile }),
    [slug, guestToken, guestLink?.name, invitation?.title, profile],
  );
  // Cho các tiện ích gốc của editor (form tham dự...) biết đang ở thiệp nào để gửi về API
  useEffect(() => {
    if (!slug) return;
    setViewerRuntime({ slug, guestToken, guestName: guestLink?.name ?? "", apiBase: API_BASE_URL });
    return () => setViewerRuntime(null);
  }, [slug, guestToken, guestLink?.name]);

  useEffect(() => {
    if (invitation?.title) document.title = `${invitation.title} | Wedify`;
  }, [invitation?.title]);

  const canvasSettings = useMemo<Partial<CanvasSettings>>(
    () => ({ width: 600, height: 3200, backgroundColor: "#ffffff", ...(invitation?.contentJson?.canvasSettings ?? {}) }),
    [invitation],
  );
  const elements = useMemo(() => {
    const raw = Array.isArray(invitation?.contentJson?.elements) ? invitation!.contentJson!.elements! : [];
    return raw.filter((el) => el && !isRsvpElement(el));
  }, [invitation]);

  // Tài khoản nhận quà mừng: ưu tiên hồ sơ thiệp (form "Dùng mẫu này" / Hồ sơ cưới); nếu chưa có thì lấy từ
  // tiện ích "Quà mừng QR" mà chủ thiệp đã thêm trong editor.
  const giftProfile = useMemo(() => {
    if (profile.accountNumber) return profile;
    const widget = elements.find((el): el is WidgetElement => el.type === "widget" && el.widget === "giftQr");
    const gift = widget?.gift;
    return gift?.accountNumber ? { ...profile, bankName: gift.bankCode, accountNumber: gift.accountNumber, accountHolder: gift.accountName } : profile;
  }, [profile, elements]);

  // Đo bề rộng khung để scale canvas vừa khít, giữ nguyên tỉ lệ như editor.
  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const update = () => {
      setFrameWidth(node.clientWidth);
      setScrollInfo((prev) => ({ ...prev, height: node.clientHeight }));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [invitation, loading]);

  // Nhạc nền: trình duyệt chặn autoplay nên thử phát ở lần tương tác đầu tiên.
  const musicSrc: string | undefined = canvasSettings.backgroundMusic?.src;
  const musicStart: number | undefined = canvasSettings.backgroundMusic?.startTime;
  const musicEnd: number | undefined = canvasSettings.backgroundMusic?.endTime;
  const musicLevel = musicVolume(canvasSettings.backgroundMusic);
  const musicAutoPlay = canvasSettings.backgroundMusic?.autoPlay !== false;
  useEffect(() => {
    if (!musicSrc) return;
    const audio = new Audio(musicSrc);
    audio.loop = true;
    audio.volume = musicLevel;
    audioRef.current = audio;
    const unbindTrim = bindMusicTrim(audio, { startTime: musicStart, endTime: musicEnd });

    const start = () => {
      audio.play().then(() => setMusicOn(true)).catch(() => undefined);
      window.removeEventListener("pointerdown", start);
    };
    if (musicAutoPlay) {
      audio.play().then(() => setMusicOn(true)).catch(() => window.addEventListener("pointerdown", start, { once: true }));
    }
    return () => {
      unbindTrim();
      window.removeEventListener("pointerdown", start);
      audio.pause();
      audioRef.current = null;
    };
  }, [musicSrc, musicStart, musicEnd, musicLevel, musicAutoPlay]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicOn) {
      audio.pause();
      setMusicOn(false);
    } else {
      audio.play().then(() => setMusicOn(true)).catch(() => undefined);
    }
  };

  const scrollFrame = (dir: 1 | -1) => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollBy({ top: dir * node.clientHeight * 0.8, behavior: "smooth" });
  };

  // Bấm "Mở thiệp" là thao tác của người dùng nên trình duyệt cho phép phát nhạc nền ngay
  // (trừ khi chủ thiệp đã tắt tự phát nhạc trong editor).
  const handleCoverOpen = () => {
    if (!musicAutoPlay) return;
    audioRef.current?.play().then(() => setMusicOn(true)).catch(() => undefined);
  };

  // Hiệu ứng quà: ảnh quà phóng to giữa màn hình + hạt theo animationType, kèm thẻ "ai vừa tặng gì".
  const playGiftFx = (gift: GiftCatalogItem, sender: string) => {
    if (giftFxTimer.current) clearTimeout(giftFxTimer.current);
    setGiftFx({ gift, sender, key: Date.now() });
    if ((gift.animationType ?? "hearts") === "hearts") shootHearts();
    giftFxTimer.current = setTimeout(() => setGiftFx(null), 3400);
  };

  const openGift = (code: string | null) => {
    setGiftInitial(code);
    setModal("gift");
    const gift = code ? catalog?.gifts.find((g) => g.code === code) : null;
    if (gift) playGiftFx(gift, "Bạn");
  };

  const handleGiftSent = async (gift: GiftCatalogItem) => {
    playGiftFx(gift, (guestLink?.name || wishName).trim() || "Bạn");
    await refreshWishes();
  };

  const guestDisplayName = guestLink ? [guestLink.honorific, guestLink.name].filter(Boolean).join(" ") : "";

  const submitWish = async () => {
    const text = wishText.trim();
    const name = (guestLink?.name || wishName).trim();
    if (!name) return msgApi.warning("Hãy nhập tên của bạn");
    if (!text) return msgApi.warning("Hãy nhập lời chúc");

    setSendingWish(true);
    try {
      const res = guestToken
        ? await fetch(`${API_BASE_URL}/guest-links/${guestToken}/wishes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text }),
          })
        : await fetch(`${API_BASE_URL}/invitations/by-slug/${slug}/wishes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ guestName: name, message: text }),
          });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errorText(data, "Không thể gửi lời chúc"));
      if (!guestToken) writeStorage("wedify:guest-name", name);
      setWishText("");
      await refreshWishes();
      msgApi.success("Đã gửi lời chúc, cảm ơn bạn!");
    } catch (err) {
      msgApi.error(err instanceof Error ? err.message : "Không thể gửi lời chúc");
    } finally {
      setSendingWish(false);
    }
  };

  const submitRsvp = async () => {
    const name = (guestLink?.name || rsvpName).trim();
    if (!name) return msgApi.warning("Hãy nhập tên của bạn");

    setSendingRsvp(true);
    try {
      const record: RsvpRecord = {
        status: rsvpStatus,
        numberOfCompanions: rsvpStatus === "ATTENDING" ? Number(rsvpCompanions) || 0 : 0,
        note: rsvpNote.trim() || undefined,
      };
      // Link cá nhân, hoặc khách link chung đã xác nhận trước đó: cập nhật đúng bản ghi cũ.
      const token = guestToken || storedRsvp?.token;
      const res = token
        ? await fetch(`${API_BASE_URL}/guest-links/${token}/rsvp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(record),
          })
        : await fetch(`${API_BASE_URL}/invitations/by-slug/${slug}/rsvp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...record, name }),
          });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errorText(data, "Không thể gửi xác nhận"));

      setRsvpDone(record);
      if (!guestToken) {
        const savedToken: string | undefined = token || data.guestToken;
        if (savedToken) {
          const next: StoredRsvp = { ...record, token: savedToken, name };
          writeStorage(`wedify:rsvp:${slug}`, next);
          applyStoredRsvp(next);
        }
        writeStorage("wedify:guest-name", name);
      }
      msgApi.success(`Cảm ơn ${name}! Chúng tôi đã ghi nhận xác nhận của bạn.`);
      setModal(null);
    } catch (err) {
      msgApi.error(err instanceof Error ? err.message : "Không thể gửi xác nhận");
    } finally {
      setSendingRsvp(false);
    }
  };

  const copy = async (text: string, okText = "Đã sao chép") => {
    try {
      await navigator.clipboard.writeText(text);
      msgApi.success(okText);
    } catch {
      msgApi.error("Không thể sao chép, hãy chọn và sao chép thủ công");
    }
  };

  // Link chia sẻ luôn là link chung (không kèm token cá nhân của khách đang xem).
  const shareUrl = origin && slug ? `${origin}/invitation/${slug}` : "";
  // "Xem trên điện thoại" giữ token để khách vẫn được chào đúng tên trên điện thoại.
  const phoneUrl = shareUrl && guestToken ? `${shareUrl}?g=${encodeURIComponent(guestToken)}` : shareUrl;

  const share = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: invitation?.title, url: shareUrl });
        return;
      } catch (err) {
        // Người dùng tự huỷ bảng chia sẻ thì thôi; lỗi khác mới mở hộp chia sẻ của trang.
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    setModal("share");
  };

  const openWishes = () => (isDesktop() ? setSideTab("wishes") : setModal("wishes"));

  // ---- Nút tiện ích đặt trong thiệp (do chủ thiệp thêm ở editor) ----
  const downloadReminder = () => {
    const rawDate = profile.weddingDate || invitation?.eventDate;
    if (!rawDate) return msgApi.warning("Thiệp chưa có ngày tổ chức");
    const day = new Date(rawDate);
    if (Number.isNaN(day.getTime())) return msgApi.warning("Ngày tổ chức trên thiệp không hợp lệ");
    const [hh, mm] = String(profile.weddingTime || "09:00").split(":").map((n) => Number(n) || 0);
    const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hh, mm);
    const end = new Date(start.getTime() + 3 * 3600 * 1000);
    const stamp = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`;
    const clean = (value: unknown) => String(value ?? "").replace(/[;,\\]/g, " ").replace(/\s+/g, " ");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedify//VI", "BEGIN:VEVENT",
      `UID:${slug}@wedify`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${clean(invitation?.title)}`, `LOCATION:${clean([profile.location, profile.address].filter(Boolean).join(" - "))}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "thiep-moi.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const mapTarget = (fallback?: unknown) => {
    const query = [profile.location, profile.address].filter(Boolean).join(", ");
    return profile.mapUrl || (typeof fallback === "string" && fallback) || (query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : "");
  };

  const handleWidgetAction = (action: string, props: WidgetActionProps) => {
    switch (action) {
      case "rsvp":
        return setModal("rsvp");
      case "gift":
        return setModal("gift");
      case "wishes":
        return openWishes();
      case "share":
        return void share();
      case "reminder":
        return downloadReminder();
      case "map": {
        const target = mapTarget(props.value);
        return target ? void window.open(target, "_blank", "noopener,noreferrer") : msgApi.info("Chủ thiệp chưa cập nhật địa điểm");
      }
      case "call":
        return props.value ? void (window.location.href = `tel:${String(props.value).replace(/[^\d+]/g, "")}`) : msgApi.info("Chủ thiệp chưa cập nhật số điện thoại");
      case "link":
        return /^https?:\/\//i.test(String(props.value ?? "")) ? void window.open(String(props.value), "_blank", "noopener,noreferrer") : undefined;
      default:
        return undefined;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-subtle">
        <Spin size="large" />
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-subtle px-4">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white">
          <EmptyState
            illustration={networkError ? "error-offline" : "invitation-unavailable"}
            title={networkError ? "Mất kết nối" : "Thiệp không khả dụng"}
            description={error || "Thiệp này chưa được công bố hoặc liên kết đã hết hạn. Hãy hỏi lại người gửi để nhận liên kết mới."}
            action={
              networkError ? (
                <Button type="primary" shape="round" icon={<RotateCw size={14} />} onClick={() => setReloadKey((k) => k + 1)}>
                  Thử lại
                </Button>
              ) : (
                <Button type="primary" shape="round" href="/">
                  Về trang chủ
                </Button>
              )
            }
          />
        </div>
      </div>
    );
  }

  const eventDate = profile.weddingDate || invitation.eventDate;
  const eventDay = eventDate ? new Date(eventDate) : null;
  const validDay = eventDay && !Number.isNaN(eventDay.getTime()) ? eventDay : null;
  const eventDateLong = validDay
    ? validDay.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "";
  const eventTimeText = typeof profile.weddingTime === "string" && profile.weddingTime ? profile.weddingTime : "";
  const location = profile.location || (invitation.location && invitation.location !== "Chưa cập nhật" ? invitation.location : "");
  const address = typeof profile.address === "string" ? profile.address : "";
  const coverImage: string | undefined =
    profile.cover?.image ||
    elements.find((el): el is ImageElement => el.type === "image" && Number(el.size?.width) >= 500 && typeof el.src === "string")?.src;
  // Ảnh ở thẻ thông tin: ảnh xem trước -> ảnh bìa -> ảnh minh hoạ.
  const previewImage: string | undefined = profile.previewImage || profile.thumbnail || coverImage;
  const mapHref = location || address || profile.mapUrl ? mapTarget() : "";
  // "Dùng mẫu này": về đúng mẫu nếu thiệp tạo từ mẫu có sẵn, không thì mở thư viện mẫu.
  const templateId: string | undefined = [profile.templateId, invitation.templateId].find((id): id is string => typeof id === "string" && Boolean(getEditorTemplate(id)));
  const templateHref = templateId ? editorTemplateHref(templateId) : "/templates";

  // Hộp lời chúc nổi (mobile): tối đa 3 lời chúc gần nhất, xoay vòng trong 10 lời chúc mới nhất.
  const bubbleWishes = (() => {
    const pool = wishes.slice(0, 10);
    if (!pool.length) return [];
    const n = Math.min(3, pool.length);
    return Array.from({ length: n }, (_, i) => pool[(bubbleIndex + i) % pool.length]).reverse();
  })();
  const giftOf = (code?: string | null) => (code ? (catalog?.gifts.find((g) => g.code === code) ?? { code, emoji: "", name: "quà" }) : null);

  const renderActions = () => (
    <div className="flex flex-col items-center gap-3">
      <ActionButton
        label={liked ? "Đã thích" : "Thích"}
        badge={likeCount}
        icon={<Heart size={20} fill={liked ? "currentColor" : "none"} />}
        active={liked}
        onClick={toggleLike}
      />
      <ActionButton label="Lời chúc" icon={<MessageCircle size={20} />} badge={wishes.length} onClick={openWishes} />
      <ActionButton label="Quà mừng" icon={<Gift size={20} />} onClick={() => openGift(null)} />
      <ActionButton
        label={rsvpDone ? "Đã xác nhận" : "Tham dự"}
        icon={<UserCheck size={20} />}
        active={Boolean(rsvpDone)}
        onClick={() => setModal("rsvp")}
      />
      <ActionButton label="Chia sẻ" icon={<Share2 size={20} />} onClick={share} />
      <ActionButton label="Điện thoại" icon={<Smartphone size={20} />} active={sideTab === "phone"} onClick={() => setSideTab("phone")} />
    </div>
  );

  const WishList = (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      {wishes.length === 0 ? (
        <EmptyState
          illustration="empty-wishes"
          title="Chưa có lời chúc nào"
          description="Hãy là người đầu tiên gửi lời chúc."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {wishes.map((wish) => {
            const gift = wish.giftCode ? catalog?.gifts.find((g) => g.code === wish.giftCode) : null;
            return (
              <div key={wish.id} className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-link">
                  {wish.guestName.trim().charAt(0).toUpperCase() || "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="truncate text-sm font-semibold text-ink">{wish.guestName}</span>
                    <span className="shrink-0 text-xs text-ink-4">{timeAgo(wish.createdAt)}</span>
                  </div>
                  {wish.giftCode ? (
                    <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-link">
                      {gift?.emoji ? <span className="text-sm leading-none">{gift.emoji}</span> : <Gift size={12} />}
                      {gift?.name ?? "Quà tặng"}
                    </div>
                  ) : null}
                  <p className="mb-0 mt-0.5 whitespace-pre-wrap break-words text-sm text-ink-2">{wish.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const WishForm = (
    <div className="flex flex-col gap-2 border-t border-line p-3">
      {!guestLink ? (
        <Input value={wishName} onChange={(e) => setWishName(e.target.value)} maxLength={80} placeholder="Tên của bạn" aria-label="Tên của bạn" />
      ) : (
        <div className="px-1 text-xs text-ink-3">
          Gửi với tên <span className="font-semibold text-ink-2">{guestDisplayName}</span>
        </div>
      )}
      <div className="flex items-end gap-2">
        <Input.TextArea
          value={wishText}
          onChange={(e) => setWishText(e.target.value)}
          onPressEnter={(e) => {
            if (e.shiftKey) return;
            e.preventDefault();
            if (!sendingWish) void submitWish();
          }}
          autoSize={{ minRows: 1, maxRows: 4 }}
          maxLength={1000}
          placeholder="Viết lời chúc… (Shift+Enter để xuống dòng)"
          aria-label="Lời chúc"
        />
        <Tooltip title="Gửi lời chúc (Enter)">
          <Button type="primary" shape="circle" icon={<Send size={16} />} loading={sendingWish} onClick={submitWish} aria-label="Gửi lời chúc" />
        </Tooltip>
      </div>
      <PrivacyNote className="px-1 text-xs leading-4 text-ink-3">Tên và lời chúc có thể hiện trên thiệp, được xử lý theo</PrivacyNote>
    </div>
  );

  const PhoneQr = (
    <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
      <Illustration name="scan-phone" size={96} />
      <div>
        <div className="text-[15px] font-semibold leading-[22px] text-ink">Xem thiệp trên điện thoại</div>
        <p className="mb-0 mt-1 text-sm leading-5 text-ink-3">Mở camera trên điện thoại và quét mã bên dưới.</p>
      </div>
      {phoneUrl ? (
        <div className="rounded-2xl border border-line bg-white p-4">
          <QRCodeSVG value={phoneUrl} size={176} />
        </div>
      ) : null}
      <Button shape="round" icon={<Copy size={14} />} onClick={() => copy(phoneUrl, "Đã sao chép liên kết")} disabled={!phoneUrl}>
        Sao chép liên kết
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-subtle text-ink lg:h-screen lg:overflow-hidden">
      {msgHolder}
      {!coverOpen && canvasSettings.intro ? (
        // Thiệp đã cấu hình màn hình mở đầu (phong bì / rèm) trong editor: dùng đúng cấu hình đó
        <IntroOverlay
          intro={canvasSettings.intro}
          elements={elements}
          onDone={() => {
            handleCoverOpen();
            setCoverOpen(true);
          }}
        />
      ) : null}
      {elements.some((el) => "src" in el && isNotoAnimatedSrc(typeof el.src === "string" ? el.src : undefined)) ? (
        <div className="pointer-events-none fixed bottom-1 left-1/2 z-10 -translate-x-1/2 text-[10px] text-ink-4">{NOTO_ANIMATED_ATTRIBUTION}</div>
      ) : null}
      <style>{`
        @keyframes wedifySpin { to { transform: rotate(360deg); } }
        @keyframes wedifyHeart { 0% { transform: translate(0, 0) scale(.4); opacity: 0; } 12% { opacity: 1; transform: translate(0, -20px) scale(1); } 100% { transform: translate(var(--drift), -70vh) scale(1.2); opacity: 0; } }
        @keyframes wedifyBubble { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes wedifyLikePop { 0% { transform: scale(1); } 35% { transform: scale(1.35) rotate(-12deg); } 70% { transform: scale(.92); } 100% { transform: scale(1); } }
        @keyframes wedifyGiftPop { 0% { transform: scale(.2) translateY(40px); opacity: 0; } 18% { transform: scale(1.12); opacity: 1; } 28% { transform: scale(1); } 78% { transform: scale(1) translateY(0); opacity: 1; } 100% { transform: scale(.85) translateY(-60px); opacity: 0; } }
        @keyframes wedifyGiftGlow { 0% { opacity: 0; transform: scale(.4); } 25% { opacity: .9; transform: scale(1); } 80% { opacity: .6; } 100% { opacity: 0; transform: scale(1.3); } }
        @keyframes wedifyConfetti { 0% { transform: translate(0, -10vh) rotate(0); opacity: 1; } 100% { transform: translate(var(--drift), 105vh) rotate(var(--spin)); opacity: .9; } }
        @keyframes wedifySpark { 0% { transform: rotate(var(--a)) translateX(0) scale(1); opacity: 1; } 100% { transform: rotate(var(--a)) translateX(var(--r)) scale(.3); opacity: 0; } }
        @keyframes wedifyChip { 0% { transform: translateX(-120%); opacity: 0; } 12% { transform: translateX(0); opacity: 1; } 85% { opacity: 1; } 100% { opacity: 0; } }
      `}</style>

      <div className="mx-auto flex min-h-screen w-full max-w-[1920px] lg:h-screen">
        {/* Cột trái: thông tin thiệp (chỉ desktop rộng) */}
        <aside className="hidden w-[300px] shrink-0 flex-col border-r border-line bg-white xl:flex">
          {!hideBranding && (
            <div className="flex h-16 shrink-0 items-center border-b border-line-subtle px-5">
              <Link href="/" aria-label="Wedify – Trang chủ">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/images/brand/logo-web.png" alt="Wedify" className="h-8 w-auto" />
              </Link>
            </div>
          )}

          <div className="flex-1 flex flex-col gap-3 overflow-y-auto p-4">
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="flex items-center justify-center bg-surface-muted" style={{ aspectRatio: "4 / 3" }}>
                {previewImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewImage} alt={invitation.title} className="h-full w-full object-cover" />
                ) : (
                  <Illustration name="empty-invitations" size={112} />
                )}
              </div>
              <div className="flex flex-col gap-2 p-4">
                <h1 className="mb-0 text-base font-semibold leading-6 text-ink">{invitation.title}</h1>
                {eventDateLong ? (
                  <div className="flex items-start gap-2 text-sm text-ink-3">
                    <CalendarDays size={16} className="mt-0.5 shrink-0" />
                    <span className="first-letter:uppercase">
                      {eventTimeText ? `${eventTimeText} · ` : ""}
                      {eventDateLong}
                    </span>
                  </div>
                ) : null}
                {location || address ? (
                  <div className="flex items-start gap-2 text-sm text-ink-3">
                    <MapPin size={16} className="mt-0.5 shrink-0" />
                    <span>{[location, address].filter(Boolean).join(" – ")}</span>
                  </div>
                ) : null}
                {mapHref ? (
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-link transition-colors hover:text-primary-dark"
                  >
                    Xem bản đồ <ExternalLink size={14} />
                  </a>
                ) : null}
              </div>
            </div>

            {guestLink ? (
              <div className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-ink-2">
                Xin chào <span className="font-semibold text-link">{guestDisplayName}</span>! Thiệp này dành riêng cho bạn.
              </div>
            ) : null}

            {rsvpDone ? (
              <button
                type="button"
                onClick={() => setModal("rsvp")}
                className="flex w-full items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-left transition-colors hover:bg-surface-subtle"
              >
                <CalendarCheck size={18} className="shrink-0 text-link" />
                <span className="min-w-0">
                  <span className="block text-[13px] leading-5 text-ink-3">Xác nhận của bạn</span>
                  <span className="block truncate text-sm font-semibold text-ink">{rsvpSummary(rsvpDone)}</span>
                </span>
              </button>
            ) : null}

            <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-subtle p-4">
              <Illustration name="template-library" size={56} />
              <div className="min-w-0">
                <p className="mb-2 text-sm leading-5 text-ink-2">Thích mẫu này? Tạo thiệp của riêng bạn chỉ trong vài phút.</p>
                <Button type="primary" size="small" shape="round" href={templateHref}>
                  Dùng mẫu này
                </Button>
              </div>
            </div>
          </div>

          {!hideBranding && <p className="mb-0 shrink-0 px-5 py-4 text-xs text-ink-4">© {new Date().getFullYear()} Wedify</p>}
        </aside>

        {/* Giữa: một khung duy nhất, cuộn bên trong */}
        <main className="relative flex min-w-0 flex-1 items-center justify-center bg-white lg:bg-canvas">
          <div className="relative flex h-[100dvh] w-full max-w-[500px] items-center justify-center lg:h-full lg:py-4">
            <div ref={frameRef} className="relative h-full w-full overflow-hidden bg-white lg:rounded-2xl lg:border lg:border-line lg:shadow-lg">
              <div ref={scrollRef} onScroll={handleScroll} className="scrollbar-hide h-full w-full overflow-y-auto overflow-x-hidden">
                {elements.length === 0 ? (
                  <div className="flex h-full items-center justify-center p-8">
                    <EmptyState illustration="empty-invitations" title="Thiệp chưa có nội dung" description="Chủ thiệp đang hoàn thiện thiệp, hãy quay lại sau nhé." />
                  </div>
                ) : (
                  <PublicCanvas
                    elements={elements}
                    canvasSettings={canvasSettings}
                    displayWidth={frameWidth}
                    scrollTop={scrollInfo.top}
                    viewportHeight={scrollInfo.height}
                    onAction={handleWidgetAction}
                    viewerData={viewerData}
                    placeholders={{ guest: guestDisplayName || profile.guestDefault || "Quý khách" }}
                  />
                )}
                {/* Chừa chỗ cho thanh tương tác mobile để không che phần cuối thiệp */}
                <div className="h-24 lg:hidden" style={elements.length ? cardTailStyle(canvasSettings, frameWidth) : undefined} aria-hidden />
              </div>

              {/* Nút nhạc góc trên phải – giống icon nhạc trên canvas editor (icon + màu chủ thiệp chọn) */}
              <div className="absolute right-3 top-3 z-10 flex flex-col items-center gap-2">
                {musicSrc ? (
                  <MusicDisc
                    iconType={canvasSettings.backgroundMusic?.icon}
                    iconColor={canvasSettings.backgroundMusic?.iconColor}
                    playing={musicOn}
                    onClick={toggleMusic}
                  />
                ) : null}
                <div className={`flex flex-col gap-2 transition-opacity duration-300 lg:hidden ${toolbarOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}>
                  <button
                    type="button"
                    onClick={() => setModal("rsvp")}
                    aria-label={rsvpDone ? "Đã xác nhận tham dự" : "Xác nhận tham dự"}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-white backdrop-blur-sm transition-colors ${
                      rsvpDone ? "bg-primary" : "bg-ink/35 active:bg-ink/55"
                    }`}
                  >
                    <UserCheck size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={share}
                    aria-label="Chia sẻ thiệp"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-ink/35 text-white backdrop-blur-sm transition-colors active:bg-ink/55"
                  >
                    <Share2 size={17} />
                  </button>
                </div>
              </div>

              {/* Tim bay khi thích thiệp hoặc tặng quà loại "hearts" */}
              {flyingHearts.length ? (
                <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
                  {flyingHearts.map((h) => (
                    <span
                      key={h.id}
                      className="absolute bottom-16"
                      style={{ left: `${h.left}%`, ["--drift" as string]: `${h.drift}px`, animation: `wedifyHeart ${h.duration}s ease-out forwards` }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={INVITATION_ICONS.heart} alt="" width={h.size + 8} height={h.size + 8} draggable={false} />
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Mobile: dòng chữ dọc + nút ẩn/hiện thanh công cụ (giống CineLove) */}
              <div
                className={`absolute right-2 z-30 flex flex-col items-center gap-2 transition-all duration-300 lg:hidden ${
                  toolbarOpen ? "bottom-[72px]" : "bottom-[max(12px,env(safe-area-inset-bottom))]"
                }`}
              >
                {!hideBranding && (
                <Link
                  href="/"
                  className={`text-[11px] font-medium tracking-wide text-ink-2 [text-shadow:0_0_4px_rgba(255,255,255,0.9)] [writing-mode:vertical-rl] rotate-180 transition-opacity ${
                    toolbarOpen ? "opacity-100" : "opacity-0"
                  }`}
                >
                  Made with Wedify
                </Link>
                )}
                <button
                  type="button"
                  onClick={() => setToolbarOpen((v) => !v)}
                  aria-label={toolbarOpen ? "Ẩn thanh công cụ" : "Hiện thanh công cụ"}
                  aria-expanded={toolbarOpen}
                  className="flex w-10 flex-col items-center gap-1 rounded-full bg-white/90 p-1 pb-1.5 text-ink-2 shadow-md backdrop-blur-sm transition-transform active:scale-95"
                >
                  {hideBranding ? (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <Heart size={16} fill="currentColor" />
                    </span>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/assets/images/brand/logo.png" alt="" className="h-8 w-8 rounded-full bg-primary-soft object-contain p-0.5" />
                  )}
                  {toolbarOpen ? <X size={16} /> : <ChevronUp size={16} />}
                </button>
              </div>

              {/* Mobile: hộp lời chúc nổi phía trên thanh công cụ */}
              {bubbleWishes.length ? (
                <div
                  className={`pointer-events-none absolute bottom-[68px] left-3 z-20 flex w-[72%] flex-col gap-1.5 transition-opacity duration-300 lg:hidden ${
                    toolbarOpen ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {bubbleWishes.map((w, i) => {
                    const g = giftOf(w.giftCode);
                    return (
                      <button
                        key={`${w.id}-${bubbleIndex}`}
                        type="button"
                        onClick={openWishes}
                        className={`pointer-events-auto flex max-w-full items-start gap-2 self-start rounded-2xl bg-ink/40 px-2.5 py-1.5 text-left text-[13px] leading-5 text-white backdrop-blur-sm ${
                          i < bubbleWishes.length - 1 ? "opacity-75" : ""
                        }`}
                        style={{ animation: "wedifyBubble .5s ease-out both" }}
                      >
                        {g ? (
                          <GiftArt code={g.code} emoji={g.emoji} size={28} className="shrink-0" />
                        ) : (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-link">
                            {w.guestName.trim().charAt(0).toUpperCase() || "?"}
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="font-semibold">{w.guestName}</span>
                          {g ? <span className="text-white/85"> · Tặng {g.name}</span> : null}
                          <span className="line-clamp-2 text-white/90">{w.message}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {/* Mobile: thanh công cụ dưới cùng (giống CineLove) */}
              <div
                className={`absolute inset-x-0 bottom-0 z-20 flex items-center gap-2 px-2.5 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 transition-all duration-300 lg:hidden ${
                  toolbarOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
                }`}
              >
                <button
                  type="button"
                  onClick={openWishes}
                  className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-ink/35 pl-4 pr-2.5 text-sm text-white backdrop-blur-sm transition-colors active:bg-ink/50"
                >
                  <span className="truncate">Gửi lời chúc…</span>
                  <MessageCircle size={20} className="shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => openGift("heart-burst")}
                  aria-label="Bắn tim"
                  className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-ink/35 pl-1 pr-3 text-sm font-semibold text-white backdrop-blur-sm transition-transform active:scale-95"
                >
                  <GiftArt code="heart-burst" size={36} className="-my-1" />
                  Bắn tim
                </button>
                <button
                  type="button"
                  onClick={() => openGift(null)}
                  aria-label="Tặng quà"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink/35 backdrop-blur-sm transition-transform active:scale-95"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={INVITATION_ICONS.giftBox} alt="" width={30} height={30} draggable={false} />
                </button>
                <button
                  type="button"
                  onClick={toggleLike}
                  aria-label={liked ? "Bỏ thích" : "Thích thiệp"}
                  aria-pressed={liked}
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${
                    liked ? "bg-primary-soft" : "bg-ink/35"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={likePop}
                    src={INVITATION_ICONS.like}
                    alt=""
                    width={30}
                    height={30}
                    draggable={false}
                    className={liked ? "" : "opacity-80 grayscale-[35%]"}
                    style={{ animation: likePop ? "wedifyLikePop .5s ease-out" : undefined }}
                  />
                  {likeCount ? (
                    <span className="absolute -right-0.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-white">
                      {likeCount > 999 ? `${Math.floor(likeCount / 1000)}k` : likeCount}
                    </span>
                  ) : null}
                </button>
              </div>
            </div>

            {/* Desktop: cột nút nằm ngoài khung, sát bên phải */}
            <div className="absolute -right-[72px] bottom-6 z-10 hidden lg:block">
              {renderActions()}
            </div>
          </div>

          {/* Mũi tên cuộn (desktop rộng) */}
          <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-2 2xl:flex">
            <Tooltip title="Cuộn lên" placement="left">
              <button
                type="button"
                onClick={() => scrollFrame(-1)}
                aria-label="Cuộn lên"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition-colors hover:bg-surface-muted"
              >
                <ChevronUp size={20} />
              </button>
            </Tooltip>
            <Tooltip title="Cuộn xuống" placement="left">
              <button
                type="button"
                onClick={() => scrollFrame(1)}
                aria-label="Cuộn xuống"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition-colors hover:bg-surface-muted"
              >
                <ChevronDown size={20} />
              </button>
            </Tooltip>
          </div>
        </main>

        {/* Cột phải: lời chúc / xem trên điện thoại (desktop) */}
        <aside className="hidden w-[380px] shrink-0 flex-col border-l border-line bg-white lg:flex">
          <div className="pt-2">
            <PanelTabs
              tabs={[
                { key: "wishes", label: wishes.length ? `Lời chúc (${wishes.length})` : "Lời chúc" },
                { key: "phone", label: "Xem trên điện thoại" },
              ]}
              active={sideTab}
              onChange={setSideTab}
            />
          </div>
          {sideTab === "wishes" ? (
            <>
              {WishList}
              {WishForm}
            </>
          ) : (
            PhoneQr
          )}
        </aside>
      </div>

      {/* Lời chúc trên mobile/tablet */}
      <Drawer
        title={wishes.length ? `${wishes.length} lời chúc` : "Lời chúc"}
        placement="bottom"
        open={modal === "wishes"}
        onClose={() => setModal(null)}
        height="78dvh"
        rootClassName="wedify-wish-sheet"
        styles={{ body: { padding: 0, display: "flex", flexDirection: "column" } }}
        className="rounded-t-2xl"
        afterOpenChange={(open) => {
          if (open) document.querySelector<HTMLTextAreaElement>(".wedify-wish-sheet textarea")?.focus();
        }}
      >
        {WishList}
        {WishForm}
      </Drawer>

      {/* Tham dự */}
      <Modal title="Xác nhận tham dự" open={modal === "rsvp"} onCancel={() => setModal(null)} footer={null} centered width={460}>
        <div className="flex flex-col gap-4 pt-1">
          {rsvpDone ? (
            <div className="flex items-start gap-2 rounded-xl bg-surface-subtle px-3 py-2.5 text-sm text-ink-2">
              <CalendarCheck size={16} className="mt-0.5 shrink-0 text-link" />
              <span>
                Bạn đã xác nhận: <span className="font-semibold text-ink">{rsvpSummary(rsvpDone)}</span>. Có thể cập nhật lại bên dưới.
              </span>
            </div>
          ) : null}

          {guestLink ? (
            <div className="rounded-xl bg-primary-soft px-3 py-2.5 text-sm text-ink-2">
              Xin chào <span className="font-semibold text-link">{guestDisplayName}</span>! Thiệp mời này dành riêng cho bạn.
            </div>
          ) : (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink-2">Tên của bạn</span>
              <Input value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} maxLength={80} placeholder="VD: Nguyễn Văn An" />
            </label>
          )}

          <div className="grid grid-cols-2 gap-2">
            {([
              ["ATTENDING", "Tôi sẽ tham dự", CalendarCheck],
              ["NOT_ATTENDING", "Rất tiếc, không đi được", CalendarX],
            ] as const).map(([value, label, Icon]) => {
              const selected = rsvpStatus === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRsvpStatus(value)}
                  aria-pressed={selected}
                  className={`flex flex-col items-center gap-1.5 rounded-[10px] border px-3 py-3 text-sm transition-colors ${
                    selected
                      ? "border-primary bg-primary-soft font-semibold text-link"
                      : "border-line font-medium text-ink-2 hover:border-line-strong hover:bg-surface-subtle"
                  }`}
                >
                  <Icon size={20} />
                  {label}
                </button>
              );
            })}
          </div>

          {rsvpStatus === "ATTENDING" ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-ink-2">Số người đi cùng</span>
              <InputNumber min={0} max={20} value={rsvpCompanions} onChange={(v) => setRsvpCompanions(Math.max(0, Number(v) || 0))} className="w-24" />
            </div>
          ) : null}

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-2">Lời nhắn (không bắt buộc)</span>
            <Input.TextArea value={rsvpNote} onChange={(e) => setRsvpNote(e.target.value)} maxLength={500} autoSize={{ minRows: 3, maxRows: 6 }} placeholder="Viết đôi lời gửi chủ tiệc" />
          </label>

          <Button type="primary" block size="large" loading={sendingRsvp} onClick={submitRsvp}>
            {sendingRsvp ? "Đang gửi…" : rsvpDone ? "Cập nhật xác nhận" : "Gửi xác nhận"}
          </Button>
          <PrivacyNote className="text-center text-xs leading-4 text-ink-3">Thông tin được gửi tới chủ thiệp và xử lý theo</PrivacyNote>
        </div>
      </Modal>

      {/* Quà mừng: mua tim -> tặng quà */}
      <GiftModal
        open={modal === "gift"}
        onClose={() => setModal(null)}
        slug={slug}
        profile={giftProfile}
        catalog={catalog}
        onSent={handleGiftSent}
        notify={msgApi}
        mobile={mobileView}
        initialGift={giftInitial}
        onPreview={(gift) => playGiftFx(gift, "Bạn")}
      />

      {/* Hiệu ứng quà tặng */}
      {giftFx ? (
        <div key={giftFx.key} className="pointer-events-none fixed inset-0 z-[2000] overflow-hidden" aria-hidden>
          {(giftFx.gift.animationType ?? "hearts") === "confetti"
            ? Array.from({ length: 36 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute top-0 block rounded-[2px]"
                  style={{
                    left: `${(i * 29) % 100}%`,
                    width: 6 + (i % 3) * 3,
                    height: 10 + (i % 4) * 3,
                    backgroundColor: FX_COLORS[i % FX_COLORS.length],
                    ["--drift" as string]: `${((i % 7) - 3) * 18}px`,
                    ["--spin" as string]: `${360 + (i % 5) * 140}deg`,
                    animation: `wedifyConfetti ${2.2 + (i % 5) * 0.25}s cubic-bezier(.25,.6,.4,1) ${(i % 9) * 0.07}s both`,
                  }}
                />
              ))
            : null}
          {giftFx.gift.animationType === "fireworks"
            ? [
                { x: 22, y: 26, d: 0 },
                { x: 76, y: 20, d: 0.35 },
                { x: 50, y: 40, d: 0.7 },
              ].map((b, bi) => (
                <span key={bi} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%` }}>
                  {Array.from({ length: 14 }).map((_, i) => (
                    <span
                      key={i}
                      className="absolute block h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: FX_COLORS[(i + bi) % FX_COLORS.length],
                        ["--a" as string]: `${(360 / 14) * i}deg`,
                        ["--r" as string]: `${70 + (i % 3) * 18}px`,
                        animation: `wedifySpark 1.1s ease-out ${b.d}s both`,
                      }}
                    />
                  ))}
                </span>
              ))
            : null}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative flex items-center justify-center">
              <span
                className="absolute h-56 w-56 rounded-full"
                style={{ background: "radial-gradient(circle, rgba(255,255,255,.95) 0%, rgba(255,214,225,.55) 45%, transparent 70%)", animation: "wedifyGiftGlow 3.2s ease-out both" }}
              />
              <span className="relative" style={{ animation: "wedifyGiftPop 3.2s ease-out both" }}>
                <GiftArt code={giftFx.gift.code} emoji={giftFx.gift.emoji} size={176} className="drop-shadow-xl" />
              </span>
            </div>
          </div>
          <div
            className="absolute left-3 top-[58%] flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF5C7A] to-[#FF8FAB] py-1 pl-1 pr-4 text-white shadow-lg"
            style={{ animation: "wedifyChip 3.2s ease-out both" }}
          >
            <GiftArt code={giftFx.gift.code} emoji={giftFx.gift.emoji} size={34} className="rounded-full bg-white/80 p-0.5" />
            <span className="text-[13px] leading-4">
              <span className="block font-semibold">{giftFx.sender}</span>
              Gửi {giftFx.gift.name}
            </span>
          </div>
        </div>
      ) : null}

      {/* Chia sẻ */}
      <Modal title="Chia sẻ thiệp" open={modal === "share"} onCancel={() => setModal(null)} footer={null} centered width={440}>
        <div className="flex flex-col gap-4 pt-1">
          <p className="mb-0 text-sm leading-5 text-ink-3">Gửi liên kết này cho bạn bè, người thân để mời họ xem thiệp.</p>
          <div className="flex items-center gap-2">
            <Input readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} aria-label="Liên kết thiệp" />
            <Button type="primary" icon={<Copy size={14} />} onClick={() => copy(shareUrl, "Đã sao chép liên kết")} disabled={!shareUrl}>
              Sao chép
            </Button>
          </div>
          {shareUrl ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface-subtle p-4">
              <div className="rounded-xl bg-white p-3">
                <QRCodeSVG value={shareUrl} size={160} />
              </div>
              <span className="text-xs text-ink-3">Quét mã để mở thiệp</span>
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
