import SectionLabel from "./SectionLabel";
import { site } from "@/content/site";

/**
 * WHAT I DO: the heading stays put while a compact numbered list scrolls past.
 * Desktop: sticky heading column on the left, list on the right.
 * Phones: the heading sticks as a slim bar under the nav.
 * Hover (mouse): the row's number turns orange and the title nudges right.
 */
export default function Skills() {
  const pad = (n: number) => String(n).padStart(2, "0");
  const total = site.skills.length;
  return (
    <section id="skills" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto grid max-w-6xl md:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] md:gap-16">
        <div className="sticky top-16 z-10 -mx-4 mb-6 border-b border-line bg-bg/90 px-4 pt-4 backdrop-blur [&>div]:mb-4 md:top-28 md:mx-0 md:mb-0 md:h-fit md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none md:[&>div]:mb-6">
          <SectionLabel index="02" title="What I do" />
          <p className="hidden max-w-[16rem] text-sm leading-relaxed text-muted md:block">
            {pad(total)} things I bring to a team, from the first sketch to production.
          </p>
        </div>

        <ol className="border-t border-line">
          {site.skills.map((s, i) => (
            <li
              key={s.title}
              data-reveal
              className="skill-row group grid gap-2 border-b border-line py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-6 sm:py-8"
            >
              <span className="skill-num text-xs font-medium tabular-nums text-muted sm:pt-2">{pad(i + 1)}</span>
              <div>
                <h3 className="skill-title text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{s.title}</h3>
                <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
