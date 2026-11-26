import SectionLabel from "./SectionLabel";
import { site } from "@/content/site";

/** TECH STACK — a calm chip grid, grouped by category. No scroll trick: a breather. */
export default function TechStack() {
  return (
    <section id="stack" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="03" title="Tech stack" />
        <dl className="grid gap-x-10 border-t border-line sm:grid-cols-2">
          {site.stack.map((g) => (
            <div key={g.group} data-reveal className="grid gap-3 border-b border-line py-6 lg:grid-cols-[10rem_1fr] lg:items-baseline">
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{g.group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {g.items.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-line bg-card px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-fg"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
