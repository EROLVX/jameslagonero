"use client";

import { useRef } from "react";
import SmokeReveal from "./SmokeReveal";
import TouchGuide from "./TouchGuide";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { site } from "@/content/site";

/**
 * HERO — pin & release + overlap.
 * The hero is `position: sticky`, so it holds still while the About
 * section (next sibling, higher z-index) slides up over it like a sheet.
 * Once About covers it, normal scrolling continues.
 * GSAP only adds polish: the hero shrinks and dims slightly as it's covered.
 */
/** The two lines of the name. Used by the real heading and by the light-mode dot overlay. */
function NameLines() {
  return (
    <>
      <span className="block overflow-hidden pb-[0.04em] pr-[0.1em]">
        {/* Two lines on every screen, like desktop: JAMES EROL / LAGONERO */}
        <span className="hero-line block">{site.name.first}</span>
      </span>
      <span className="block overflow-hidden pb-[0.04em] pr-[0.1em]">
        <span className="hero-line block">{site.name.last}</span>
      </span>
    </>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({
            scrollTrigger: {
              // About lives outside this component's scope, so pass the element itself.
              trigger: document.getElementById("about"),
              start: "top bottom",
              end: "top top",
              scrub: true,
            },
          })
          .to(".hero-inner", { scale: 0.92, ease: "none" }, 0)
          .to(".hero-dim", { opacity: 0.65, ease: "none" }, 0);

        // Entrance: name rises in line by line.
        gsap.from(".hero-line", {
          yPercent: 100,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.08,
          delay: 0.15,
        });
        gsap.from(".hero-fade", { opacity: 0, y: 12, duration: 0.9, ease: "power2.out", delay: 0.5, stagger: 0.1 });
      });
    },
    { scope: root }
  );

  return (
    <section
      id="top"
      ref={root}
      aria-label="Introduction"
      className="hero-pin sticky top-0 isolate h-[100svh] min-h-[560px] overflow-hidden bg-bg"
    >
      {/* bg-bg here matters: difference blending needs an opaque backdrop inside this isolated group,
          otherwise the white text blends with "nothing" and stays white in light mode. */}
      <div className="hero-inner absolute inset-0 isolate origin-top bg-bg will-change-transform">
        {/* Halftone photo — same idea on every screen: big, behind the name, anchored bottom.
            Phones: a tall box (bottom 70% of the screen) with the photo cropped to fill it,
            so the face is large. Tablet/desktop: right 58%, whole photo visible. */}
        <div className="photo-box absolute bottom-0 right-0 z-[1] h-[70svh] w-full sm:top-0 sm:h-full sm:w-[58%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={site.photo.src}
            alt={site.photo.alt}
            className="halftone h-full w-full object-cover object-[58%_100%] sm:object-contain sm:object-[100%_100%]"
          />
          {/* Hover: the real colour photo shows through a smoky trail around the cursor */}
          <SmokeReveal src={site.photo.src} />
        </div>

        {/* Light mode on phones: the page colour fades up behind the name, so it stays clearly
            readable where it sits on the photo (see .name-fade in globals.css) */}
        <div aria-hidden="true" className="name-fade pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[26svh]" />

        {/* "Open to work" badge. Kept outside the blend block so the orange mark stays orange.
            The mark is a terminal prompt ">_" drawn with the same bracket stroke as the EROLVX logo.
            (A crossed >< read as a red "✕" at this size, i.e. "closed", so it was dropped.) */}
        {site.tagline.status && (
          <p className="hero-fade absolute left-4 top-[4.75rem] z-[2] inline-flex items-center gap-2 rounded-bl-xl rounded-tr-xl border border-line bg-bg/70 px-3 py-1 text-[11px] font-medium text-fg backdrop-blur-sm sm:left-6 sm:top-24 sm:text-xs lg:left-10">
            <svg viewBox="0 0 16 12" className="h-[11px] w-[15px] shrink-0" aria-hidden="true">
              <path d="M1.5 1.5 L6.5 6 L1.5 10.5" fill="none" stroke="var(--accent-text)" strokeWidth="1.9" strokeLinecap="square" strokeLinejoin="miter" />
              <rect x="8.5" y="9.6" width="6" height="1.9" fill="var(--accent-text)" />
            </svg>
            {site.tagline.status}
          </p>
        )}

        {/* The hook + scroll cue (difference blend so they invert where they cross the portrait) */}
        <div className="blend absolute left-4 top-[7.5rem] z-[2] max-w-[68%] sm:left-6 sm:top-[8.5rem] sm:max-w-md lg:left-10">
          <p className="hero-fade text-[1.35rem] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[2.1rem]">
            {site.tagline.lead}
          </p>
          <p className="hero-fade mt-2.5 text-sm font-medium leading-snug opacity-65 sm:mt-3 sm:text-lg">
            {site.tagline.rest}
          </p>
          <a
            href="#about"
            className="hero-fade mt-5 inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.16em] opacity-70 sm:mt-8 sm:text-xs"
          >
            <span className="relative block h-8 w-px overflow-hidden bg-white/25">
              <span className="cue-line absolute inset-0 bg-white" />
            </span>
            Scroll
          </a>
        </div>

        {/* The name — giant, anchored to the bottom. Difference blend in both themes:
            it inverts where it crosses the photo. */}
        <h1 className="hero-name blend display-name absolute bottom-[3svh] left-[2vw] z-[2] uppercase">
          <NameLines />
          <span className="sr-only"> — {site.tagline.lead} {site.tagline.rest}</span>
        </h1>

        {/* Light mode only: a copy of the name filled with white dots, masked to your photo's
            silhouette, so your face shows as white dots inside the black letters.
            It lives in a box placed exactly like the photo box; the name inside is shifted
            back so it lines up with the real one. */}
        <div
          aria-hidden="true"
          className="name-dots pointer-events-none absolute bottom-0 right-0 z-[2] h-[70svh] w-full sm:top-0 sm:h-full sm:w-[58%]"
          style={{ maskImage: `url(${site.photo.src})`, WebkitMaskImage: `url(${site.photo.src})` }}
        >
          <p className="name-dots-text display-name absolute uppercase">
            <NameLines />
          </p>
        </div>

        {/* Phones only, first visit: a ghost cursor shows off the photo effect */}
        <TouchGuide />
      </div>

      {/* Dims the hero as About slides over it */}
      <div className="hero-dim pointer-events-none absolute inset-0 z-[3] bg-black opacity-0 will-change-[opacity]" aria-hidden="true" />
    </section>
  );
}
