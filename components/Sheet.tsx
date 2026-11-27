"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

/* ─────────── Sheets (details panel + all-projects overview) ─────────── */

// Several sheets can be open at once (overview → project details), so scroll locking
// and Escape are shared: only the top sheet reacts to Escape, and the page unlocks
// when the last sheet closes.
const sheetStack: number[] = [];
let sheetSeq = 0;

/** A panel that slides up over the page. Closes with ✕, Escape, or a click outside. */
export default function Sheet({
  label,
  header,
  onClose,
  children,
  layer = 60,
}: {
  label: string;
  header: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  layer?: number;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const id = ++sheetSeq;
    const prevFocus = document.activeElement as HTMLElement | null;
    if (sheetStack.length === 0) {
      window.dispatchEvent(new Event("scroll-lock"));
      document.documentElement.style.overflow = "hidden";
    }
    sheetStack.push(id);
    requestAnimationFrame(() => setShown(true));
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && sheetStack[sheetStack.length - 1] === id) onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const at = sheetStack.indexOf(id);
      if (at !== -1) sheetStack.splice(at, 1);
      if (sheetStack.length === 0) {
        document.documentElement.style.overflow = "";
        window.dispatchEvent(new Event("scroll-unlock"));
      }
      prevFocus?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0" style={{ zIndex: layer }} role="dialog" aria-modal="true" aria-label={label}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      <div
        data-lenis-prevent
        className={`absolute inset-x-0 bottom-0 top-10 overflow-y-auto overscroll-contain rounded-t-[28px] border-t border-line bg-bg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:inset-x-6 sm:top-14 lg:inset-x-[max(2.5rem,calc((100vw-64rem)/2))] ${
          shown ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-bg/85 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">{header}</div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${label}`}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line transition-colors hover:border-fg"
          >
            <X className="size-4" strokeWidth={2.2} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

