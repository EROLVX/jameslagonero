"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { site, hasCredentials, cvHref, cvIsReal } from "@/content/site";

/** Links shown in the phone menu (the desktop bar keeps the short list in site.nav). */
const MOBILE_LINKS = [
  { label: "Projects", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  ...(hasCredentials ? [{ label: "Credentials", href: "#credentials" }] : []),
  { label: "Contact", href: "#contact" },
];

/**
 * Fixed top bar. Transparent over the hero, gains a blurred backdrop once you scroll.
 * Phones: links fold into a burger button that opens a full-screen menu.
 */
export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Only touch React state when the bar actually changes (crossing 24px),
    // not on every scroll event, so scrolling stays light.
    let current = window.scrollY > 24;
    setScrolled(current);
    const onScroll = () => {
      const next = window.scrollY > 24;
      if (next !== current) {
        current = next;
        setScrolled(next);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the menu is open: lock page scroll, close on Escape
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      // Note: backdrop-filter is removed (not animated) while the menu is open, because a
      // filtered parent would trap the full-screen menu inside the 64px bar.
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
        scrolled && !open ? "border-b border-line bg-bg/75 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <nav aria-label="Main" className="relative z-10 mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-10">
        <a href="#top" onClick={() => setOpen(false)} className="rounded text-[1.15rem] text-fg" aria-label="EROLVX — back to top">
          <Logo />
        </a>
        <div className="flex items-center gap-1 sm:gap-3">
          {/* Desktop / tablet links */}
          <ul className="hidden items-center gap-6 text-sm font-medium sm:flex">
            {site.nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-fg">
                  {item.label}
                </a>
              </li>
            ))}
            {cvHref && (
              <li>
                <a
                  href={cvHref}
                  download={cvIsReal || undefined}
                  className="inline-flex min-h-9 items-center rounded-bl-lg rounded-tr-lg border border-line px-3 text-fg transition-colors hover:border-fg"
                >
                  Résumé ↓
                </a>
              </li>
            )}
          </ul>
          <ThemeToggle />
          {/* Phone burger */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative grid size-11 place-items-center rounded-full sm:hidden"
          >
            <span
              className={`absolute h-[2px] w-5 rounded bg-fg transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[4px]"}`}
            />
            <span
              className={`absolute h-[2px] w-5 rounded bg-fg transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[4px]"}`}
            />
          </button>
        </div>
      </nav>

      {/* Full-screen phone menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-0 flex flex-col justify-between bg-bg px-4 pb-10 pt-24 transition-[clip-path,visibility] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] sm:hidden ${
          open ? "visible [clip-path:inset(0_0_0_0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <ul className="flex flex-col gap-1">
          {MOBILE_LINKS.map((item, i) => (
            <li key={item.href} className="overflow-hidden">
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                style={{ transitionDelay: open ? `${120 + i * 50}ms` : "0ms" }}
                className={`flex items-baseline gap-3 py-1 text-[clamp(2.4rem,12vw,4rem)] font-black leading-[1.05] tracking-[-0.045em] text-fg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open ? "translate-y-0" : "translate-y-full"
                }`}
              >
                <span className="text-xs font-medium tabular-nums tracking-normal text-accent-text">0{i + 1}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        {cvHref && (
          <a
            href={cvHref}
            download={cvIsReal || undefined}
            tabIndex={open ? 0 : -1}
            className="mb-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-bl-xl rounded-tr-xl border border-line px-4 text-base font-medium text-fg"
          >
            Download résumé ↓
          </a>
        )}
        <p className="text-sm text-muted">
          {site.name.full} — Full-stack developer &amp; designer
        </p>
      </div>
    </header>
  );
}
