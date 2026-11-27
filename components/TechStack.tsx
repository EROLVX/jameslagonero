import type { CSSProperties } from "react";
import SectionLabel from "./SectionLabel";
import { site } from "@/content/site";
import { STACK_ICONS } from "./stackIcons";

/** Very dark brand colours (Next.js, Vercel, GitHub…) would vanish on the dark theme: use the text colour instead. */
function hoverColor(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum < 0.3 ? "var(--fg)" : hex;
}

/**
 * TECH STACK: logo tiles grouped by category. Logos sit in a quiet grey and take their
 * brand colour on hover. Tools without an official logo show a short text mark.
 */
export default function TechStack() {
  return (
    <section id="stack" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="03" title="Tech stack" />
        <div className="border-t border-line">
          {site.stack.map((g) => (
            <div key={g.group} data-reveal className="grid gap-4 border-b border-line py-8 lg:grid-cols-[12rem_1fr] lg:gap-8">
              <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-muted lg:pt-3">{g.group}</h3>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3">
                {g.items.map((t) => {
                  const icon = t.icon ? STACK_ICONS[t.icon] : undefined;
                  return (
                    <li
                      key={t.name}
                      className="stack-tile flex h-14 items-center gap-3 rounded-2xl border border-line bg-card px-4 sm:h-28 sm:flex-col sm:justify-center sm:gap-2.5 sm:px-2 sm:text-center"
                      style={icon ? ({ "--brand": hoverColor(icon.hex) } as CSSProperties) : undefined}
                    >
                      {icon ? (
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="stack-logo size-6 shrink-0 sm:size-8" fill="currentColor">
                          <path d={icon.path} />
                        </svg>
                      ) : (
                        <span aria-hidden="true" className="stack-logo grid h-6 min-w-6 shrink-0 items-center text-[11px] font-black tracking-[-0.02em] sm:h-8 sm:text-base">
                          {t.mark}
                        </span>
                      )}
                      <span className="text-[13px] font-medium leading-tight sm:text-sm">{t.name}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
