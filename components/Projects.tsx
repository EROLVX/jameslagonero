"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, IceCreamCone, Lock, Pointer, ShieldCheck, X, type LucideIcon } from "lucide-react";
import { GitHubLogo } from "./BrandIcons";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { site, safeHref, isPlaceholder } from "@/content/site";
import SectionLabel from "./SectionLabel";

type Project = (typeof site.projects)[number];

const ICONS: Record<string, LucideIcon> = { shield: ShieldCheck, icecream: IceCreamCone };

/**
 * PROJECTS — a fan of cards.
 * One card sits in front; the others tilt behind it. Click a back card (or use the
 * arrows / ← → keys) to bring it forward. The fan opens as you scroll into the section.
 * "View project" opens a details panel with the full story.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const projects = site.projects;
  const n: number = projects.length;
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [overview, setOverview] = useState(false);
  const closeDetails = useCallback(() => setOpen(null), []);
  const closeOverview = useCallback(() => setOverview(false), []);

  // Animation bookkeeping (refs, so they never cause re-renders)
  const prevFront = useRef(0);
  const dirRef = useRef(-1); // last travel direction; -1 at start so the back card peeks on the right
  const spread = useRef(1); // 0 = stacked, 1 = fanned (opens on scroll)
  const busy = useRef(false);
  const reduced = useRef(false);

  /** Where a card sits relative to the front card: 0 = front, +1 = right, -1 = left */
  const posOf = useCallback(
    (i: number, f: number) => {
      if (n === 2) return i === f ? 0 : -dirRef.current; // with two cards, the back one sits opposite the last move
      let pos = i - f;
      if (pos > n / 2) pos -= n;
      if (pos < -n / 2) pos += n;
      return pos;
    },
    [n]
  );

  /**
   * Resting pose for a card at a given position.
   * Straight stack: no rotation, side cards stay level (vertically centred) and
   * tuck in close behind the front card, a little smaller and dimmer.
   */
  const pose = useCallback((pos: number) => {
    const w = fanRef.current?.clientWidth ?? 400;
    const offset = w * (window.innerWidth >= 640 ? 0.4 : 0.3);
    const a = Math.abs(pos);
    const s = spread.current;
    return { x: pos * offset * s, y: 0, rotation: 0, scale: 1 - a * 0.1, opacity: 1 - a * 0.5 };
  }, []);

  /** Snap every card to its resting pose (no animation) */
  const settle = useCallback(
    (f: number) => {
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const pos = posOf(i, f);
        gsap.set(el, { ...pose(pos), zIndex: 10 - Math.abs(pos) });
      });
    },
    [posOf, pose]
  );

  // First paint, resizing, and the fan opening as you scroll in
  useGSAP(
    () => {
      reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      settle(0);
      const ro = new ResizeObserver(() => {
        if (!busy.current) settle(prevFront.current);
      });
      if (fanRef.current) ro.observe(fanRef.current);

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const proxy = { s: 0 };
        spread.current = 0;
        settle(prevFront.current);
        gsap.to(proxy, {
          s: 1,
          ease: "none",
          scrollTrigger: { trigger: fanRef.current, start: "top 85%", end: "top 40%", scrub: true },
          onUpdate: () => {
            spread.current = proxy.s;
            if (!busy.current) settle(prevFront.current);
          },
        });
        return () => {
          spread.current = 1;
        };
      });
      return () => ro.disconnect();
    },
    { scope: root }
  );

  // The swap: one continuous glide. Every card moves to its new place together with a soft
  // ease-in-out; the incoming card takes the top a third of the way in, and its content settles.
  // Rapid clicks hand over from wherever the cards are, so it never jumps.
  useEffect(() => {
    const out = prevFront.current;
    const inn = front;
    if (out === inn) return;
    prevFront.current = inn;

    if (reduced.current) {
      settle(inn);
      return;
    }

    busy.current = true;
    const D = 0.75;
    const tl = gsap.timeline({
      onComplete: () => {
        busy.current = false;
        settle(inn);
      },
    });
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const pos = posOf(i, inn);
      const { opacity, ...place } = pose(pos);
      tl.to(el, { ...place, duration: D, ease: "power3.inOut", overwrite: "auto" }, 0);
      tl.set(el, { zIndex: i === inn ? 20 : 10 - Math.abs(pos) }, D * 0.32);
      // Fades are separate so nothing is see-through while it's on top:
      // the incoming card turns solid right away; the others dim only once they're behind.
      if (i === inn) tl.to(el, { opacity, duration: 0.22, ease: "power1.out" }, 0);
      else tl.to(el, { opacity, duration: 0.4, ease: "power1.inOut" }, D * 0.32);
    });
    const incoming = cardRefs.current[inn];
    if (incoming) {
      tl.fromTo(
        incoming.querySelectorAll("[data-stagger]"),
        { opacity: 0.3, y: 8 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.035, ease: "power2.out", overwrite: "auto" },
        D * 0.35
      );
    }
    return () => {
      tl.kill();
      busy.current = false;
      // never leave a card's text half-faded if the swap was interrupted
      const stagger = fanRef.current?.querySelectorAll("[data-stagger]");
      if (stagger) gsap.set(stagger, { clearProps: "opacity,transform" });
    };
  }, [front, posOf, pose, settle]);

  const go = useCallback(
    (dir: number) => {
      dirRef.current = dir;
      setFront((f) => (f + dir + n) % n);
    },
    [n]
  );
  const bringForward = (i: number) => {
    dirRef.current = posOf(i, front) > 0 ? 1 : -1;
    setFront(i);
  };

  // Swipe on touch screens: the front card follows your finger, then flicks to the next one
  const drag = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" || n < 2) return;
    drag.current = e.clientX;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (drag.current === null || busy.current) return;
    const dx = e.clientX - drag.current;
    const el = cardRefs.current[front];
    if (el) gsap.set(el, { x: dx * 0.6 });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (drag.current === null) return;
    const dx = e.clientX - drag.current;
    drag.current = null;
    if (Math.abs(dx) > 60) {
      go(dx < 0 ? 1 : -1);
      // They've learned the gesture: never show the swipe guide again on this device
      try {
        localStorage.setItem(SWIPE_SEEN_KEY, "1");
      } catch {}
    } else {
      const el = cardRefs.current[front];
      if (el) gsap.to(el, { ...pose(0), duration: 0.5, ease: "expo.out" });
    }
  };

  return (
    <section id="work" ref={root} aria-labelledby="work-title" className="relative z-10 overflow-hidden bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-6">
          <SectionLabel index="04" title="Selected work" id="work-title" />
          {/* Arrows: tablet & desktop only. Phones swipe instead (see SwipeGuide). */}
          {n > 1 && (
            <div className="mb-12 hidden items-center gap-2 sm:mb-16 sm:flex">
              <AllProjectsButton onClick={() => setOverview(true)} />
              <ArrowButton label="Previous project" onClick={() => go(-1)} Icon={ArrowLeft} />
              <ArrowButton label="Next project" onClick={() => go(1)} Icon={ArrowRight} />
            </div>
          )}
        </div>

        {/* The fan. Card poses are set and animated by GSAP (above). */}
        <div
          ref={fanRef}
          className="fan relative mx-auto max-w-[460px] touch-pan-y pb-8"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {projects.map((p, i) => {
            const isFront = i === front;
            return (
              <article
                key={p.name}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                aria-label={p.name}
                aria-hidden={!isFront}
                onClick={() => !isFront && bringForward(i)}
                className={`fan-card ${isFront ? "relative" : "absolute inset-x-0 top-0 h-full cursor-pointer"}`}
              >
                <Card project={p} isFront={isFront} onView={() => setOpen(i)} />
              </article>
            );
          })}
          {n > 1 && <SwipeGuide fanRef={fanRef} />}
        </div>

        {/* Dots (clickable). On phones the arrows sit either side of them, within thumb reach. */}
        {n > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <span className="sm:hidden">
              <ArrowButton label="Previous project" onClick={() => go(-1)} Icon={ArrowLeft} />
            </span>
            <div className="flex justify-center gap-1">
              {projects.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => i !== front && bringForward(i)}
                  aria-label={`Show ${p.name}`}
                  aria-current={i === front}
                  className="grid h-6 place-items-center px-1"
                >
                  <span className={`block h-1.5 rounded-full transition-all duration-500 ${i === front ? "w-6 bg-accent" : "w-1.5 bg-line"}`} />
                </button>
              ))}
            </div>
            <span className="sm:hidden">
              <ArrowButton label="Next project" onClick={() => go(1)} Icon={ArrowRight} />
            </span>
          </div>
        )}
        {n > 1 && (
          <div className="mt-3 flex justify-center sm:hidden">
            <AllProjectsButton onClick={() => setOverview(true)} />
          </div>
        )}
      </div>

      {overview && createPortal(<AllProjectsPanel onClose={closeOverview} onPick={setOpen} />, document.body)}
      {open !== null && createPortal(<ProjectPanel project={projects[open]} onClose={closeDetails} />, document.body)}
    </section>
  );
}

