import { userAuth } from "@/lib/auth";

export interface Ceremony {
  name: string;
  /** "YYYY-MM-DDTHH:mm" theo giờ địa phương, "" = chưa chọn */
  time: string;
  place: string;
  address: string;
}

export type GiftSide = "bride" | "groom";

export interface GiftAccount {
  side: GiftSide;
  /** Mã ngân hàng VietQR, vd. VCB */
  bankCode: string;
  accountNumber: string;
  accountName: string;
}

export interface WeddingProfile {
  brideName: string;
  groomName: string;
  brideFather: string;
  brideMother: string;
  groomFather: string;
  groomMother: string;
  /** "YYYY-MM-DDTHH:mm" theo giờ địa phương (giống eventDate của tiện ích lịch) */
  weddingDate: string;
  ceremonies: Ceremony[];
  giftAccounts: GiftAccount[];
  updatedAt: string | null;
}

export type WeddingProfileInput = Omit<WeddingProfile, "updatedAt">;

export const EMPTY_PROFILE: WeddingProfile = {
  brideName: "",
  groomName: "",
  brideFather: "",
  brideMother: "",
  groomFather: "",
  groomMother: "",
  weddingDate: "",
  ceremonies: [],
  giftAccounts: [],
  updatedAt: null,
};

export const MAX_CEREMONIES = 6;
export const GIFT_SIDE_LABEL: Record<GiftSide, string> = { bride: "Nhà gái", groom: "Nhà trai" };

export const fetchWeddingProfile = () => userAuth.apiFetch<WeddingProfile>("/me/wedding-profile");

export const saveWeddingProfile = (profile: WeddingProfileInput) =>
  userAuth.apiFetch<WeddingProfile>("/me/wedding-profile", { method: "PUT", body: JSON.stringify(profile) });

/** Hồ sơ đã có ít nhất tên cô dâu hoặc chú rể. */
export const hasProfileData = (profile: WeddingProfile) => Boolean(profile.brideName || profile.groomName);
