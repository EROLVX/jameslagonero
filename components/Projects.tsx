"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, IceCreamCone, Lock, ShieldCheck, X, type LucideIcon } from "lucide-react";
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
  const projects = site.projects;
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const n = projects.length;

  // Fan opens with scroll: cards start stacked straight and spread to their places
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".fan-spread", {
          "--spread": 0,
          ease: "none",
          scrollTrigger: { trigger: ".fan", start: "top 85%", end: "top 35%", scrub: true },
        });
      });
    },
    { scope: root }
  );

  const go = useCallback((dir: number) => setFront((f) => (f + dir + n) % n), [n]);

  return (
    <section id="work" ref={root} aria-labelledby="work-title" className="relative z-10 overflow-hidden bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-6">
          <SectionLabel index="04" title="Selected work" id="work-title" />
          {n > 1 && (
            <div className="mb-12 flex gap-2 sm:mb-16">
              <ArrowButton label="Previous project" onClick={() => go(-1)} Icon={ArrowLeft} />
              <ArrowButton label="Next project" onClick={() => go(1)} Icon={ArrowRight} />
            </div>
          )}
        </div>

        {/* The fan. --spread (0 → 1) is animated on scroll; each card's place is derived from it. */}
        <div
          className="fan fan-spread relative mx-auto max-w-[460px] pb-8"
          style={{ ["--spread" as string]: 1 }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
        >
          {projects.map((p, i) => {
            // position relative to the front card: 0 = front, 1 = right, -1 = left …
            let pos = i - front;
            if (pos > n / 2) pos -= n;
            if (pos < -n / 2) pos += n;
            const isFront = pos === 0;
            return (
              <article
                key={p.name}
                aria-label={p.name}
                aria-hidden={!isFront}
                onClick={() => !isFront && setFront(i)}
                className={`fan-card ${isFront ? "relative" : "absolute inset-x-0 top-0 h-full cursor-pointer"}`}
                style={{
                  ["--pos" as string]: pos,
                  ["--apos" as string]: Math.abs(pos),
                  zIndex: 10 - Math.abs(pos),
                }}
              >
                <Card project={p} isFront={isFront} onView={() => setOpen(i)} />
              </article>
            );
          })}
        </div>

        {/* Dots */}
        {n > 1 && (
          <div className="mt-6 flex justify-center gap-2" aria-hidden="true">
            {projects.map((p, i) => (
              <span key={p.name} className={`h-1.5 rounded-full transition-all duration-500 ${i === front ? "w-6 bg-accent" : "w-1.5 bg-line"}`} />
            ))}
          </div>
        )}
      </div>

      {open !== null &&
        createPortal(<ProjectPanel project={projects[open]} onClose={() => setOpen(null)} />, document.body)}
    </section>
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

function AppIcon({ icon, size = "md" }: { icon: string; size?: "md" | "lg" }) {
  const Icon = ICONS[icon] ?? ShieldCheck;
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
    <div className="flex h-full min-h-[360px] flex-col gap-5 rounded-[28px] border border-line bg-card p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] sm:p-7">
      <div className="flex flex-wrap gap-1.5">
        <Badge strong>{project.index}</Badge>
        {project.badges.map((b) => (
          <Badge key={b}>{b}</Badge>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <AppIcon icon={project.icon} />
        <h3 className="text-xl font-bold leading-tight tracking-[-0.02em] sm:text-2xl">{project.title}</h3>
      </div>

      <p className="text-base leading-relaxed text-muted">{project.summary}</p>

      <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
        {project.tags.slice(0, 4).map((t) => (
          <li key={t} className="rounded-full bg-bg px-2.5 py-1 text-xs font-medium text-muted">
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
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

/** Details panel: slides up over the page with the full story, stack and links. */
function ProjectPanel({ project, onClose }: { project: Project; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);
  const n = project.steps.length;
  const links = project.links.filter((l) => !isPlaceholder(l.href));

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    window.dispatchEvent(new Event("scroll-lock"));
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => setShown(true));
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      window.dispatchEvent(new Event("scroll-unlock"));
      prevFocus?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={`${project.name} details`}>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      {/* Sheet */}
      <div
        data-lenis-prevent
        className={`absolute inset-x-0 bottom-0 top-10 overflow-y-auto overscroll-contain rounded-t-[28px] border-t border-line bg-bg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:inset-x-6 sm:top-14 lg:inset-x-[max(2.5rem,calc((100vw-64rem)/2))] ${
          shown ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-bg/85 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <AppIcon icon={project.icon} />
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{project.kind}</p>
              <h2 className="truncate text-xl font-bold tracking-[-0.02em] sm:text-2xl">{project.title}</h2>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line transition-colors hover:border-fg"
          >
            <X className="size-4" strokeWidth={2.2} />
          </button>
        </div>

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
      </div>
    </div>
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
