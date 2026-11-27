import SectionLabel from "./SectionLabel";
import { site, visible } from "@/content/site";

/**
 * TESTIMONIALS: real quotes from clients, teachers or teammates.
 * One quote → one large statement. Two or more → a 2-column grid.
 * Shown only when content/site.ts has at least one real quote.
 */
export default function Testimonials({ index }: { index: string }) {
  const items = site.testimonials.filter((t) => visible(t.quote));
  const single = items.length === 1;

  return (
    <section id="testimonials" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index={index} title="Kind words" />
        <ul className={`grid gap-4 ${single ? "" : "md:grid-cols-2"}`}>
          {items.map((t) => {
            const initials = t.name
              .replace(/[^\p{L}\s]/gu, "")
              .trim()
              .split(/\s+/)
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            return (
              <li key={t.name + t.quote.slice(0, 20)} data-reveal>
                <figure className="relative flex h-full flex-col justify-between gap-10 rounded-[28px] border border-line bg-card p-7 sm:p-10">
                  {/* Big quote mark, decorative */}
                  <span aria-hidden="true" className="absolute right-7 top-4 text-[6rem] font-black leading-none text-accent-text opacity-25 sm:right-10">
                    &ldquo;
                  </span>
                  <blockquote
                    className={`relative font-semibold leading-snug tracking-[-0.02em] ${
                      single ? "text-[clamp(1.4rem,3vw,2.25rem)]" : "text-xl sm:text-2xl"
                    }`}
                  >
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <figcaption className="flex items-center gap-4">
                    {t.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.photo} alt="" className="size-12 rounded-full border border-line object-cover" />
                    ) : (
                      <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-accent text-sm font-bold text-accent-ink">
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold">{t.name}</p>
                      <p className="text-sm text-muted">
                        {t.role}
                        {t.project ? <span> · {t.project}</span> : null}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
