import { useSyncExternalStore } from "react";
import { GUEST_NAME_PARAM, GUEST_NAME_TOKEN } from "./guestNameToken";

export { GUEST_NAME_PARAM, GUEST_NAME_TOKEN };

const FALLBACK = "Quý khách";

const readGuestName = () => {
  const raw = new URLSearchParams(window.location.search).get(GUEST_NAME_PARAM);
  const name = raw?.replace(/\s+/g, " ").trim().slice(0, 60);
  return name || FALLBACK;
};

const noop = () => () => {};

/** Tên khách mời theo link đang mở; khi render phía server dùng "Quý khách". */
export const useGuestName = () => useSyncExternalStore(noop, readGuestName, () => FALLBACK);

export const fillGuestName = (text: string, guestName: string) =>
  text.includes(GUEST_NAME_TOKEN) ? text.split(GUEST_NAME_TOKEN).join(guestName) : text;
