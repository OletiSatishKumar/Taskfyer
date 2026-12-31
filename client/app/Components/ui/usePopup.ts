import { useEffect, useRef, useState } from "react";

export interface Place {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
}

// places a card under its button (or above, when there is more room there)
function usePopup(disabled?: boolean) {
  const [at, setAt] = useState<Place | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const open = at !== null && !disabled;

  const show = (height: number, minWidth: number) => {
    const box = button.current!.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - 12;
    const above = box.top - 12;
    const down = below >= height || below >= above;
    const width = Math.min(Math.max(box.width, minWidth), window.innerWidth - 16);
    setAt({
      left: Math.max(8, Math.min(box.left, window.innerWidth - width - 8)),
      width,
      maxHeight: Math.min(height, down ? below : above),
      ...(down ? { top: box.bottom + 6 } : { bottom: window.innerHeight - box.top + 6 }),
    });
  };
  const hide = () => setAt(null);

  useEffect(() => {
    if (!open) return;
    // the card is fixed to the window, so it closes when the page moves under it
    const away = (e: Event) => {
      if (!card.current?.contains(e.target as Node)) setAt(null);
    };
    window.addEventListener("resize", away);
    window.addEventListener("scroll", away, true);
    return () => {
      window.removeEventListener("resize", away);
      window.removeEventListener("scroll", away, true);
    };
  }, [open]);

  return { at, open, button, card, show, hide };
}

export default usePopup;