const SWIPE_SEEN_KEY = "erolvx-swipe-seen";

/**
 * Phones only: a small hand-in-a-circle that glides left/right over the cards
 * with "Swipe to see more". Appears when the cards come into view, and closes
 * as soon as you scroll, tap or swipe. After one real swipe it never shows again.
 */
function SwipeGuide({ fanRef }: { fanRef: React.RefObject<HTMLDivElement | null> }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const fan = fanRef.current;
    if (!fan) return;
    const isPhone = window.matchMedia("(max-width: 639px) and (pointer: coarse)").matches;
    let seen = false;
    try {
      seen = localStorage.getItem(SWIPE_SEEN_KEY) === "1";
    } catch {}
    if (!isPhone || seen) return;

    let visible = false;
    let shownAtY = 0;
    const hide = () => {
      if (visible) {
        visible = false;
        setShow(false);
      }
    };
    // Open when the cards are mostly on screen
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !visible) {
          try {
            if (localStorage.getItem(SWIPE_SEEN_KEY) === "1") return;
          } catch {}
          visible = true;
          shownAtY = window.scrollY;
          setShow(true);
        } else if (!entry.isIntersecting) hide();
      },
      { threshold: 0.6 }
    );
    io.observe(fan);
    // Close on a real scroll (a few px of jitter is ignored) or any touch on the cards
    const onScroll = () => {
      if (visible && Math.abs(window.scrollY - shownAtY) > 40) hide();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    fan.addEventListener("pointerdown", hide);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      fan.removeEventListener("pointerdown", hide);
    };
  }, [fanRef]);

  return (
    <div
      aria-hidden="true"
      className={`swipe-guide pointer-events-none absolute inset-x-0 top-[42%] z-30 flex flex-col items-center gap-2 transition-opacity duration-300 ${
        show ? "opacity-100" : "opacity-0"
      }`}
    >
      <span className="swipe-guide-hand grid size-12 place-items-center rounded-full bg-fg text-bg shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        <Pointer className="size-5" strokeWidth={2} />
      </span>
      <span className="rounded-full bg-fg/90 px-3 py-1 text-xs font-medium text-bg">Swipe to see more</span>
    </div>
  );
}

function AllProjectsButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group mr-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-fg"
    >
      All projects
      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

function ArrowButton({ label, onClick, Icon }: { label: string; onClick: () => void; Icon: LucideIcon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-11 place-items-center rounded-full border border-line text-fg transition-colors hover:border-fg"
    >
      <Icon className="size-4" strokeWidth={2} />
    </button>
  );
}

function AppIcon({ icon, logo, size = "md" }: { icon: string; logo?: string; size?: "md" | "lg" }) {
  const Icon = ICONS[icon] ?? ShieldCheck;
  if (logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logo}
        alt=""
        aria-hidden="true"
        data-icon
        className={`shrink-0 rounded-[22%] border border-line object-cover ${size === "lg" ? "size-16" : "size-14"}`}
      />
    );
  }
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-[22%] bg-accent text-accent-ink shadow-[inset_0_-2px_0_rgba(0,0,0,0.12)] ${
        size === "lg" ? "size-16" : "size-14"
      }`}
      aria-hidden="true"
    >
      <Icon className={size === "lg" ? "size-8" : "size-7"} strokeWidth={2} />
    </span>
  );
}

function Badge({ children, strong = false }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-bl-lg rounded-tr-lg border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] ${
        strong ? "border-fg bg-fg text-bg" : "border-line text-muted"
      }`}
    >
      {children}
    </span>
  );
}

