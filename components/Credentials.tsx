"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import SectionLabel from "./SectionLabel";
import Sheet from "./Sheet";
import { site, safeHref, isPlaceholder, visible, hasCertifications, hasExperience } from "@/content/site";

type Cert = (typeof site.certifications)[number];

/** How many certificates show on the page; the rest live in "All certifications". */
const SHOWN = 3;

/**
 * EXPERIENCE & CREDENTIALS
 * - Experience: a timeline (the line draws itself as you scroll). Only when there are entries.
 * - Certifications: clean centred cards with the issuer's logo badge, title, issuer and a
 *   ‹ VIEW › link. The first three show here; "All certifications" opens the full list.
 */
export default function Credentials({ index }: { index: string }) {
  const root = useRef<HTMLElement>(null);
  const [allOpen, setAllOpen] = useState(false);
  const closeAll = useCallback(() => setAllOpen(false), []);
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

        {hasExperience && (
          <div className={both ? "mb-20" : ""}>
            {both && <h3 className="mb-8 text-xs font-medium uppercase tracking-[0.16em] text-muted">Experience</h3>}
            <div className="timeline relative ml-1 max-w-3xl">
              <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-px bg-line" />
              <span aria-hidden="true" className="timeline-line absolute bottom-2 left-0 top-2 w-px origin-top bg-accent" />
              <ol>
                {experience.map((e, i) => (
                  <li key={i} data-reveal className="relative grid gap-1 pb-10 pl-8 last:pb-0 sm:grid-cols-[8rem_1fr] sm:gap-8">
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
            <div className="mb-8 flex items-center justify-between gap-4">
              {both ? <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-muted">Certifications</h3> : <span />}
              {certs.length > SHOWN && (
                <button
                  type="button"
                  onClick={() => setAllOpen(true)}
                  className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-fg"
                >
                  All certifications ({certs.length})
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certs.slice(0, SHOWN).map((c, i) => (
                <li key={i} data-reveal>
                  <CertCard cert={c} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {allOpen &&
        createPortal(
          <Sheet
            label="All certifications"
            onClose={closeAll}
            header={
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Credentials</p>
                <h2 className="text-xl font-bold tracking-[-0.02em] sm:text-2xl">
                  All certifications <span className="text-muted">({certs.length})</span>
                </h2>
              </div>
            }
          >
            <ul className="grid gap-4 px-5 py-8 sm:grid-cols-2 sm:px-8 sm:py-10">
              {certs.map((c, i) => (
                <li key={i}>
                  <CertCard cert={c} detailed />
                </li>
              ))}
            </ul>
          </Sheet>,
          document.body
        )}
    </section>
  );
}

/** Issuer badge: the logo on a white tile (so any logo reads in both themes), or a short text mark. */
function IssuerBadge({ cert }: { cert: Cert }) {
  const logo = "logo" in cert ? cert.logo : "";
  const mark = "mark" in cert ? cert.mark : "";
  return (
    <span aria-hidden="true" className="grid size-14 place-items-center overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="size-9 object-contain" />
      ) : (
        <span className="text-[11px] font-black tracking-[0.04em] text-[#1d3f8f]">{mark || cert.issuer.slice(0, 4)}</span>
      )}
    </span>
  );
}

/** One certificate: centred card, issuer badge, title, issuer · date, ‹ VIEW › link. */
function CertCard({ cert, detailed = false }: { cert: Cert; detailed?: boolean }) {
  const canOpen = visible(cert.verify);
  const isFile = cert.verify.startsWith("/");
  const note = "note" in cert ? cert.note : "";
  return (
    <div className="overview-card flex h-full flex-col items-center gap-4 rounded-[22px] border border-line bg-card px-6 pb-5 pt-7 text-center">
      <IssuerBadge cert={cert} />
      <div className="flex flex-1 flex-col items-center gap-1.5">
        <h4 className="text-lg font-semibold leading-snug tracking-[-0.01em]">{cert.title}</h4>
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
          {cert.issuer}
          {visible(cert.date) ? <span> · {cert.date}</span> : null}
        </p>
        {detailed && note ? <p className="text-sm text-muted">{note}</p> : null}
      </div>
      {canOpen && (
        <a
          href={safeHref(cert.verify)}
          target={isPlaceholder(cert.verify) ? undefined : "_blank"}
          rel="noreferrer"
          className="group inline-flex min-h-11 items-center gap-2 px-3 text-xs font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-accent-text"
        >
          <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" strokeWidth={2} aria-hidden="true" />
          {isFile ? "View" : "Verify"}
          <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">{cert.title} certificate (opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}
