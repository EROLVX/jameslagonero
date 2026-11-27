import { ArrowUpRight } from "lucide-react";
import SectionLabel from "./SectionLabel";
import { GitHubLogo } from "./BrandIcons";
import type { Contributions, ContributionDay } from "@/lib/github";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function tip(d: ContributionDay) {
  const date = new Date(d.date + "T00:00:00Z");
  const day = `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
  return d.count === 0 ? `No contributions on ${day}` : `${d.count} contribution${d.count === 1 ? "" : "s"} on ${day}`;
}

/**
 * GITHUB ACTIVITY: the contribution calendar, styled like GitHub's own.
 * Green squares (level 0–4), month labels on top, Mon/Wed/Fri on the left, Less → More legend.
 * Server-rendered from lib/github.ts and refreshed daily. On narrow screens the calendar
 * scrolls sideways inside its card and opens on the most recent weeks.
 */
export default function GitHubActivity({ index, username, data }: { index: string; username: string; data: Contributions }) {
  // Week columns (Sunday → Saturday), padding the first week so days line up
  const cells: (ContributionDay | null)[] = [];
  const firstDow = new Date(data.days[0].date + "T00:00:00Z").getUTCDay();
  for (let i = 0; i < firstDow; i++) cells.push(null);
  cells.push(...data.days);
  const weeks = Math.ceil(cells.length / 7);

  // Month label over the first week of each month (skips a cramped partial month at the start)
  const monthLabels: string[] = [];
  let lastMonth = -1;
  for (let w = 0; w < weeks; w++) {
    const first = cells.slice(w * 7, w * 7 + 7).find(Boolean);
    const m = first ? new Date(first.date + "T00:00:00Z").getUTCMonth() : lastMonth;
    const startsMonth = m !== lastMonth;
    const tooEarly = w === 0 && firstDow > 0 && first && new Date(first.date + "T00:00:00Z").getUTCDate() > 20;
    monthLabels.push(startsMonth && !tooEarly ? MONTHS[m] : "");
    lastMonth = m;
  }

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
          <figcaption className="mb-4 text-base font-medium">
            {data.total.toLocaleString("en-US")} contribution{data.total === 1 ? "" : "s"} in the last year
          </figcaption>

          <div className="rounded-[14px] border border-line bg-card p-4 sm:p-5">
            {/* rtl outer + ltr inner: when it has to scroll, it starts at the newest weeks */}
            <div className="gh-cal overflow-x-auto pb-1 [direction:rtl]">
              <div
                role="img"
                aria-label={`GitHub contribution calendar: ${data.total} contributions in the last year`}
                className="mx-auto grid w-max [direction:ltr]"
                style={{ gridTemplateColumns: `auto repeat(${weeks}, var(--cell))`, gap: "var(--gap)" }}
              >
                <span aria-hidden="true" />
                {monthLabels.map((m, i) => (
                  <span key={`m${i}`} aria-hidden="true" className="h-4 whitespace-nowrap text-[11px] leading-none text-muted">
                    {m}
                  </span>
                ))}
                {DAY_LABELS.map((dl, row) => (
                  <Row key={row} label={dl} row={row} cells={cells} weeks={weeks} />
                ))}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted">
              <span>Updated daily from GitHub</span>
              <span className="flex items-center gap-[3px]" aria-hidden="true">
                <span className="mr-1">Less</span>
                {[0, 1, 2, 3, 4].map((l) => (
                  <span key={l} className="gh-sq" data-level={l} />
                ))}
                <span className="ml-1">More</span>
              </span>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}

/** One weekday row: its label, then that weekday's square in every week. */
function Row({ label, row, cells, weeks }: { label: string; row: number; cells: (ContributionDay | null)[]; weeks: number }) {
  return (
    <>
      <span aria-hidden="true" className="pr-1.5 text-[11px] leading-[var(--cell)] text-muted">
        {label}
      </span>
      {Array.from({ length: weeks }, (_, w) => {
        const d = cells[w * 7 + row];
        return d ? <span key={d.date} title={tip(d)} aria-hidden="true" className="gh-sq" data-level={d.level} /> : <span key={`e${w}`} aria-hidden="true" />;
      })}
    </>
  );
}
