"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, DESKTOP_MOTION } from "@/lib/gsap";
import { site, safeHref, isPlaceholder } from "@/content/site";
import SectionLabel from "./SectionLabel";

type Project = (typeof site.projects)[number];

/** PROJECTS — section heading, then one scroll story per project. */
export default function Projects() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative z-10 bg-bg pt-24 sm:pt-32">
      <div className="px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <SectionLabel index="04" title="Selected work" id="work-title" />
        </div>
      </div>
      {site.projects.map((p) => (
        <ProjectStory key={p.name} project={p} />
      ))}
    </section>
  );
}

/**
 * One project told as a scroll story (pinning + scrollytelling).
 * Tablet/desktop: the block pins and its steps cross-fade as you scroll.
 * Phones & reduced motion: steps simply stack as cards (CSS in globals.css).
 */
function ProjectStory({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const n = project.steps.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n))),
        });
      });
    },
    { scope: root }
  );

  return (
    <article
      ref={root}
      aria-label={project.name}
      className="story relative border-t border-line px-4 sm:px-6 lg:px-10"
      style={{ ["--steps" as string]: n }}
    >
      <div className="story-sticky mx-auto max-w-6xl pt-24">
        {/* Header: index, name, what it is, links */}
        <header className="flex flex-col gap-6 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              {project.index} — {project.kind}
            </p>
            <h3 className="mt-3 text-[clamp(2rem,5vw,4rem)] font-black leading-[0.95] tracking-[-0.045em]">
              {project.name}
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {project.links.filter((l) => !isPlaceholder(l.href)).map((l) => (
              <a
                key={l.label}
                href={safeHref(l.href)}
                title={l.href.startsWith("[") ? l.href : undefined}
                className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink"
              >
                {l.label}
                <span aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </a>
            ))}
          </div>
        </header>

        {/* Progress bars (desktop story mode only) */}
        <div className="story-progress hidden items-center gap-2 pb-6" aria-hidden="true">
          {project.steps.map((s, i) => (
            <span key={s.title} className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
              <span
                className={`block h-full rounded-full bg-accent transition-transform duration-500 ${i <= active ? "scale-x-100" : "scale-x-0"} origin-left`}
              />
            </span>
          ))}
        </div>

        {/* Steps */}
        <ol className="story-steps flex flex-col gap-14 pb-20 md:pb-10">
          {project.steps.map((s, i) => (
            <li
              key={s.title}
              data-active={i === active}
              className="story-step grid items-center gap-6 md:grid-cols-[1fr_1.25fr] md:gap-12"
            >
              <div className="md:order-1">
                <p className="text-sm font-medium tabular-nums text-accent-text">
                  {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </p>
                <h4 className="mt-3 text-[clamp(1.5rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.03em]">{s.title}</h4>
                <p className="mt-4 max-w-md text-base leading-relaxed text-muted sm:text-lg">{s.text}</p>
                {i === n - 1 && (
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Built with">
                    {project.tags.map((t) => (
                      <li key={t} className="rounded-full bg-card px-3 py-1 text-xs font-medium text-muted">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="md:order-2">
                <Visual image={s.image} caption={s.caption} project={project.name} step={i + 1} n={n} title={s.title} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </article>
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
    <figure className="overflow-hidden rounded-2xl border border-line bg-card transition-transform duration-500 hover:-translate-y-1">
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
