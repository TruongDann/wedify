import React from "react";
import { Illustration } from "../ui/Illustration";
import { invitationCover, type Invitation } from "../api";

/** Ảnh bìa nhỏ của thiệp, cắt lệch lên trên để không mất đầu; chưa có ảnh thì hiện hình tấm thiệp. */
export const InvitationThumb: React.FC<{ item: Invitation; className?: string }> = ({ item, className = "" }) => {
  const cover = invitationCover(item);
  return cover ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={cover} alt="" className={`object-cover object-[50%_15%] ${className}`} />
  ) : (
    <div className={`flex items-center justify-center bg-surface-muted ${className}`}>
      <Illustration name="invitation-placeholder" size={88} className="h-auto! max-h-[70%] w-1/2! min-w-7 max-w-22" />
    </div>
  );
};