/** How people can get it: download button or a private badge */
function Status({ status }: { status: Project["status"] }) {
  if (status.type === "private") {
    return (
      <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-muted">
        <Lock className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
        {status.label}
      </span>
    );
  }
  if (status.type === "link" && "href" in status && !isPlaceholder(status.href)) {
    return (
      <a
        href={status.href}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-fg transition-colors hover:border-fg"
      >
        {status.href.includes("github.com") ? (
          <GitHubLogo className="size-4" />
        ) : (
          <ArrowUpRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
        )}
        {status.label}
      </a>
    );
  }
  if ("href" in status && !isPlaceholder(status.href)) {
    return (
      <a
        href={safeHref(status.href)}
        download
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-fg transition-colors hover:border-fg"
      >
        <Download className="size-4" strokeWidth={2} aria-hidden="true" />
        {status.label}
      </a>
    );
  }
  return null;
}

function Card({ project, isFront, onView }: { project: Project; isFront: boolean; onView: () => void }) {
  return (
    <div className="card-inner flex h-full min-h-[360px] flex-col gap-5 rounded-[28px] border border-line bg-card p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] sm:p-7">
      <div data-stagger className="flex flex-wrap gap-1.5">
        <Badge strong>{project.index}</Badge>
        {project.badges.map((b) => (
          <Badge key={b}>{b}</Badge>
        ))}
      </div>

      <div data-stagger className="flex items-center gap-4">
        <AppIcon icon={project.icon} logo={"logo" in project ? project.logo : undefined} />
        <h3 className="text-xl font-bold leading-tight tracking-[-0.02em] sm:text-2xl">{project.title}</h3>
      </div>

      <p data-stagger className="text-base leading-relaxed text-muted">{project.summary}</p>

      <ul data-stagger className="flex flex-wrap gap-1.5" aria-label="Built with">
        {project.tags.slice(0, 4).map((t) => (
          <li key={t} className="rounded-full bg-bg px-2.5 py-1 text-xs font-medium text-muted">
            {t}
          </li>
        ))}
      </ul>

      <div data-stagger className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onView();
          }}
          tabIndex={isFront ? 0 : -1}
          className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
        >
          View project
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2.2} aria-hidden="true" />
        </button>
        <Status status={project.status} />
      </div>
    </div>
  );
}

/* ─────────── Sheets (details panel + all-projects overview) ─────────── */

// Several sheets can be open at once (overview → project details), so scroll locking
// and Escape are shared: only the top sheet reacts to Escape, and the page unlocks
// when the last sheet closes.
const sheetStack: number[] = [];
let sheetSeq = 0;

