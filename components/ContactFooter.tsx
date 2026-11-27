"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import Logo from "./Logo";
import { site, safeHref, isPlaceholder, hasCredentials, cvHref, cvIsReal } from "@/content/site";

/**
 * CONTACT → FOOTER — overlapping sections.
 * Contact grows from an inset card to full width as it enters.
 * The footer sits underneath (sticky at the bottom, lower z-index),
 * so it's revealed as Contact scrolls away — like lifting a page.
 */
export default function ContactFooter({ index }: { index: string }) {
  const root = useRef<HTMLDivElement>(null);
  const { contact } = site;
  const emailIsPlaceholder = isPlaceholder(contact.email);
  // Only social links that have been filled in
  const socials = contact.socials.filter((s) => !isPlaceholder(s.href));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".contact-card",
          { scale: 0.92, borderRadius: "2.5rem" },
          {
            scale: 1,
            borderRadius: "0rem",
            ease: "none",
            scrollTrigger: { trigger: ".contact-card", start: "top bottom", end: "top 15%", scrub: true },
          }
        );
      });
    },
    { scope: root }
  );

  const footerLinks = [
    ...site.nav,
    { label: "Skills", href: "#skills" },
    ...(hasCredentials ? [{ label: "Credentials", href: "#credentials" }] : []),
    ...(site.github ? [{ label: "GitHub activity", href: "#github" }] : []),
  ];

  return (
    <div ref={root} className="relative">
      <section id="contact" aria-labelledby="contact-title" className="relative z-10 bg-bg">
        <div className="contact-card relative isolate flex will-change-transform min-h-[100svh] flex-col justify-between overflow-hidden border-y border-line bg-card px-4 pb-10 pt-28 sm:px-6 lg:px-10">
          <div className="relative mx-auto w-full max-w-6xl py-6">
            <p className="relative text-xs font-medium uppercase tracking-[0.18em] text-muted">{index} — Contact</p>
            <h2
              id="contact-title"
              className="relative mt-8 text-[clamp(3rem,11vw,10rem)] font-black leading-[0.88] tracking-[-0.055em]"
            >
              {contact.headline}
            </h2>
          </div>

          <div className="relative mx-auto mt-16 grid w-full max-w-6xl gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
            <div>
              <p className="max-w-md text-lg leading-relaxed text-muted">{contact.text}</p>
              <a
                href={emailIsPlaceholder ? "#" : `mailto:${contact.email}`}
                className="mt-6 inline-flex min-h-12 max-w-full items-center gap-3 rounded-full bg-accent px-7 text-base font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
              >
                <span className="truncate">{contact.email}</span>
                <span aria-hidden="true">→</span>
              </a>
              {cvHref && (
                <a
                  href={cvHref}
                  download={cvIsReal || undefined}
                  className="ml-0 mt-3 inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-6 text-base font-medium text-fg transition-colors hover:border-fg sm:ml-3"
                >
                  Download CV <span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
            {socials.length > 0 && (
            <ul className="flex flex-wrap gap-x-8 gap-y-2 md:justify-end">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={safeHref(s.href)}
                    title={s.href.startsWith("[") ? s.href : undefined}
                    className="inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-fg underline-offset-4 hover:underline"
                  >
                    {s.label} <span aria-hidden="true" className="text-muted">↗</span>
                  </a>
                </li>
              ))}
            </ul>
            )}
          </div>
        </div>
      </section>

      {/* Footer, revealed underneath Contact */}
      <footer className="sticky bottom-0 z-0 bg-bg px-4 pb-8 pt-16 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-10">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <a href="#top" className="text-[clamp(2.5rem,8vw,5rem)] text-fg" aria-label="EROLVX — back to top">
              <Logo />
            </a>
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium">
                {footerLinks.map((n) => (
                  <li key={n.href}>
                    <a href={n.href} className="inline-flex min-h-11 items-center text-muted hover:text-fg">
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex flex-col justify-between gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row">
            <p>
              © {new Date().getFullYear()} {site.name.full}. Designed &amp; built by me.
            </p>
            <p>Next.js · Tailwind CSS · GSAP · Lenis — set in Inter</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
