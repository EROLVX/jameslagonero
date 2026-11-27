"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Download, IceCreamCone, Lock, ShieldCheck, type LucideIcon } from "lucide-react";
import { GitHubLogo } from "./BrandIcons";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { site, safeHref, isPlaceholder } from "@/content/site";
import SectionLabel from "./SectionLabel";
import Sheet from "./Sheet";

type Project = (typeof site.projects)[number];

const ICONS: Record<string, LucideIcon> = { shield: ShieldCheck, icecream: IceCreamCone };

/**
 * PROJECTS: sticky stacking cards.
 * Each project is a wide card that sticks near the top as you scroll; the next one slides
 * up over it, and the cards underneath shrink a touch and dim so the stack reads as depth.
 * Pure CSS sticky does the stacking (works on phones and with reduced motion); GSAP only adds
 * the shrink/dim. "View project" opens the details panel; "All projects" opens the overview.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const projects = site.projects;
  const [open, setOpen] = useState<number | null>(null);
  const [overview, setOverview] = useState(false);
  const closeDetails = useCallback(() => setOpen(null), []);
  const closeOverview = useCallback(() => setOverview(false), []);

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>(".stack-item", root.current);
      const n = items.length;
      if (n < 2) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        items.slice(0, -1).forEach((item, i) => {
          const card = item.querySelector(".stack-card");
          const shade = item.querySelector(".stack-shade");
          // From when the next card starts coming up until the last card has landed
          const st = { trigger: items[i + 1], start: "top bottom", endTrigger: items[n - 1], end: "top 40%", scrub: true };
          gsap.to(card, { scale: 1 - (n - 1 - i) * 0.04, ease: "none", scrollTrigger: st });
          gsap.to(shade, { opacity: 0.55, ease: "none", scrollTrigger: { ...st } });
        });
      });
    },
    { scope: root }
  );

  return (
    <section id="work" ref={root} aria-labelledby="work-title" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-6">
          <SectionLabel index="04" title="Projects" id="work-title" />
          <div className="mb-12 sm:mb-16">
            <AllProjectsButton onClick={() => setOverview(true)} />
          </div>
        </div>

        <ol className="stack">
          {projects.map((p, i) => (
            <li
              key={p.name}
              className="stack-item sticky pb-[8svh] last:pb-0"
              style={{ top: `calc(var(--stack-top) + ${i} * var(--stack-step))` }}
            >
              <StackCard project={p} onView={() => setOpen(i)} />
            </li>
          ))}
        </ol>
      </div>

      {overview && createPortal(<AllProjectsPanel onClose={closeOverview} onPick={setOpen} />, document.body)}
      {open !== null && createPortal(<ProjectPanel project={projects[open]} onClose={closeDetails} />, document.body)}
    </section>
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

/** First screenshot from the project's story, if any (used as the card's cover) */
function coverOf(project: Project) {
  return project.steps.map((st) => st.image).find(Boolean) ?? "";
}

function StackCard({ project, onView }: { project: Project; onView: () => void }) {
  const cover = coverOf(project);
  return (
    <article
      aria-label={project.name}
      className="stack-card relative grid origin-top overflow-hidden rounded-[28px] border border-line bg-card shadow-[0_-20px_50px_-30px_rgba(0,0,0,0.5)] sm:min-h-[400px] sm:grid-cols-[1.15fr_1fr]"
    >
      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <div className="flex flex-wrap gap-1.5">
          <Badge strong>{project.index}</Badge>
          {project.badges.map((b) => (
            <Badge key={b}>{b}</Badge>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <AppIcon icon={project.icon} logo={"logo" in project ? project.logo : undefined} />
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
            onClick={onView}
            className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
          >
            View project
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2.2} aria-hidden="true" />
          </button>
          <Status status={project.status} />
        </div>
      </div>

      {/* Cover (tablet & desktop): a screenshot if the project has one, otherwise its logo on a dot grid */}
      <div aria-hidden="true" className="relative hidden border-l border-line sm:block">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover object-top" loading="lazy" />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle,var(--line)_1px,transparent_1.5px)] bg-[length:14px_14px]">
            <div className="scale-[1.6]">
              <AppIcon icon={project.icon} logo={"logo" in project ? project.logo : undefined} size="lg" />
            </div>
          </div>
        )}
      </div>

      {/* Dims the card as the next one slides over it (animated in Projects) */}
      <span aria-hidden="true" className="stack-shade pointer-events-none absolute inset-0 bg-bg opacity-0" />
    </article>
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
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Projects</p>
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
