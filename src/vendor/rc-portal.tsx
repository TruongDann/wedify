/**
 * Thay cho `@rc-component/portal` (MIT, viết theo bản 2.2) mà mọi popup của antd dùng: Tooltip, Dropdown, Select, Modal…
 * `next.config.ts` trỏ tên gói gốc sang file này cho cả Turbopack và webpack.
 *
 * Bản gốc gọi setState trong effect sau MỖI lần render, kể cả khi vùng chứa không đổi, nên mỗi lần trang vẽ lại
 * sinh thêm một lượt vẽ. Kéo thanh trượt hoặc giữ phím trong trình sửa thiệp khiến các lượt đó nối nhau không dứt,
 * quá 50 lượt là React dừng cả trang ("Maximum update depth exceeded", lỗi #185). Ở đây chỉ setState khi vùng chứa
 * thật sự đổi. Bỏ file này và hai alias khi gói gốc sửa lỗi (tới bản 2.2.1 vẫn còn).
 */
import * as React from "react";
import { createPortal } from "react-dom";
import OrderContext from "@rc-component/portal/es/Context";
import { inlineMock } from "@rc-component/portal/es/mock";
import type { ContainerType, PortalProps } from "@rc-component/portal/es/Portal";
import useDom from "@rc-component/portal/es/useDom";
import useEscKeyDown from "@rc-component/portal/es/useEscKeyDown";
import useScrollLocker from "@rc-component/portal/es/useScrollLocker";
import { getNodeRef, supportRef, useComposeRef } from "@rc-component/util/es/ref";

export type { PortalProps };
export { inlineMock };

/** `undefined`: chưa biết vùng chứa (ref của cha chưa gắn); `null`: dùng thẻ div mặc định; `false`: vẽ tại chỗ */
type Container = ContainerType | false | null | undefined;

const canUseDom = () => typeof window !== "undefined" && !!window.document?.createElement;

const resolveContainer = (getContainer: PortalProps["getContainer"]): Container => {
  if (getContainer === false) return false;
  if (!canUseDom() || !getContainer) return null;
  if (typeof getContainer === "string") return document.querySelector(getContainer);
  if (typeof getContainer === "function") return getContainer();
  return getContainer;
};

const Portal = React.forwardRef<unknown, PortalProps>((props, ref) => {
  "use no memo";
  const { open = false, autoLock, getContainer, debug, autoDestroy = true, children, onEsc } = props;

  const [shouldRender, setShouldRender] = React.useState(open);
  const mergedRender = shouldRender || open;
  React.useEffect(() => {
    if (autoDestroy || open) setShouldRender(open);
  }, [open, autoDestroy]);

  const [innerContainer, setInnerContainer] = React.useState<Container>(() => resolveContainer(getContainer));
  // Xem lại sau mỗi lần render vì getContainer có thể đọc ref của cha; chỉ setState khi khác nên không lặp
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    const next = resolveContainer(getContainer) ?? null;
    if (next !== innerContainer) setInnerContainer(next);
  });

  const [defaultContainer, queueCreate] = useDom(mergedRender && !innerContainer, debug);
  const mergedContainer = innerContainer ?? defaultContainer;

  useScrollLocker(!!autoLock && open && canUseDom() && (mergedContainer === defaultContainer || mergedContainer === document.body));
  useEscKeyDown(open, onEsc);

  const childRef = children && supportRef(children) && ref ? getNodeRef(children) : null;
  const mergedRef = useComposeRef(childRef, ref);

  if (!mergedRender || !canUseDom() || innerContainer === undefined) return null;

  const content = ref ? React.cloneElement(children as React.ReactElement<{ ref?: React.Ref<unknown> }>, { ref: mergedRef }) : children;
  return (
    <OrderContext.Provider value={queueCreate}>
      {mergedContainer === false || inlineMock() ? content : createPortal(content, mergedContainer)}
    </OrderContext.Provider>
  );
});
Portal.displayName = "Portal";

export default Portal;
