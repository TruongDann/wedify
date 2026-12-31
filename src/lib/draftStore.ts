/**
 * Draft Store
 * Lưu bản nháp thiệp đang thiết kế trong IndexedDB của trình duyệt.
 * Không dùng localStorage vì ảnh đang ở dạng data URL, vài tấm là vượt giới hạn ~5MB.
 * Khi có backend, thay các hàm này bằng lời gọi API — phần còn lại giữ nguyên.
 */

import { CardDocument } from "@/types/editor";

const DB_NAME = "wedify";
const STORE = "drafts";
/** Thiệp mới, chưa mở từ tài khoản */
const NEW_CARD_DRAFT = "current";
/** Mỗi thiệp đã lưu có bản nháp riêng, không đè lên nhau và không đè lên thiệp mới */
const draftKey = (cardId: string | null) => (cardId ? `card:${cardId}` : NEW_CARD_DRAFT);
const CHANNEL = "wedify-draft";

const openDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const run = async <T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest,
): Promise<T> => {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result as T);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
};

export const loadDraft = async (cardId: string | null): Promise<CardDocument | null> => {
  const doc = await run<CardDocument | undefined>("readonly", (s) => s.get(draftKey(cardId)));
  return doc && doc.version === 1 ? doc : null;
};

export const saveDraft = async (
  doc: Omit<CardDocument, "version" | "savedAt">,
  cardId: string | null,
): Promise<CardDocument> => {
  const saved: CardDocument = { ...doc, version: 1, savedAt: new Date().toISOString() };
  await run("readwrite", (s) => s.put(saved, draftKey(cardId)));
  notifyDraftChanged();
  return saved;
};

/** Dấu ngắn của nội dung thiệp, để biết nội dung trên máy chủ có đổi so với lúc bản nháp bắt đầu sửa hay không. */
export const contentFingerprint = (content: unknown): string => {
  const text = JSON.stringify(content) ?? "";
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  return `${text.length}-${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}`;
};

/** Báo cho các tab khác (trang xem trước) biết bản nháp vừa thay đổi. */
const notifyDraftChanged = () => {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage("changed");
  channel.close();
};

export const onDraftChanged = (callback: () => void): (() => void) => {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = () => callback();
  return () => channel.close();
};