/** A panel that slides up over the page. Closes with ✕, Escape, or a click outside. */
function Sheet({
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

/** Details panel: the full story, stack and links of one project. */
function ProjectPanel({ project, onClose }: { project: Project; onClose: () => void }) {
  const n = project.steps.length;
  const links = project.links.filter((l) => !isPlaceholder(l.href));

  return (
    <Sheet
      label={`${project.name} details`}
      layer={70}
      onClose={onClose}
      header={
        <>
          <AppIcon icon={project.icon} logo={"logo" in project ? project.logo : undefined} />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{project.kind}</p>
            <h2 className="truncate text-xl font-bold tracking-[-0.02em] sm:text-2xl">{project.title}</h2>
          </div>
        </>
      }
    >
      <div className="px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-wrap gap-1.5">
          {project.badges.map((b) => (
            <Badge key={b}>{b}</Badge>
          ))}
        </div>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">{project.summary}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Status status={project.status} />
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium transition-colors hover:border-fg"
            >
              {l.label}
              <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
            </a>
          ))}
        </div>

        {/* The story */}
        <ol className="mt-12 flex flex-col gap-14">
          {project.steps.map((s, i) => (
            <li key={s.title} className="grid items-center gap-6 md:grid-cols-[1fr_1.2fr] md:gap-10">
              <div>
                <p className="text-sm font-medium tabular-nums text-accent-text">
                  {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-2xl font-bold leading-tight tracking-[-0.03em] sm:text-3xl">{s.title}</h3>
                <p className="mt-3 max-w-md text-base leading-relaxed text-muted sm:text-lg">{s.text}</p>
              </div>
              <Visual image={s.image} caption={s.caption} project={project.name} step={i + 1} n={n} title={s.title} />
            </li>
          ))}
        </ol>

        <div className="mt-14 border-t border-line pt-6">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Built with</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <li key={t} className="rounded-full border border-line bg-card px-3.5 py-1.5 text-sm font-medium">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Sheet>
  );
}

/** "All projects": a clean grid of every project. Picking one opens its details on top. */
function AllProjectsPanel({ onClose, onPick }: { onClose: () => void; onPick: (i: number) => void }) {
  const projects = site.projects;
  return (
    <Sheet
      label="All projects"
      layer={60}
      onClose={onClose}
      header={
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Selected work</p>
          <h2 className="text-xl font-bold tracking-[-0.02em] sm:text-2xl">
            All projects <span className="text-muted">({projects.length})</span>
          </h2>
        </div>
      }
    >
      <ul className="grid gap-4 px-5 py-8 sm:grid-cols-2 sm:px-8 sm:py-10">
        {projects.map((p, i) => (
          <li key={p.name}>
            <button
              type="button"
              onClick={() => onPick(i)}
              className="overview-card group flex h-full w-full flex-col gap-4 rounded-[22px] border border-line bg-card p-5 text-left sm:p-6"
            >
              <div className="flex items-center gap-4">
                <AppIcon icon={p.icon} logo={"logo" in p ? p.logo : undefined} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium tabular-nums text-muted">{p.index}</p>
                  <h3 className="text-lg font-bold leading-tight tracking-[-0.02em]">{p.title}</h3>
                </div>
                <ArrowUpRight
                  className="size-5 shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-text"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm leading-relaxed text-muted">{p.summary}</p>
              <div className="mt-auto flex flex-wrap gap-1.5">
                {p.badges.map((b) => (
                  <Badge key={b}>{b}</Badge>
                ))}
              </div>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

/**
 * Screenshot frame. Shows the image if set; otherwise a clean designed panel
 * (project name + step title on a dot grid) so the live site never shows "[placeholder]" text.
 */
function Visual({ image, caption, project, step, n, title }: {
  image: string; caption: string; project: string; step: number; n: number; title: string;
}) {
  const pad = (x: number) => String(x).padStart(2, "0");
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-card">
      <div className="flex h-8 items-center gap-1.5 border-b border-line px-3" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
      </div>
      <div className="aspect-[16/10]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={caption} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div
            aria-hidden="true"
            className="relative flex h-full flex-col justify-between bg-[radial-gradient(circle,var(--line)_1px,transparent_1.5px)] bg-[length:14px_14px] p-6 sm:p-8"
          >
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted">{project}</span>
            <div>
              <span className="block text-[clamp(3rem,7vw,5.5rem)] font-black leading-none tracking-[-0.05em] text-accent-text">
                {pad(step)}
                <span className="text-[0.35em] text-muted">/{pad(n)}</span>
              </span>
              <span className="mt-2 block text-lg font-semibold tracking-[-0.02em] text-fg sm:text-xl">{title}</span>
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}
