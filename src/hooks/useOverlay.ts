import { useEffect, useRef } from "react";

const stack: object[] = [];
let savedOverflow = "";

export function useOverlay<T extends HTMLElement>(
  open: boolean,
  onClose: () => void,
) {
  const panelRef = useRef<T>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose; // luôn gọi bản onClose mới nhất mà không phải đăng ký lại sự kiện
  });

  useEffect(() => {
    if (!open) return;

    const token = {};
    stack.push(token);
    if (stack.length === 1) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    // Nếu một ô nhập bên trong đã tự lấy focus (autoFocus) thì giữ nguyên
    if (panel && !panel.contains(document.activeElement)) panel.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stack[stack.length - 1] === token)
        closeRef.current();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      stack.splice(stack.indexOf(token), 1);
      if (stack.length === 0) document.body.style.overflow = savedOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  return panelRef;
}
