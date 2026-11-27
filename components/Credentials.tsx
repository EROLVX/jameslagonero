"use client";

import { useRef } from "react";
import { ArrowUpRight, Award } from "lucide-react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import SectionLabel from "./SectionLabel";
import { site, safeHref, isPlaceholder, visible, hasCertifications, hasExperience } from "@/content/site";

/**
 * EXPERIENCE & CREDENTIALS: one section, two halves.
 * Left: experience timeline (the line draws itself as you scroll).
 * Right: certification cards with a Verify link.
 * Each half appears only when it has real entries; with just one half, it spans the full width.
 */
export default function Credentials({ index }: { index: string }) {
  const root = useRef<HTMLElement>(null);
  const experience = site.experience.filter((e) => visible(e.role));
  const certs = site.certifications.filter((c) => visible(c.title));
  const both = hasExperience && hasCertifications;
  const title = both ? "Experience & credentials" : hasExperience ? "Experience" : "Certifications";

  useGSAP(
    () => {
      if (!hasExperience) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".timeline-line",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 75%", end: "bottom 60%", scrub: true } }
        );
      });
    },
    { scope: root }
  );

  return (
    <section id="credentials" ref={root} className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index={index} title={title} />
        <div className={`grid gap-14 ${both ? "lg:grid-cols-[1fr_1fr] lg:gap-16" : ""}`}>
          {hasExperience && (
            <div>
              {both && <h3 className="mb-8 text-xs font-medium uppercase tracking-[0.16em] text-muted">Experience</h3>}
              <div className="timeline relative ml-1">
                <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-px bg-line" />
                <span aria-hidden="true" className="timeline-line absolute bottom-2 left-0 top-2 w-px origin-top bg-accent" />
                <ol>
                  {experience.map((e, i) => (
                    <li key={i} data-reveal className="relative grid gap-1 pb-10 pl-8 last:pb-0 sm:grid-cols-[7rem_1fr] sm:gap-6">
                      <span aria-hidden="true" className="absolute -left-[4.5px] top-2 size-2.5 rounded-full bg-accent ring-4 ring-bg" />
                      <span className="text-sm font-medium tabular-nums text-muted sm:pt-1">{e.year}</span>
                      <div>
                        <h4 className="text-xl font-bold tracking-[-0.02em]">{e.role}</h4>
                        <p className="mt-1 text-muted">{e.org}</p>
                        {e.text ? <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{e.text}</p> : null}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {hasCertifications && (
            <div>
              {both && <h3 className="mb-8 text-xs font-medium uppercase tracking-[0.16em] text-muted">Certifications</h3>}
              <ul className={`grid gap-3 ${both ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
                {certs.map((c, i) => {
                  const canVerify = visible(c.verify);
                  // A file we host → "View"; an issuer's verification page → "Verify"
                  const isFile = c.verify.startsWith("/");
                  const note = "note" in c ? c.note : "";
                  return (
                    <li key={i} data-reveal>
                      <div className="flex items-center gap-4 rounded-[20px] border border-line bg-card p-4 sm:p-5">
                        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[22%] bg-accent text-accent-ink">
                          <Award className="size-5" strokeWidth={2} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold leading-snug">{c.title}</h4>
                          <p className="mt-0.5 text-sm text-muted">
                            {c.issuer}
                            {visible(c.date) ? <span> · {c.date}</span> : null}
                          </p>
                          {note ? <p className="mt-1 text-xs font-medium uppercase tracking-[0.1em] text-muted/80">{note}</p> : null}
                        </div>
                        {canVerify && (
                          <a
                            href={safeHref(c.verify)}
                            target={isPlaceholder(c.verify) ? undefined : "_blank"}
                            rel="noreferrer"
                            className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium text-accent-text underline-offset-4 hover:underline"
                          >
                            {isFile ? "View" : "Verify"} <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
                            <span className="sr-only">{c.title} certificate</span>
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
