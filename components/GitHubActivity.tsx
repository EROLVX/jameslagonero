import { ArrowUpRight } from "lucide-react";
import SectionLabel from "./SectionLabel";
import { GitHubLogo } from "./BrandIcons";
import type { Contributions, ContributionDay } from "@/lib/github";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Dot size (share of its cell) and strength by GitHub's level: 0 = none … 4 = most. */
const DOT = [
  { size: "22%", opacity: 0.22 },
  { size: "44%", opacity: 0.5 },
  { size: "60%", opacity: 0.7 },
  { size: "76%", opacity: 0.88 },
  { size: "92%", opacity: 1 },
];

function label(d: ContributionDay) {
  const date = new Date(d.date + "T00:00:00Z");
  const day = `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
  return d.count === 0 ? `No contributions on ${day}` : `${d.count} contribution${d.count === 1 ? "" : "s"} on ${day}`;
}

/**
 * GITHUB ACTIVITY: the last 12 months as a dot matrix, one dot per day (bigger = busier),
 * with a single caption line. Server-rendered from lib/github.ts, refreshed daily.
 * The grid always fits the width: the full year on tablet/desktop, the last 6 months on phones.
 */
export default function GitHubActivity({ index, username, data }: { index: string; username: string; data: Contributions }) {
  // Week columns (Sunday → Saturday), padding the first week so days line up
  const cells: (ContributionDay | null)[] = [];
  const firstDow = new Date(data.days[0].date + "T00:00:00Z").getUTCDay();
  for (let i = 0; i < firstDow; i++) cells.push(null);
  cells.push(...data.days);

  return (
    <section id="github" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionLabel index={index} title="GitHub activity" />
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noreferrer"
            className="mb-12 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-fg transition-colors hover:border-fg sm:mb-16"
          >
            <GitHubLogo className="size-4" />@{username}
            <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
          </a>
        </div>

        <figure data-reveal>
          {/* Full year on tablet/desktop; last 6 months on phones so the dots stay readable */}
          <DotGrid cells={cells} className="hidden sm:grid" label={`GitHub contribution graph: ${data.total} contributions in the last 12 months`} />
          <DotGrid
            cells={cells.slice(Math.max(0, Math.ceil(cells.length / 7) - 26) * 7)}
            className="grid sm:hidden"
            label={`GitHub contribution graph for the last 6 months`}
          />
          <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.16em] text-muted sm:hidden">Last 6 months</p>
          <figcaption className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium uppercase tracking-[0.16em] text-muted">
            <span>
              <span className="text-fg">{data.total.toLocaleString("en-US")}</span> contributions in the last year
            </span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-line sm:block" />
            <span>
              <span className="text-fg">{data.activeDays}</span> active days
            </span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-line sm:block" />
            <span>
              Longest streak <span className="text-fg">{data.longestStreak}</span> day{data.longestStreak === 1 ? "" : "s"}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/** The dot matrix itself: one column per week, seven rows (Sun → Sat). */
function DotGrid({ cells, className, label: aria }: { cells: (ContributionDay | null)[]; className: string; label: string }) {
  const weeks = Math.ceil(cells.length / 7);
  return (
    <div role="img" aria-label={aria} className={`gh-dots w-full ${className}`} style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
      {cells.map((d, i) =>
        d ? (
          <span key={d.date} title={label(d)} className="gh-dot-cell" aria-hidden="true">
            <span className="gh-dot" style={{ width: DOT[d.level].size, height: DOT[d.level].size, opacity: DOT[d.level].opacity }} />
          </span>
        ) : (
          <span key={`pad-${i}`} className="gh-dot-cell" aria-hidden="true" />
        )
      )}
    </div>
  );
}
