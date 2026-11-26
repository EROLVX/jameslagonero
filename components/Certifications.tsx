import SectionLabel from "./SectionLabel";
import { site, safeHref, isPlaceholder } from "@/content/site";

/** CERTIFICATIONS — simple card grid. Replace the [PLACEHOLDERS] in content/site.ts. */
export default function Certifications({ index }: { index: string }) {
  return (
    <section id="certifications" className="relative z-10 bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index={index} title="Certifications" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.certifications.filter((c) => !isPlaceholder(c.title)).map((c, i) => (
            <li
              key={i}
              data-reveal
              className="flex min-h-56 flex-col justify-between rounded-2xl border border-line bg-card p-6 transition-colors hover:border-muted"
            >
              <div>
                <div className="flex items-center justify-between gap-4 text-xs font-medium uppercase tracking-[0.14em] text-muted">
                  <span>{c.issuer}</span>
                  <span className="tabular-nums">{c.date}</span>
                </div>
                <h3 className="mt-6 text-xl font-bold leading-snug tracking-[-0.02em]">{c.title}</h3>
              </div>
              <a
                href={safeHref(c.verify)}
                title={c.verify.startsWith("[") ? c.verify : undefined}
                className="mt-8 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-accent-text underline-offset-4 hover:underline"
              >
                Verify <span aria-hidden="true">↗</span>
                <span className="sr-only">{c.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
