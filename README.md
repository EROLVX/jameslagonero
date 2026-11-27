# EROLVX — James Lagonero's portfolio

Single-page portfolio. Dark by default, full light mode, scroll-driven storytelling.

## Run it

```bash
npm install --include=dev   # --include=dev matters if NODE_ENV=production is set on your machine
npm run dev                 # http://localhost:3000
npm run build && npm start  # production build
```

Deploy: push to GitHub and import the repo in Vercel. No settings needed.

## Swap in your own content

**Almost everything is in one file: [`content/site.ts`](content/site.ts).**
Search it for `[` to find every placeholder.

| What | Where |
|---|---|
| Name, tagline, brand | `site.name`, `site.tagline`, `site.brand` |
| Photo | Put your photo in `public/` (e.g. `public/photo.jpg`), then set `site.photo.src = "/photo.jpg"` and a real `alt`. A tall portrait with a plain background works best for the halftone effect. |
| About text | `site.about` |
| Skills / tech stack | `site.skills`, `site.stack` |
| Projects | `site.projects`. Each project has `steps` (the scroll story). For screenshots, put images in `public/` and set each step's `image` (e.g. `"/phend-popup.png"`). Empty `image` shows a labelled placeholder frame. |
| Project links | `links[].href` |
| Certifications | `site.certifications` (title, issuer, date, verify link) |
| Experience | `site.experience` (year, role, org, optional one-line `text`) |
| Testimonials | `site.testimonials` (real quotes only, with permission) |
| CV / résumé | put the PDF in `public/` and set `site.cv` (adds "Résumé ↓" to the menu and "Download CV" in Contact) |
| GitHub activity | `site.github` = your GitHub username ("" hides it). Refreshes daily. Turn on "Include private contributions" in GitHub settings so private repos count. |

Experience, Certifications and Testimonials stay hidden until they have at least one real (non-`[bracket]`) entry; section numbers adjust automatically.
| Email + socials | `site.contact` |

Links still in `[BRACKETS]` render as `#`, so nothing breaks before you fill them in.

Other things you might change:
- **Colours:** the tokens at the top of [`app/globals.css`](app/globals.css) (`--accent` is the orange).
- **Favicon:** [`app/icon.svg`](app/icon.svg).
- **Logo:** [`components/Logo.tsx`](components/Logo.tsx).

## Structure

```
app/
  layout.tsx        Font (Inter), theme script (no flash), smooth scroll
  page.tsx          Section order
  globals.css       Colour tokens, difference-blend type, halftone, story layout, reduced motion
  icon.svg          Favicon (the bracket X)
components/
  Nav.tsx           Fixed top bar + ThemeToggle
  Hero.tsx          Giant name + dot portrait                  → pin & release
  SmokeReveal.tsx   Hover the photo: colour shows through a smoky trail
  Cursor.tsx        Circle cursor in difference mode; grows over links/headings
  About.tsx         Sheet that slides over the hero             → overlapping sections
  Skills.tsx        "What I do" as a compact numbered list (hover: number turns orange)
  TechStack.tsx     Small logo chips (top tools) + "View all" sheet grouped by category
  Projects.tsx      3D deck of cards (swing to next, mouse tilt + glare, swipe) + details panel
  Certifications.tsx, Experience.tsx
  ContactFooter.tsx Contact card grows in; footer revealed under it → overlap
  Reveals.tsx       Fade-up for anything marked data-reveal
  Tour.tsx          First-visit guided cursor tour + "take the tour again" pill
  SmoothScroll.tsx  Lenis + GSAP sync
  Logo.tsx          EROLVX wordmark
content/site.ts     ALL text, links, projects
lib/gsap.ts         GSAP plugin registration + shared media queries
```

## Why this stack

- **Next.js + Tailwind:** what you already use (and list on the site). The page is pre-rendered as static HTML, so it loads fast and deploys to Vercel for free.
- **GSAP + ScrollTrigger:** the standard for scroll-linked animation. It handles pinning, scrubbing and cleanup reliably, and `gsap.matchMedia` makes it easy to switch effects off on phones or for reduced motion.
- **Lenis:** smooth scrolling that still uses the browser's native scroll, so sticky positioning, keyboard and screen readers keep working.

Plain HTML/CSS/JS would have worked for one page, but the component split keeps each section readable and editable on its own.

## How the effects work (and their fallbacks)

| Effect | How | Phones | Reduced motion |
|---|---|---|---|
| Difference type | `mix-blend-mode: difference` on white text inside an isolated, opaque group | Same | Same |
| Photo hover | Canvas mask reveals the colour photo in a fading smoky trail | Off | Off |
| Circle cursor | Fixed white circle, `mix-blend-mode: difference`, grows over links/headings | Normal touch | Follows instantly (no lag) |
| Hero pin & release | CSS `position: sticky`; About has a higher z-index and slides over | Same | Hero not sticky |
| Skills sticky | CSS sticky column; ScrollTrigger updates the counter | Sticky bar under the nav | Same, without fades |
| Project stories | Sticky container + ScrollTrigger progress → active step | **No pin:** steps stack as cards (long pins on phones feel stuck) | Stacked cards |
| Contact / footer overlap | Contact card scales in; footer is `sticky bottom-0` beneath it | Same | No scaling |

## Accessibility

Semantic sections and headings, skip link, visible focus rings, 44px+ tap targets, text contrast ≥ 4.5:1 in both themes, `prefers-reduced-motion` respected everywhere. The theme follows your saved choice, then your system setting, then defaults to dark.
