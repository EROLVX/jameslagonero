"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/content/site";

/**
 * Phones have no cursor, so on the first visit a "ghost" cursor with a speech
 * bubble glides over the portrait (triggering the smoke reveal as it goes),
 * then invites the visitor to tap the photo themselves.
 *
 * - Touch devices only, once per visitor (remembered in localStorage).
 * - Any touch dismisses it early.
 * - Skipped for reduced motion.
 * Must be rendered inside the hero <section> (it sends "smoke" events to it).
 */

const SEEN_KEY = "erolvx-guide-seen";

// Path the cursor follows, as fractions of the hero's width/height (over the face on phones).
const PATH = [
  { x: 0.3, y: 0.5 },
  { x: 0.52, y: 0.46 },
  { x: 0.7, y: 0.52 },
  { x: 0.5, y: 0.6 },
  { x: 0.62, y: 0.5 },
];

export default function TouchGuide() {
  const root = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const [text, setText] = useState(`Hi, I'm ${site.name.first.split(" ")[0]} — welcome!`);

  // Decide whether to show (client only)
  useEffect(() => {
    const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = localStorage.getItem(SEEN_KEY) === "1"; } catch {}
    if (!touch || reduced || seen) return;
    const id = window.setTimeout(() => setShow(true), 1400); // after the name has risen in
    return () => window.clearTimeout(id);
  }, []);

  // Run the tour
  useEffect(() => {
    if (!show) return;
    const el = root.current;
    const hero = el?.closest("section");
    if (!el || !hero) return;
    const W = hero.clientWidth, H = hero.clientHeight;
    const pt = (i: number) => ({ x: PATH[i].x * W, y: PATH[i].y * H });

    const finish = () => {
      try { localStorage.setItem(SEEN_KEY, "1"); } catch {}
      gsap.to(el, { autoAlpha: 0, duration: 0.4, onComplete: () => setShow(false) });
    };

    // Keep the bubble on screen: it sits right of the arrow on the left half, left of it on the right half
    const bubble = el.querySelector<HTMLElement>(".guide-bubble");
    const placeBubble = () => {
      if (!bubble) return;
      const onRight = (gsap.getProperty(el, "x") as number) > W * 0.5;
      bubble.style.left = onRight ? "auto" : "12px";
      bubble.style.right = onRight ? "12px" : "auto";
    };

    // Smoke follows the cursor tip while it moves
    const smoke = () => {
      const r = el.getBoundingClientRect();
      hero.dispatchEvent(new CustomEvent("smoke", { detail: { x: r.left, y: r.top } }));
      placeBubble();
    };

    gsap.set(el, { x: pt(0).x, y: pt(0).y, autoAlpha: 0 });
    placeBubble();
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(el, { autoAlpha: 1, duration: 0.4 })
      .to({}, { duration: 1.4 }) // read the greeting
      .call(() => setText("This is me. Watch my photo…"));
    for (let i = 1; i < PATH.length; i++) {
      tl.to(el, { x: pt(i).x, y: pt(i).y, duration: 0.9, ease: "power2.inOut", onUpdate: smoke });
    }
    tl.call(() => setText("Now tap or drag on my photo"))
      .to(".guide-arrow", { scale: 0.8, duration: 0.15, yoyo: true, repeat: 3, transformOrigin: "0 0" })
      .to({}, { duration: 2 });

    // Any touch = they've got it
    const dismiss = () => { tl.kill(); finish(); };
    hero.addEventListener("pointerdown", dismiss, { once: true });
    return () => { tl.kill(); hero.removeEventListener("pointerdown", dismiss); };
  }, [show]);

  if (!show) return null;

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[5]">
      {/* Arrow cursor (tip sits at the element's top-left) */}
      <svg className="guide-arrow block size-6 drop-shadow" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 2l17 8-7.2 2.2L10 20z" fill="var(--fg)" stroke="var(--bg)" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {/* Speech bubble */}
      <div className="guide-bubble absolute bottom-7 left-3 w-max max-w-[min(62vw,260px)] rounded-2xl bg-fg px-3.5 py-2.5 text-bg shadow-lg">
        <p className="text-[11px] font-medium opacity-60">{site.name.first.split(" ")[0]}</p>
        <p className="text-sm font-semibold leading-snug">{text}</p>
      </div>
    </div>
  );
}
