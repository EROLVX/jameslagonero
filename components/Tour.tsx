"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCw, X } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { site } from "@/content/site";

/**
 * GUIDED TOUR: a labelled "ghost" cursor with a speech bubble shows visitors around.
 * Hi → plays with the photo (triggers the smoke reveal) → points at the menu →
 * scrolls a little to peek below and comes back → theme switch → contact → bye.
 *
 * - Runs once on the first visit (desktop and phone), after the hero has animated in.
 * - Any real scroll, tap, click or key press stops it straight away.
 * - Afterwards a small "take the tour again" pill sits at the bottom while you're on the
 *   hero; its × hides it for good. Reduced motion: no auto-start, the pill still offers it.
 */

const SEEN_KEY = "erolvx-tour-seen";
const PILL_OFF_KEY = "erolvx-tour-pill-off";
const FIRST = site.name.first.split(" ")[0];

type Lenisish = { scrollTo: (y: number, o?: { duration?: number; immediate?: boolean }) => void };

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string) => {
    try {
      localStorage.setItem(k, "1");
    } catch {}
  },
};

class Aborted extends Error {}

export default function Tour() {
  const cur = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const [running, setRunning] = useState(false);
  const [text, setText] = useState("");
  const [pillReady, setPillReady] = useState(false); // tour seen (or skipped) on this device
  const [pillOff, setPillOff] = useState(false);
  const [atTop, setAtTop] = useState(true);

  // First visit: auto-start after the hero intro. Returning visitors just get the pill.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPillOff(store.get(PILL_OFF_KEY) === "1");
    if (store.get(SEEN_KEY) === "1" || reduced) {
      setPillReady(true);
      return;
    }
    const id = window.setTimeout(() => {
      if (window.scrollY < 40) setRunning(true);
      else {
        store.set(SEEN_KEY);
        setPillReady(true);
      }
    }, 2000);
    return () => window.clearTimeout(id);
  }, []);

  // The pill only shows while you're on the hero
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < window.innerHeight * 0.4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const stop = useCallback(() => abort.current?.abort(), []);

  // The tour itself
  useEffect(() => {
    if (!running) return;
    const el = cur.current;
    if (!el) return;
    const ctrl = new AbortController();
    abort.current = ctrl;
    const { signal } = ctrl;
    const tweens: gsap.core.Animation[] = [];
    let disposed = false; // unmounted (or React's dev double-mount): end quietly

    const check = () => {
      if (signal.aborted) throw new Aborted();
    };
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => {
        const id = window.setTimeout(res, ms);
        signal.addEventListener("abort", () => {
          window.clearTimeout(id);
          rej(new Aborted());
        });
      });
    const tween = (vars: gsap.TweenVars) =>
      new Promise<void>((res, rej) => {
        const t = gsap.to(el, { ...vars, onComplete: () => res() });
        tweens.push(t);
        signal.addEventListener("abort", () => rej(new Aborted()));
      });

    // Type a line into the bubble, letter by letter
    const say = (line: string) =>
      new Promise<void>((res, rej) => {
        let i = 0;
        setText("");
        const id = window.setInterval(() => {
          i++;
          setText(line.slice(0, i));
          window.requestAnimationFrame(() => placeBubble());
          if (i >= line.length) {
            window.clearInterval(id);
            res();
          }
        }, 28);
        signal.addEventListener("abort", () => {
          window.clearInterval(id);
          rej(new Aborted());
        });
      });

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const phone = W() < 640;
    const hero = document.getElementById("top");

    // Keep the bubble on screen: just right of the arrow, slid left when it would spill off the edge
    const placeBubble = () => {
      const b = bubble.current;
      if (!b) return;
      const x = gsap.getProperty(el, "x") as number;
      const bw = b.offsetWidth;
      const left = Math.max(8 - x, Math.min(22, W() - 8 - bw - x));
      b.style.left = `${left}px`;
      b.style.right = "auto";
    };
    // While over the photo, the cursor tip stirs the smoke reveal
    const smoke = () => {
      placeBubble();
      if (!hero) return;
      hero.dispatchEvent(new CustomEvent("smoke", { detail: { x: gsap.getProperty(el, "x"), y: gsap.getProperty(el, "y") } }));
    };
    const centerOf = (sel: string) => {
      const t = [...document.querySelectorAll<HTMLElement>(sel)].find((e) => e.offsetParent !== null);
      if (!t) return null;
      const r = t.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const moveTo = (p: { x: number; y: number } | null, duration = 1, onUpdate = placeBubble) =>
      p ? tween({ x: p.x, y: p.y, duration, ease: "power3.inOut", onUpdate }) : Promise.resolve();
    const scrollTo = async (y: number, duration: number) => {
      const lenis = (window as unknown as { __lenis?: Lenisish }).__lenis;
      if (lenis) lenis.scrollTo(y, { duration });
      else window.scrollTo({ top: y, behavior: "smooth" });
      await wait(duration * 1000 + 150);
    };

    // A real interaction ends the tour (our own scrolling doesn't fire these)
    const interrupt = () => ctrl.abort();
    const opts = { passive: true, once: true } as const;
    window.addEventListener("wheel", interrupt, opts);
    window.addEventListener("touchstart", interrupt, opts);
    window.addEventListener("pointerdown", interrupt, opts);
    window.addEventListener("keydown", interrupt, opts);

    const script = async () => {
      gsap.set(el, { x: W() * (phone ? 0.25 : 0.34), y: H() * 0.42, autoAlpha: 0 });
      placeBubble();
      await tween({ autoAlpha: 1, duration: 0.4 });
      await say(`Hi! I'm ${FIRST}. Let me show you around.`);
      await wait(900);

      // The photo
      const photo = document.querySelector<HTMLElement>(".photo-box")?.getBoundingClientRect();
      if (photo) {
        const face = { x: photo.left + photo.width * (phone ? 0.5 : 0.62), y: photo.top + photo.height * (phone ? 0.3 : 0.36) };
        say(phone ? "Touch my photo. It shows the real me." : "Hover my photo. It shows the real me.").catch(() => {});
        await moveTo(face, 1.1, smoke);
        for (const [dx, dy] of [[-60, 30], [50, 50], [-20, -40]]) await moveTo({ x: face.x + dx, y: face.y + dy }, 0.55, smoke);
        await wait(900);
      }

      // The menu
      check();
      await moveTo(phone ? centerOf('header button[aria-label="Open menu"]') : centerOf('header a[href="#work"]'), 1);
      await say(phone ? "Everything's in the menu." : "My projects live here.");
      await wait(1000);

      // Peek below, then come back
      await say("Here's a peek at what's below…");
      await scrollTo(H() * 0.85, 1.3);
      await wait(500);
      await say("…okay, back up.");
      await scrollTo(0, 1.1);

      // Theme switch
      await moveTo(centerOf("header .theme-switch"), 0.9);
      await say("Light or dark, your call.");
      await wait(1100);

      // Contact (desktop has it in the bar)
      if (!phone) {
        await moveTo(centerOf('header a[href="#contact"]'), 0.8);
        await say("Say hi anytime.");
        await wait(1000);
      }
      await say("Enjoy the scroll!");
      await wait(1000);
    };

    const end = () => {
      tweens.forEach((t) => t.kill());
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("pointerdown", interrupt);
      window.removeEventListener("keydown", interrupt);
      if (disposed) return;
      store.set(SEEN_KEY);
      gsap.to(el, {
        autoAlpha: 0,
        duration: 0.35,
        onComplete: () => {
          setRunning(false);
          setPillReady(true);
        },
      });
    };

    script()
      .catch((e) => {
        if (!(e instanceof Aborted)) throw e;
      })
      .finally(end);

    return () => {
      disposed = true;
      ctrl.abort();
      tweens.forEach((t) => t.kill());
    };
  }, [running]);

  const replay = () => {
    const lenis = (window as unknown as { __lenis?: Lenisish }).__lenis;
    if (window.scrollY > 10) {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    }
    // start on the next tick so this click doesn't count as an interruption
    window.setTimeout(() => setRunning(true), 60);
  };
  const hidePill = () => {
    store.set(PILL_OFF_KEY);
    setPillOff(true);
  };

  const showPill = pillReady && !pillOff && !running && atTop;

  return (
    <>
      {running && (
        <div ref={cur} aria-hidden="true" className="tour-cursor pointer-events-none fixed left-0 top-0 z-[90]">
          <svg viewBox="0 0 24 24" className="size-6 -translate-x-[3px] -translate-y-[2px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
            <path d="M4 2.5 L19.5 11 L12.2 12.8 L8.6 19.8 Z" fill="var(--accent)" stroke="var(--bg)" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          <div
            ref={bubble}
            className="absolute top-5 w-max max-w-[15rem] rounded-2xl rounded-tl-md bg-fg px-3.5 py-2 text-bg shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)]"
          >
            <span className="block text-[11px] font-semibold text-accent-text">{FIRST}</span>
            <span className="text-sm font-medium leading-snug">
              {text}
              <span className="tour-caret ml-px inline-block h-[1em] w-px translate-y-[0.15em] bg-current" />
            </span>
          </div>
        </div>
      )}
      {running && (
        <button
          type="button"
          onClick={stop}
          className="fixed bottom-[calc(3svh+31vw)] left-1/2 z-[90] inline-flex min-h-10 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full sm:bottom-5 border border-line bg-bg/85 px-4 text-[13px] font-medium text-muted backdrop-blur transition-colors hover:text-fg"
        >
          Skip tour
          <X className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}

      <div
        className={`fixed bottom-[calc(3svh+31vw)] left-1/2 z-[70] flex -translate-x-1/2 items-center whitespace-nowrap rounded-full border border-line bg-bg/85 pl-1 pr-1 text-[13px] font-medium text-muted backdrop-blur transition-all duration-500 sm:bottom-5 ${
          showPill ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
        aria-hidden={!showPill}
      >
        <button type="button" onClick={replay} tabIndex={showPill ? 0 : -1} className="group inline-flex min-h-10 items-center gap-2 rounded-full px-3 transition-colors hover:text-fg">
          <RotateCw className="size-3.5 transition-transform duration-500 group-hover:rotate-180" strokeWidth={2.2} aria-hidden="true" />
          take the tour again
        </button>
        <span aria-hidden="true" className="h-4 w-px bg-line" />
        <button
          type="button"
          onClick={hidePill}
          tabIndex={showPill ? 0 : -1}
          aria-label="Hide the tour button"
          className="grid size-10 place-items-center rounded-full transition-colors hover:text-fg"
        >
          <X className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
