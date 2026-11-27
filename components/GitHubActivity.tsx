import { ArrowUpRight } from "lucide-react";
import SectionLabel from "./SectionLabel";
import { GitHubLogo } from "./BrandIcons";
import type { Contributions } from "@/lib/github";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Square colour by GitHub's level (0 = none … 4 = most), in the site's orange accent. */
const LEVEL_BG = [
  "var(--line)",
  "color-mix(in srgb, var(--accent) 30%, var(--card))",
  "color-mix(in srgb, var(--accent) 55%, var(--card))",
  "color-mix(in srgb, var(--accent) 80%, var(--card))",
  "var(--accent)",
];

function label(date: string, count: number) {
  const d = new Date(date + "T00:00:00Z");
  const day = `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
  return count === 0 ? `No contributions on ${day}` : `${count} contribution${count === 1 ? "" : "s"} on ${day}`;
}

/**
 * GITHUB ACTIVITY: the contribution graph (last 12 months) plus three honest numbers.
 * Server-rendered; data comes from lib/github.ts and refreshes daily.
 * Squares grow on large screens to fill the card; on smaller screens the graph scrolls
 * sideways inside its card and starts at the most recent weeks.
 */
export default function GitHubActivity({ index, username, data }: { index: string; username: string; data: Contributions }) {
  // Group days into week columns (Sunday → Saturday), padding the first week if needed.
  const weeks: (Contributions["days"][number] | null)[][] = [];
  let week: (Contributions["days"][number] | null)[] = [];
  const firstDow = new Date(data.days[0].date + "T00:00:00Z").getUTCDay();
  for (let i = 0; i < firstDow; i++) week.push(null);
  for (const d of data.days) {
    week.push(d);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);

  // Month label above the first week that starts a new month
  const monthLabels = weeks.map((w, i) => {
    const first = w.find(Boolean);
    if (!first) return "";
    const m = new Date(first.date + "T00:00:00Z").getUTCMonth();
    const prev = i > 0 ? weeks[i - 1].find(Boolean) : null;
    const pm = prev ? new Date(prev.date + "T00:00:00Z").getUTCMonth() : -1;
    return m !== pm ? MONTHS[m] : "";
  });

  const stats = [
    { label: "Contributions, last 12 months", value: data.total.toLocaleString("en-US") },
    { label: "Active days", value: data.activeDays.toLocaleString("en-US") },
    { label: "Longest streak", value: `${data.longestStreak} day${data.longestStreak === 1 ? "" : "s"}` },
  ];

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

        <dl data-reveal className="grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{s.label}</dt>
              <dd className="mt-2 text-3xl font-black tabular-nums tracking-[-0.03em] sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>

        <figure data-reveal className="mt-10 rounded-[22px] border border-line bg-card p-5 sm:p-7">
          {/* rtl container + ltr content = starts scrolled to the newest weeks on small screens */}
          <div className="gh-graph overflow-x-auto pb-2 [direction:rtl] lg:[direction:ltr]">
            <div
              className="mx-auto flex w-max flex-col gap-2 [direction:ltr]"
              role="img"
              aria-label={`GitHub contribution graph: ${data.total} contributions in the last 12 months`}
            >
              <div className="gh-row text-[10px] font-medium text-muted" aria-hidden="true">
                {monthLabels.map((m, i) => (
                  <span key={i} className="gh-cell overflow-visible whitespace-nowrap">
                    {m}
                  </span>
                ))}
              </div>
              <div className="gh-row" aria-hidden="true">
                {weeks.map((w, wi) => (
                  <div key={wi} className="gh-col">
                    {w.map((d, di) =>
                      d ? (
                        <span
                          key={d.date}
                          title={label(d.date, d.count)}
                          className="gh-cell block rounded-[3px]"
                          style={{ background: LEVEL_BG[d.level] }}
                        />
                      ) : (
                        <span key={`pad-${di}`} className="gh-cell block" />
                      )
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <figcaption className="mt-4 flex items-center justify-end gap-2 text-xs text-muted">
            Less
            {LEVEL_BG.map((bg, i) => (
              <span key={i} aria-hidden="true" className="block size-[11px] rounded-[3px]" style={{ background: bg }} />
            ))}
            More
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
