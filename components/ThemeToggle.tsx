"use client";

/**
 * Light / dark switch. The current theme lives on <html data-theme>,
 * set before first paint by the script in app/layout.tsx.
 * Both icons are rendered; CSS shows the right one, so there's no flash.
 *
 * Switching is animated:
 *  - Modern browsers (View Transitions API): a clean, soft cross-fade of the
 *    whole page, so every colour, the photo and the name change together.
 *  - Others: a short colour cross-fade (html.theme-fade in globals.css).
 *  - Reduced motion: instant.
 */
export default function ThemeToggle() {
  const apply = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  const toggle = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return apply();

    if (typeof document.startViewTransition !== "function") {
      // Fallback: fade colours for a moment
      const root = document.documentElement;
      root.classList.add("theme-fade");
      apply();
      window.setTimeout(() => root.classList.remove("theme-fade"), 500);
      return;
    }

    // Whole page cross-fades from the old theme to the new one (timing in globals.css)
    document.startViewTransition(apply);
  };

  /*
   * A small sliding switch:
   *  light → knob on the left showing a sun
   *  dark  → knob on the right showing a moon
   * Position comes from <html data-theme> via CSS (.theme-switch in globals.css),
   * so it's correct on first paint with no React state.
   */
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle light and dark mode"
      className="theme-switch group flex h-11 cursor-pointer items-center px-1.5"
    >
      <span className="relative block h-7 w-[52px] rounded-full border border-line bg-card transition-colors duration-300 group-hover:border-muted">
        {/* Faint icons on the track: show which side means what */}
        <SunIcon className="absolute left-[7px] top-1/2 size-3 -translate-y-1/2 text-muted opacity-70" />
        <MoonIcon className="absolute right-[7px] top-1/2 size-3 -translate-y-1/2 text-muted opacity-70" />

        {/* The knob */}
        <span className="theme-switch-knob absolute left-[3px] top-1/2 grid size-5 place-items-center rounded-full bg-fg text-bg shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
          <SunIcon className="theme-switch-sun absolute size-3" />
          <MoonIcon className="theme-switch-moon absolute size-3" />
        </span>
      </span>
    </button>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}
