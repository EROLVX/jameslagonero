"use client";

import { useCallback, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import SectionLabel from "./SectionLabel";
import Sheet from "./Sheet";
import { site } from "@/content/site";
import { STACK_ICONS } from "./stackIcons";

type Tool = (typeof site.stack)[number]["items"][number];

const all = site.stack.flatMap((g) => g.items);
const top = all.filter((t) => t.top);
const more = all.length - top.length;

/** Very dark brand colours (Next.js, Vercel, GitHub…) would vanish on the dark theme: use the text colour instead. */
function hoverColor(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum < 0.3 ? "var(--fg)" : hex;
}

/** One small chip: tiny grey logo + name. The logo takes its brand colour on hover. */
function ToolChip({ tool }: { tool: Tool }) {
  const icon = tool.icon ? STACK_ICONS[tool.icon] : undefined;
  return (
    <li
      className="stack-chip inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-card px-3 text-sm font-medium"
      style={icon ? ({ "--brand": hoverColor(icon.hex) } as CSSProperties) : undefined}
    >
      {icon && (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="stack-logo size-4 shrink-0" fill="currentColor">
          <path d={icon.path} />
        </svg>
      )}
      {tool.name}
    </li>
  );
}

/**
 * TECH STACK: the main tools as small chips, with "View all" (and a "+ N more" chip)
 * opening every tool grouped by category.
 */
export default function TechStack() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <section id="stack" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-4">
          <SectionLabel index="03" title="Tech stack" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group mb-12 inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-fg sm:mb-16"
          >
            View all
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <ul data-reveal className="flex flex-wrap gap-2 sm:gap-2.5">
          {top.map((t) => (
            <ToolChip key={t.name} tool={t} />
          ))}
          {more > 0 && (
            <li>
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-10 items-center rounded-lg border border-dashed border-line px-3 text-sm font-medium text-muted transition-colors hover:border-fg hover:text-fg"
              >
                + {more} more
              </button>
            </li>
          )}
        </ul>
      </div>

      {open &&
        createPortal(
          <Sheet
            label="Full tech stack"
            onClose={close}
            header={
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Tech stack</p>
                <h2 className="text-xl font-bold tracking-[-0.02em] sm:text-2xl">
                  Everything I use <span className="text-muted">({all.length})</span>
                </h2>
              </div>
            }
          >
            <div className="px-5 py-8 sm:px-8 sm:py-10">
              {site.stack.map((g) => (
                <div key={g.group} className="border-b border-line py-6 first:pt-0 last:border-0">
                  <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">{g.group}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {g.items.map((t) => (
                      <ToolChip key={t.name} tool={t} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Sheet>,
          document.body
        )}
    </section>
  );
}
