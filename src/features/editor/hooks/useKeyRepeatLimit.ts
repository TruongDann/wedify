import { useEffect } from "react";

const TEXT_FIELDS = "input, textarea, select, [contenteditable='true']";

/**
 * Giữ phím mũi tên (dịch phần tử, thanh trượt): bỏ qua lần lặp tới khi lần trước chưa vẽ xong.
 * Mỗi lần lặp làm cả trình sửa vẽ lại; máy chậm không theo kịp thì phím dồn thành hàng đợi, trang đơ rồi React dừng
 * hẳn (lỗi #185). Bỏ bớt thì phần tử chỉ đi chậm lại theo sức máy. Ô nhập chữ không bị ảnh hưởng.
 */
export const useKeyRepeatLimit = () => {
  useEffect(() => {
    let frame = 0;
    let timer = 0;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.repeat || !event.key.startsWith("Arrow")) return;
      if (event.target instanceof Element && event.target.matches(TEXT_FIELDS)) return;
      if (frame || timer) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      // Qua một lần vẽ, rồi thêm một nhịp để React làm xong phần cập nhật còn chờ
      frame = requestAnimationFrame(() => {
        frame = 0;
        timer = window.setTimeout(() => {
          timer = 0;
        });
      });
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);
};
