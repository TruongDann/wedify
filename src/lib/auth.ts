/**
 * Mã đăng nhập nằm trong cookie HttpOnly do API đặt, JavaScript không đọc được.
 * Trình duyệt chỉ giữ thông tin hiển thị (tên, gói) và mốc thời gian phiên được làm mới gần nhất.
 */
const SESSION_KEY = "wedify_user_session";
/** Bản cũ giữ mã ở localStorage: đổi sang cookie ở lần gọi API đầu tiên rồi xoá */
const LEGACY_ACCESS_KEY = "wedify_user_access";
const LEGACY_REFRESH_KEY = "wedify_user_refresh";
const USER_PROFILE_KEY = "wedify_user_profile";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export const PLAN_TIER_ORDER = ["FREE", "BASIC", "PREMIUM"] as const;
export type PlanTierName = (typeof PLAN_TIER_ORDER)[number];

export const normalizePlanTier = (value?: string | null): PlanTierName => {
  if (!value) return "FREE";
  const normalized = String(value).toUpperCase();
  return PLAN_TIER_ORDER.includes(normalized as PlanTierName)
    ? (normalized as PlanTierName)
    : "FREE";
};

let refreshInFlight: Promise<boolean> | null = null;

const dropLegacyTokens = () => {
  localStorage.removeItem(LEGACY_ACCESS_KEY);
  localStorage.removeItem(LEGACY_REFRESH_KEY);
};

const markSession = () => {
  localStorage.setItem(SESSION_KEY, String(Date.now()));
  dropLegacyTokens();
};

/** Làm mới cookie phiên. `false`: phiên đã hết, phải đăng nhập lại. Mất mạng hoặc máy chủ lỗi thì ném lỗi, phiên vẫn còn. */
const requestRefresh = async (): Promise<boolean> => {
  const legacyToken = localStorage.getItem(LEGACY_REFRESH_KEY);
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(legacyToken ? { refreshToken: legacyToken } : {}),
  });
  if (response.status === 401) {
    userAuth.clear();
    return false;
  }
  if (!response.ok) throw new Error("Máy chủ Wedify đang bận, hãy thử lại sau ít phút");
  markSession();
  return true;
};

/**
 * Mã làm mới xoay vòng sau mỗi lần dùng, hai nơi cùng làm mới thì nơi sau bị từ chối. Trong một tab dùng chung
 * một yêu cầu; giữa các tab thì xếp hàng, tab sau thấy phiên vừa được làm mới sau `since` thì dùng luôn.
 */
const refreshSession = async (since: number): Promise<boolean> => {
  const run = async () => Number(localStorage.getItem(SESSION_KEY)) > since || requestRefresh();
  // Web Locks chỉ có trên HTTPS và localhost
  const start = async () => (navigator.locks ? await navigator.locks.request("wedify-session", run) : await run());
  refreshInFlight ??= start().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
};

const legacyHeaders = (): HeadersInit => {
  const token = localStorage.getItem(LEGACY_ACCESS_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const send = async (endpoint: string, init: RequestInit) => {
  if (localStorage.getItem(LEGACY_REFRESH_KEY)) {
    if (localStorage.getItem(SESSION_KEY)) dropLegacyTokens();
    else await refreshSession(Date.now());
  }
  return fetch(`${API_BASE_URL}${endpoint}`, { ...init, credentials: "include" });
};

/** Gọi API bằng phiên đăng nhập; phiên hết hạn thì làm mới rồi gọi lại một lần */
export const authFetch = async (endpoint: string, init: RequestInit = {}, retry = true): Promise<Response> => {
  const sentAt = Date.now();
  const response = await send(endpoint, init);
  if (response.status !== 401 || !retry) return response;
  if (!(await refreshSession(sentAt))) throw new Error("Phiên đăng nhập đã hết hạn");
  return send(endpoint, init);
};

export const userAuth = {
  isLoggedIn: () => {
    if (typeof window === "undefined") return false;
    return Boolean(localStorage.getItem(SESSION_KEY) || localStorage.getItem(LEGACY_REFRESH_KEY));
  },
  getProfile: () => {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(USER_PROFILE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  getCurrentPlanTier: (): PlanTierName => {
    if (typeof window === "undefined") return "PREMIUM";
    const profile = userAuth.getProfile() as Record<string, unknown> | null;
    const hasStoredSession = Boolean(userAuth.isLoggedIn() || profile);
    if (!hasStoredSession) return "PREMIUM";

    const rawTier =
      (profile?.plan as Record<string, unknown> | null)?.tier ??
      (profile as Record<string, unknown> | null)?.tier ??
      (profile as Record<string, unknown> | null)?.planTier ??
      null;
    return normalizePlanTier(typeof rawTier === "string" ? rawTier : null);
  },
  hasPlanAccess: (requiredTier: string | null | undefined) => {
    if (typeof window !== "undefined") {
      const hasStoredSession = Boolean(userAuth.isLoggedIn() || userAuth.getProfile());
      if (!hasStoredSession) return true;
    }

    const required = normalizePlanTier(requiredTier ?? "FREE");
    const current = userAuth.getCurrentPlanTier();
    const currentIndex = PLAN_TIER_ORDER.indexOf(current);
    const requiredIndex = PLAN_TIER_ORDER.indexOf(required);
    return currentIndex >= requiredIndex;
  },
  /** Gọi sau khi đăng nhập / đăng ký xong (cookie đã được API đặt) */
  startSession: (user: unknown) => {
    markSession();
    userAuth.setProfile(user ?? null);
  },
  setProfile: (profile: unknown) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
  },
  clear: () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(SESSION_KEY);
    dropLegacyTokens();
    localStorage.removeItem(USER_PROFILE_KEY);
  },
  /** Lấy lại thông tin tài khoản từ API; `null` nếu chưa đăng nhập hoặc không gọi được */
  hydrateSession: async () => {
    if (!userAuth.isLoggedIn()) return null;
    try {
      const response = await authFetch("/auth/me");
      if (response.status === 401) userAuth.clear();
      if (!response.ok) return null;
      const data = await response.json();
      userAuth.setProfile(data);
      return data;
    } catch {
      return null;
    }
  },

  apiFetch: async <T>(endpoint: string, init: RequestInit = {}, retry = true): Promise<T> => {
    const response = await authFetch(
      endpoint,
      { ...init, headers: { "Content-Type": "application/json", ...(init.headers || {}) } },
      retry,
    );
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || "Yêu cầu thất bại");
    }
    return response.json() as Promise<T>;
  },

  /** Ném lỗi khi không tới được máy chủ: cookie vẫn còn nên chưa thể coi là đã đăng xuất */
  logout: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: legacyHeaders(),
    });
    if (!response.ok) throw new Error("Máy chủ Wedify đang bận, hãy thử lại sau ít phút");
    userAuth.clear();
  },
};
