"use client";

import { useRef, useState } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { site } from "@/content/site";

/**
 * SKILLS — sticky content animation.
 * Left: a sticky "What I do" heading with a 01 → 05 counter.
 * Right: the skills scroll past; the one in the middle of the screen is lit,
 * and the counter ticks to match.
 */
export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const total = site.skills.length;

  useGSAP(
    () => {
      const items = gsap_toArray(root.current, ".skill-item");
      items.forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        });
      });
    },
    { scope: root }
  );

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section id="skills" ref={root} className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[1fr_1.35fr] md:gap-16">
        {/* Sticky side: bar on phones, column on desktop */}
        <div className="sticky top-16 z-10 -mx-4 flex items-baseline justify-between border-b border-line bg-bg/90 px-4 py-4 backdrop-blur md:top-28 md:mx-0 md:block md:h-fit md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
          <div className="flex items-baseline gap-4">
            <span className="text-xs font-medium text-muted">02</span>
            <h2 className="text-2xl font-black tracking-[-0.04em] md:text-[clamp(2.2rem,5vw,4.5rem)] md:leading-none">What I do</h2>
          </div>
          <p className="font-black tabular-nums tracking-[-0.05em] md:mt-10" aria-live="polite">
            <span className="text-2xl text-accent-text md:text-[clamp(4rem,9vw,8rem)] md:leading-none">{pad(active + 1)}</span>
            <span className="ml-2 text-sm text-muted md:text-xl">/ {pad(total)}</span>
          </p>
        </div>

        <ol className="md:pt-[10svh]">
          {site.skills.map((s, i) => (
            <li
              key={s.title}
              className={`skill-item flex min-h-[38svh] flex-col justify-center border-b border-line py-10 transition-opacity duration-500 md:min-h-[46svh] ${
                i === active ? "opacity-100" : "opacity-35"
              }`}
            >
              <h3 className="text-[clamp(1.6rem,3.6vw,2.75rem)] font-bold leading-tight tracking-[-0.03em]">{s.title}</h3>
              <p className="mt-4 max-w-md text-base leading-relaxed text-muted sm:text-lg">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Bottom fade: sticks to the bottom of the screen while this section is in view,
          so the next skills dissolve into the background as they scroll up. */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky bottom-0 z-20 -mx-4 -mt-48 h-48 bg-gradient-to-t from-bg via-bg/80 to-transparent sm:-mx-6 lg:-mx-10"
      />
    </section>
  );
}

function gsap_toArray(scope: HTMLElement | null, selector: string): HTMLElement[] {
  return scope ? Array.from(scope.querySelectorAll<HTMLElement>(selector)) : [];
}
