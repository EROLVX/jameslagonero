"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Smooth scrolling (Lenis), synced with GSAP ScrollTrigger.
 *
 * Tuned for a soft, "buttery" glide:
 * - lerp 0.075: each frame moves 7.5% of the remaining distance, so scrolling
 *   eases out gently instead of stopping abruptly (lower = floatier).
 * - Touch screens keep native scrolling (their own momentum feels best).
 * - Skipped entirely when the visitor prefers reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    // Mobile address bar showing/hiding shouldn't make scroll animations jump.
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Re-measure once fonts and images are in, so pinned/scrubbed sections line up exactly.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => window.removeEventListener("load", refresh);
    }

    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 1,
      smoothWheel: true,
      anchors: { offset: -64 }, // smooth anchor jumps, landing below the fixed nav
    });

    // Keep ScrollTrigger in step with Lenis, and drive Lenis from GSAP's ticker
    // so both update in the same frame (no double-RAF jitter).
    lenis.on("scroll", ScrollTrigger.update);
    // The guided tour (Tour.tsx) scrolls the page through Lenis so it stays smooth
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Overlays (e.g. the project details panel) pause page scrolling while open
    const stop = () => lenis.stop();
    const start = () => lenis.start();
    window.addEventListener("scroll-lock", stop);
    window.addEventListener("scroll-unlock", start);

    return () => {
      window.removeEventListener("scroll-lock", stop);
      window.removeEventListener("scroll-unlock", start);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      lenis.destroy();
    };
  }, []);

  return null;
}
