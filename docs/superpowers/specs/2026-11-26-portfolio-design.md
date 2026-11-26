# Portfolio — Design Record (2026-11-26)

Source brief: `portfolio-build-prompt (2).md` (all content, sections, and technical requirements come from it). This file records the decisions made on top of it.

## Intent
Single-page portfolio for James Erol Lagonero that gets noticed by recruiters and design-led companies. Minimal, dark by default, light mode fully designed.

## Decided together
- **Hero:** layout "A + B". EROLVX logo + nav on top; tagline small top-left; large halftone photo filling the right half; **JAMES / LAGONERO** in Inter 900 across the full width at the bottom. Name uses `mix-blend-mode: difference`, so it inverts where it crosses the photo and a cursor spotlight. No cursor (touch) → spotlight drifts on its own.
- **Name vs brand:** real name is the hero (searchable, matches CV/LinkedIn). **EROLVX** is the logo / favicon / handle.
- **Logo:** EROLV + an **interlocked bracket X** (`>` and `<` overlapping into an X, with a knockout cut where they cross), drawn as SVG, weight matched to Inter Black, accent colour.
- **Scroll plan (one job per effect):**
  1. Hero → About: pin & release + overlap (About slides over the held hero).
  2. Skills: sticky content animation (sticky "What I do" + 01→05 counter, active skill highlighted).
  3. Tech stack: no effect (rest).
  4. Projects: pinning + scrollytelling (Phend in 4 steps, ice-cream admin in 3).
  5. Certifications / Experience: rest (fade-ins; timeline line draws on scroll).
  6. Contact → Footer: overlap (Contact card grows in; footer revealed underneath like lifting a page). Contact headline reuses the difference-mode spotlight to bookend the hero.

## My calls (flagged to James)
- Inter, single orange-red accent (`#FF4D2E`; deeper `#C4331A` for text in light mode). Changed from lime on 2026-11-27 at James's request.
- Photo lives in the hero; About is text-only.
- Phones: Projects does **not** pin (steps become normal stacked cards); hero hold is shorter. Long pins on phones feel stuck.
- Reduced motion: no pinning, sliding, spotlight or smooth scroll; content shown in final state.
- First load: saved choice → else system preference → dark.
- Contact "rises over" Experience is done as a grow-in card rather than a second sticky stack (Experience height is unknown until real content is in, and a sticky stack would break with long timelines).

## Stack
Next.js (App Router) + Tailwind CSS v4 + GSAP/ScrollTrigger + Lenis, TypeScript. All editable content in `content/site.ts`.

## Non-goals
No CMS, blog, contact form, analytics, or extra pages. Nothing beyond the brief.
