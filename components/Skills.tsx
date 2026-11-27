import SectionLabel from "./SectionLabel";
import { site } from "@/content/site";

/**
 * WHAT I DO: a compact index list. One row per skill: number, title, one-line description.
 * Hairline dividers, generous but short rows; on hover (mouse) the row's number turns orange
 * and the title nudges right. Phones stack number + title over the description.
 */
export default function Skills() {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <section id="skills" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="02" title="What I do" />
        <ol className="border-t border-line">
          {site.skills.map((s, i) => (
            <li
              key={s.title}
              data-reveal
              className="skill-row group grid gap-2 border-b border-line py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1.1fr)] sm:items-baseline sm:gap-6 sm:py-7"
            >
              <span className="skill-num text-xs font-medium tabular-nums text-muted">{pad(i + 1)}</span>
              <h3 className="skill-title text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{s.title}</h3>
              <p className="max-w-md text-[15px] leading-relaxed text-muted sm:text-base">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
