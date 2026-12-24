"use client";

import React, { useState } from "react";
import Link from "next/link";
import { App, Button, Modal, Skeleton } from "antd";
import { CalendarHeart, Copy, ExternalLink, Landmark, MapPin, UsersRound } from "lucide-react";
import { userAuth } from "@/lib/auth";
import { useEditorStore } from "@/features/editor/store/editorStore";
import { fetchWeddingProfile, hasProfileData, type WeddingProfile } from "./profile";
import { PROFILE_TOKEN_GROUPS, fillFromProfile } from "./tokens";

const PROFILE_HREF = "/dashboard/wedding-profile";

type LoadState = { status: "loading" } | { status: "login" } | { status: "error"; message: string } | { status: "ready"; profile: WeddingProfile };

const formatDate = (value: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})$/.exec(value);
  return m ? `${m[4]} · ${m[3]}.${m[2]}.${m[1]}` : "Chưa chọn";
};

const SummaryRow: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 py-2">
    <span className="mt-0.5 text-primary">{icon}</span>
    <span className="w-28 shrink-0 text-[13px] text-ink-3">{label}</span>
    <span className="min-w-0 text-sm font-medium text-ink">{value}</span>
  </div>
);

/** Hộp "Hồ sơ cưới" trong trình thiết kế: xem hồ sơ đã lưu và điền vào thiệp đang sửa. */
export const WeddingProfileModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { message } = App.useApp();
  const elements = useEditorStore((s) => s.elements);
  const patchElements = useEditorStore((s) => s.patchElements);
  const [state, setState] = useState<LoadState>({ status: "loading" });

  // Mỗi lần mở hộp: đọc lại hồ sơ (có thể vừa sửa ở tab khác)
  const [openedFor, setOpenedFor] = useState(false);
  if (open !== openedFor) {
    setOpenedFor(open);
    if (open) setState({ status: "loading" });
  }

  const load = () =>
    userAuth
      .hydrateSession()
      .then(async () => {
        if (!userAuth.isLoggedIn()) return setState({ status: "login" });
        setState({ status: "ready", profile: await fetchWeddingProfile() });
      })
      .catch((err: unknown) =>
        setState({ status: "error", message: err instanceof Error ? err.message : "Không tải được hồ sơ cưới" }),
      );

  const preview = state.status === "ready" ? fillFromProfile(elements, state.profile) : null;

  const apply = () => {
    if (!preview) return;
    patchElements(preview.patches, { history: true });
    const parts = [
      preview.filledTexts && `${preview.filledTexts} dòng chữ`,
      preview.filledWidgets && `${preview.filledWidgets} tiện ích`,
    ].filter(Boolean);
    message.success(parts.length ? `Đã điền ${parts.join(" và ")}` : "Thiệp chưa có ô nào để điền");
    onClose();
  };

  const copyToken = (token: string) => {
    void navigator.clipboard.writeText(`{${token}}`).then(
      () => message.success(`Đã chép {${token}}`),
      () => message.error("Không chép được, hãy gõ tay mã này"),
    );
  };

  const profile = state.status === "ready" ? state.profile : null;
  const ready = profile && hasProfileData(profile);

  return (
    <Modal
      title="Hồ sơ cưới"
      open={open}
      onCancel={onClose}
      afterOpenChange={(visible) => {
        if (visible) void load();
      }}
      width={560}
      footer={
        ready ? (
          <div className="flex items-center justify-between gap-2">
            <Link href={PROFILE_HREF} target="_blank" className="inline-flex items-center gap-1 text-[13px] text-primary">
              Sửa hồ sơ <ExternalLink size={13} />
            </Link>
            <div className="flex gap-2">
              <Button onClick={onClose}>Đóng</Button>
              <Button type="primary" onClick={apply} disabled={!preview?.patches.length}>
                Điền vào thiệp
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {state.status === "loading" && <Skeleton active paragraph={{ rows: 4 }} title={false} />}

      {state.status === "login" && (
        <div className="py-4 text-sm text-ink-2">
          Đăng nhập để dùng hồ sơ cưới đã lưu.{" "}
          <Link href={`/login?next=${encodeURIComponent("/editor")}`} className="font-semibold text-primary">
            Đăng nhập
          </Link>
        </div>
      )}

      {state.status === "error" && (
        <div className="py-4 text-sm text-ink-2">
          {state.message}{" "}
          <button type="button" className="font-semibold text-primary" onClick={() => void load()}>
            Thử lại
          </button>
        </div>
      )}

      {profile && !ready && (
        <div className="py-4 text-sm text-ink-2">
          <p className="mt-0 mb-3">
            Bạn chưa có hồ sơ cưới. Nhập tên, ngày cưới, các lễ và tài khoản mừng một lần rồi điền vào mọi thiệp.
          </p>
          <Link href={PROFILE_HREF} target="_blank">
            <Button type="primary" shape="round" icon={<ExternalLink size={15} />}>
              Tạo hồ sơ cưới
            </Button>
          </Link>
          <p className="mt-3 mb-0 text-[13px] text-ink-3">Lưu xong, mở lại hộp này để điền.</p>
        </div>
      )}

      {ready && preview && (
        <>
          <div className="divide-y divide-line-subtle">
            <SummaryRow
              icon={<UsersRound size={16} />}
              label="Cô dâu & chú rể"
              value={`${profile.brideName || "—"} & ${profile.groomName || "—"}`}
            />
            <SummaryRow icon={<CalendarHeart size={16} />} label="Ngày cưới" value={formatDate(profile.weddingDate)} />
            <SummaryRow
              icon={<MapPin size={16} />}
              label="Các lễ"
              value={profile.ceremonies.length ? profile.ceremonies.map((c) => c.name || "Lễ").join(", ") : "Chưa có"}
            />
            <SummaryRow
              icon={<Landmark size={16} />}
              label="Tài khoản mừng"
              value={profile.giftAccounts.length ? `${profile.giftAccounts.length} tài khoản` : "Chưa có"}
            />
          </div>

          <div className="mt-3 rounded-xl bg-surface-subtle p-3 text-[13px] text-ink-2">
            {preview.patches.length
              ? `Sẽ điền ${preview.filledTexts} dòng chữ và ${preview.filledWidgets} tiện ích trên thiệp này.`
              : "Thiệp này chưa có ô nào gắn với hồ sơ. Gõ các mã bên dưới vào chữ để điền tự động."}
            {preview.skippedTexts > 0 &&
              ` ${preview.skippedTexts} dòng giữ nguyên vì hồ sơ còn thiếu thông tin.`}
          </div>

          <details className="mt-3">
            <summary className="cursor-pointer text-[13px] font-semibold text-ink-2">Mã dùng trong chữ</summary>
            <div className="mt-2 flex flex-col gap-2.5">
              {PROFILE_TOKEN_GROUPS.map((group) => (
                <div key={group.title}>
                  <div className="mb-1 text-xs text-ink-3">{group.title}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.tokens.map((token) => (
                      <button
                        key={token}
                        type="button"
                        onClick={() => copyToken(token)}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-0.5 text-xs text-ink-2 hover:border-primary hover:text-primary"
                      >
                        {`{${token}}`}
                        <Copy size={11} />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <p className="m-0 text-xs text-ink-3">Viết hoa mã (vd. {"{CÔ DÂU}"}) để chữ điền vào cũng viết hoa.</p>
            </div>
          </details>
        </>
      )}
    </Modal>
  );
};
