"use client";

import { useEffect, useRef } from "react";
import { Pointer } from "lucide-react";
import { gsap } from "@/lib/gsap";

/**
 * Custom cursor: a small white circle with mix-blend-mode: difference,
 * so it inverts whatever is under it, exactly like the big name
 * (over black it's white, over white it's black, over the photo it's the negative).
 *
 * States (styles in globals.css, "Custom cursor"):
 *  - over links / buttons  → a thin ring that frames the target (you can still see it)
 *  - over the big headings → a solid lens that inverts the letters
 *  - everywhere else       → a small dot
 * Mouse/trackpad only; touch devices keep their normal behaviour.
 */

// Clickable things → ring
const CLICKABLE = "a, button, [role='button'], label, summary, [data-cursor='link']";
// Big type → lens
const TEXT = "h1, h2, [data-cursor='grow']";

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = reduced ? 0 : 0.18; // reduced motion: follow instantly, no lag

    document.documentElement.classList.add("custom-cursor"); // hides the arrow (globals.css)
    gsap.set(el, { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const toX = gsap.quickTo(el, "x", { duration: ease, ease: "power3.out" });
    const toY = gsap.quickTo(el, "y", { duration: ease, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      el.style.opacity = "1";
      const target = e.target as Element | null;

      // Theme switch: a hand pointer, like a finger flipping a switch
      if (target?.closest?.(".theme-switch")) {
        el.style.width = "";
        el.style.height = "";
        el.dataset.mode = "hand";
        toX(e.clientX);
        toY(e.clientY);
        return;
      }

      const clickable = target?.closest?.(CLICKABLE) as HTMLElement | null;

      if (clickable) {
        const r = clickable.getBoundingClientRect();
        // Big clickable areas (e.g. whole project cards): just a small ring that follows
        // the mouse; wrapping them in a giant outline looks clumsy.
        if (r.width > 320 || r.height > 120) {
          el.style.width = "";
          el.style.height = "";
          el.dataset.mode = "ring";
          toX(e.clientX);
          toY(e.clientY);
          return;
        }
        // Small links/buttons: the ring wraps them (a rounded outline), centred on them,
        // drifting slightly toward the mouse so it still feels connected to your hand.
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        el.dataset.mode = "link";
        el.style.width = `${Math.round(r.width + 16)}px`;
        el.style.height = `${Math.round(r.height + 10)}px`;
        toX(cx + (e.clientX - cx) * 0.12);
        toY(cy + (e.clientY - cy) * 0.12);
        return;
      }

      el.style.width = "";
      el.style.height = "";
      el.dataset.mode = target?.closest?.(TEXT) ? "text" : "";
      toX(e.clientX);
      toY(e.clientY);
    };
    const hide = () => (el.style.opacity = "0");
    const down = () => el.classList.add("is-down");
    const up = () => el.classList.remove("is-down");

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      document.documentElement.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div ref={dot} aria-hidden="true" className="cursor-dot" style={{ opacity: 0 }}>
      {/* Only visible in "hand" mode (over the theme switch) */}
      <Pointer className="cursor-hand" strokeWidth={1.8} />
    </div>
  );
}
