"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import SectionLabel from "./SectionLabel";
import { site, isPlaceholder } from "@/content/site";

/** EXPERIENCE — a short timeline. The vertical line draws itself as you scroll. */
export default function Experience({ index }: { index: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".timeline-line",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: ".timeline", start: "top 75%", end: "bottom 60%", scrub: true },
          }
        );
      });
    },
    { scope: root }
  );

  return (
    <section id="experience" ref={root} className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index={index} title="Experience" />
        <div className="timeline relative ml-1 max-w-3xl">
          <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-px bg-line" />
          <span aria-hidden="true" className="timeline-line absolute bottom-2 left-0 top-2 w-px origin-top bg-accent" />
          <ol>
            {site.experience.filter((e) => !isPlaceholder(e.role)).map((e, i) => (
              <li key={i} data-reveal className="relative grid gap-1 pb-12 pl-8 last:pb-0 sm:grid-cols-[8rem_1fr] sm:gap-8">
                <span aria-hidden="true" className="absolute -left-[4.5px] top-2 size-2.5 rounded-full bg-accent ring-4 ring-bg" />
                <span className="text-sm font-medium tabular-nums text-muted sm:pt-1">{e.year}</span>
                <div>
                  <h3 className="text-xl font-bold tracking-[-0.02em]">{e.role}</h3>
                  <p className="mt-1 text-muted">{e.org}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
