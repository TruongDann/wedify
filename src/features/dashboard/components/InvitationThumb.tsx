import React from "react";
import { Mails } from "lucide-react";
import { invitationCover, type Invitation } from "../api";

/** Ảnh bìa nhỏ của thiệp; chưa có ảnh thì hiện ô icon. */
export const InvitationThumb: React.FC<{ item: Invitation; className?: string }> = ({ item, className = "" }) => {
  const cover = invitationCover(item);
  return cover ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={cover} alt="" className={`object-cover ${className}`} />
  ) : (
    <div className={`flex items-center justify-center bg-surface-muted text-ink-4 ${className}`}>
      <Mails size={22} strokeWidth={1.6} />
    </div>
  );
};
