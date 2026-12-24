"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** `right`: bảng trượt từ mép phải (menu điện thoại) */
  placement?: "center" | "right";
  children: React.ReactNode;
}

const PLACEMENT = {
  center: "m-auto w-[min(880px,calc(100vw-32px))] max-h-[calc(100dvh-32px)] rounded-2xl starting:open:opacity-0 starting:open:scale-95",
  right: "my-0 mr-0 ml-auto h-dvh max-h-none w-[300px] max-w-[85vw] starting:open:translate-x-full",
};

/** Hộp thoại dựng trên thẻ `<dialog>`: trình duyệt tự giữ tiêu điểm bên trong, Esc để đóng. */
export const Dialog: React.FC<DialogProps> = ({ open, onClose, title, placement = "center", children }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`overflow-y-auto border-0 bg-white p-0 text-ink shadow-xl transition duration-300 backdrop:bg-ink/45 ${PLACEMENT[placement]}`}
    >
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="text-base font-semibold">{title}</div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="-mr-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};
