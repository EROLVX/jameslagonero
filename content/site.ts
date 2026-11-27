/**
 * ─────────────────────────────────────────────────────────────
 *  ALL SITE CONTENT LIVES HERE.
 *  Edit this one file to change text, projects, certs and links.
 *  Anything in [BRACKETS] is a placeholder waiting for your info.
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  name: { first: "James Erol", last: "Lagonero", full: "James Erol Lagonero" },
  brand: "EROLVX",
  /** Hero hook: a short outcome line, then the proof. `status` is the "open to work" badge (set to "" to hide it). */
  tagline: {
    lead: "I design, build & ship.",
    rest: "Full-stack developer with a designer's eye. I take ideas to production fast, with AI in the loop.",
    status: "Open to internships & junior roles",
  },
  /** Put your photo in /public (e.g. /public/photo.jpg) and change this path. */
  photo: { src: "/photo.png", alt: "James Erol Lagonero in a black hoodie and red-tinted sunglasses" },

  about: {
    heading: "About me",
    /**
     * Each paragraph is a list of pieces:
     *  - plain text: "some words"
     *  - a chip with an icon: { chip: "label", icon: "code" }
     *    icons: code, palette, monitor, phone, brain, workflow, zap, pen, rocket, sparkles, bot
     *  - the AI tools logo stack: { tools: ["claude", "openai", "opencode"], label: "..." }
     */
    body: [
      [
        "I'm a ",
        { chip: "full-stack", icon: "code" },
        " developer who's a ",
        { chip: "designer", icon: "palette" },
        " at heart. Using ",
        { chip: "AI", icon: "sparkles" },
        ", I build ",
        { chip: "web", icon: "monitor" },
        " & ",
        { chip: "mobile apps", icon: "phone" },
        ", ",
        { chip: "ML tools", icon: "brain" },
        " and ",
        { chip: "automations", icon: "workflow" },
        ", and I care how they look as much as how they work.",
      ],
      [
        "I build alongside ",
        { tools: ["claude", "openai", "opencode"], label: "Claude, OpenAI & OpenCode" },
        " to ",
        { chip: "ship fast", icon: "zap" },
        " without trading away ",
        { chip: "quality", icon: "pen" },
        ".",
      ],
      [
        "Right now I'm moving into ",
        { chip: "AI agents", icon: "bot" },
        ", ",
        { chip: "automation", icon: "workflow" },
        " and ",
        { chip: "modern AI products", icon: "sparkles" },
        ", and I'm always ",
        { chip: "building something new", icon: "rocket" },
        " while finishing my IT degree in the Philippines.",
      ],
    ],
    facts: [
      { label: "Based in", value: "Philippines" },
      { label: "Studying", value: "BS Information Technology" },
      { label: "Focus", value: "AI development · Modern tech · UI/UX" },
    ],
  },

  skills: [
    { title: "Full-Stack Web Development", text: "End-to-end web apps: typed frontends, APIs, databases and deployment." },
    { title: "UI/UX & Web Design", text: "Clear hierarchy, restrained visuals, interfaces that feel obvious to use." },
    { title: "Machine Learning", text: "Classical ML for real problems — feature engineering, model selection, evaluation." },
    { title: "Automation & AI Agents", text: "Scripts and agents that take repetitive work off people's plates." },
    { title: "Graphic Design", text: "Identity, layout and visual assets that match the product." },
  ],

  /**
   * Tech stack. The section shows the `top: true` tools as small chips; "View all" opens
   * every tool, grouped.
   *  - icon: a logo key from components/stackIcons.ts (Simple Icons slug); no icon = text only
   */
  stack: [
    {
      group: "Languages",
      items: [
        { name: "TypeScript", top: true, icon: "typescript" },
        { name: "Python", top: true, icon: "python" },
        { name: "PHP", icon: "php" },
        { name: "JavaScript", top: true, icon: "javascript" },
      ],
    },
    {
      group: "Frontend",
      items: [
        { name: "Next.js", top: true, icon: "nextdotjs" },
        { name: "React", top: true, icon: "react" },
        { name: "Tailwind CSS", top: true, icon: "tailwindcss" },
        { name: "Bootstrap", icon: "bootstrap" },
        { name: "HTML/CSS", icon: "html5" },
      ],
    },
    {
      group: "Backend & data",
      items: [
        { name: "FastAPI", top: true, icon: "fastapi" },
        { name: "Supabase", top: true, icon: "supabase" },
        { name: "SQLite", icon: "sqlite" },
        { name: "MySQL", top: true },
      ],
    },
    {
      group: "Machine learning",
      items: [
        { name: "LightGBM", top: true },
        { name: "XGBoost" },
        { name: "Random Forest" },
        { name: "scikit-learn", top: true, icon: "scikitlearn" },
      ],
    },
    {
      group: "Tools & platforms",
      items: [
        { name: "Git / GitHub", top: true, icon: "github" },
        { name: "Vercel", icon: "vercel" },
        { name: "Render", icon: "render" },
        { name: "Vite", icon: "vite" },
        { name: "Chrome Extensions", icon: "googlechrome" },
      ],
    },
  ] as { group: string; items: { name: string; icon?: string; top?: boolean }[] }[],

  /**
   * Projects show as cards (Projects section). "View project" opens the details panel
   * with the step-by-step story.
   *  - logo:     app logo image in /public (shown on the card); `icon` is the fallback
   *  - icon:     "shield" | "icecream" (used only when there's no logo)
   *  - badges:   small tags on the card
   *  - status:   how people can get it:
   *              { type: "download", label, href }  → a download button (hidden while href is a [placeholder])
   *              { type: "private",  label }        → a lock badge, no public link
   *              { type: "link",     label, href }  → an external link button (live site or GitHub)
   *              { type: "none" }                    → nothing
   *  - steps:    the story in the details panel. Put screenshots in /public and set `image`.
   */
  projects: [
    {
      index: "01",
      name: "Phend",
      title: "Phend — Phishing Detector",
      kind: "AI phishing-detection browser extension",
      summary: "Scores every site you visit for phishing in real time, on your device, with an admin dashboard behind it.",
      icon: "shield",
      logo: "/projects/phend-logo.png",
      badges: ["Machine learning", "Browser extension"],
      status: { type: "download", label: "Download .zip", href: "[PHEND ZIP URL — replace]" },
      links: [],
      steps: [
        {
          title: "The problem",
          text: "Phishing pages look exactly like the real thing. Most people can't tell until it's too late.",
          image: "",
          caption: "A phishing page that looks legitimate",
        },
        {
          title: "How it decides",
          text: "A LightGBM model, DOM analysis and admin-set rules (trusted domains, blocklist, thresholds) combine into one verdict, shown as a warning overlay, toolbar icon and side panel.",
          image: "",
          caption: "Detection pipeline",
        },
        {
          title: "The system behind it",
          text: "A Chrome MV3 extension in TypeScript and Vite, a FastAPI backend as the single source of truth, a Next.js admin dashboard, and Supabase for auth, data and storage. Hosted on Render and Vercel.",
          image: "",
          caption: "Extension, API, dashboard and database",
        },
        {
          title: "Private by design",
          text: "Page content and browsing history never leave the device. Telemetry is anonymized, every public endpoint is rate-limited, and admin routes need a signed token.",
          image: "",
          caption: "Privacy and security",
        },
        {
          title: "Try it",
          text: "Download the .zip, load it in Chrome as an unpacked extension, and Phend warns you before you type anything in.",
          image: "",
          caption: "Installing the extension",
        },
      ],
      tags: ["LightGBM", "TypeScript", "Chrome MV3", "FastAPI", "Next.js", "Supabase", "Tailwind", "Recharts", "Vite", "Render", "Vercel"],
    },
    {
      index: "02",
      name: "Dan Eric's Grand Ice Cream",
      title: "Dan Eric's — Admin & POS",
      kind: "Admin & POS system for a real business",
      summary: "Orders, inventory, flavors, receipts and sales reports for a real ice-cream shop, in one admin system.",
      icon: "icecream",
      logo: "/projects/icecream-logo.png",
      badges: ["Real client", "Point of sale"],
      status: { type: "private", label: "Live · private deployment" },
      links: [],
      steps: [
        {
          title: "The problem",
          text: "Orders came in by phone, Messenger, SMS and walk-in, while stock, flavors and receipts were tracked by hand.",
          image: "",
          caption: "The old process",
        },
        {
          title: "One flow for every order",
          text: "Orders move from Pending to Confirmed, Preparing and Delivered. Delivering an order deducts stock and creates the receipt automatically.",
          image: "",
          caption: "Order workflow",
        },
        {
          title: "Reports that matter",
          text: "A dashboard with daily to lifetime sales, best-selling flavors and sizes, low-stock alerts and sales charts.",
          image: "",
          caption: "Sales dashboard",
        },
        {
          title: "Runs anywhere, zero install",
          text: "PHP 8 and SQLite with a bundled PHP runtime. A PowerShell build script packs it into one zip: unzip, double-click, done. I migrated the schema from MySQL to SQLite to make that possible.",
          image: "",
          caption: "Portable build",
        },
      ],
      tags: ["PHP 8", "SQLite", "JavaScript", "Chart.js", "PowerShell", "MySQL → SQLite"],
    },
    {
      index: "03",
      name: "QuickServe",
      title: "QuickServe — Canteen Kiosk",
      kind: "Canteen ordering kiosk & live queue",
      summary: "A canteen ordering kiosk: customers order or reserve, then watch a live queue until their food is ready. Staff get sales dashboards.",
      icon: "shield",
      logo: "/projects/quickserve-logo.png",
      badges: ["Web app", "Live queue"],
      status: { type: "none" },
      links: [],
      steps: [
        {
          title: "Order from the menu",
          text: "Customers browse the menu, build a cart, and choose dine in, take out, or reserve a table.",
          image: "/projects/quickserve/menu.jpg",
          caption: "Dishes and snacks from the QuickServe menu",
        },
        {
          title: "Reserve with a downpayment",
          text: "Reservations take a date, a time and a 30% minimum downpayment. Every order gets a number and a receipt you can save as an image.",
          image: "",
          caption: "Checkout and receipt",
        },
        {
          title: "A live queue on screen",
          text: "A display tracks each order from Pending to Preparing to Ready for Pickup, so nobody has to ask where their food is.",
          image: "",
          caption: "Order queue display",
        },
        {
          title: "Sales at a glance",
          text: "Admins see daily sales, weekly revenue, popular products, hourly traffic and order status in live charts.",
          image: "",
          caption: "Admin analytics dashboard",
        },
      ],
      tags: ["JavaScript", "PHP API", "Chart.js", "html2canvas", "User accounts"],
    },
    {
      index: "04",
      name: "VXSTUDIO",
      title: "VXSTUDIO — Online Store",
      kind: "Streetwear & coffee online store",
      summary: "A storefront for streetwear and artisanal coffee, with a product catalogue, cart, search and bundle promos. Live on Vercel.",
      icon: "shield",
      logo: "/projects/vxstudio-logo.png",
      badges: ["Website", "E-commerce"],
      status: { type: "link", label: "Visit live site", href: "https://vxstudio-seven.vercel.app" },
      links: [{ label: "GitHub", href: "https://github.com/EROLVX/online-shop" }],
      steps: [
        {
          title: "Wear & brew",
          text: "One brand, two lines: VX Wear for tees, jerseys and caps, and VX Brew for coffee. The storefront opens on both.",
          image: "/projects/vxstudio/storefront.jpg",
          caption: "VXSTUDIO storefront banner",
        },
        {
          title: "Shop the catalogue",
          text: "A responsive product grid with search, an image viewer, tabs for details, add-to-cart and bundle promos.",
          image: "/projects/vxstudio/catalogue.jpg",
          caption: "VX Wear and VX Brew products",
        },
        {
          title: "A brand, not just a page",
          text: "Consistent product shots and a lookbook make it feel like a real label. FAQs and a contact page with a map round it out.",
          image: "/projects/vxstudio/lookbook.jpg",
          caption: "VXSTUDIO lookbook",
        },
      ],
      tags: ["HTML5", "CSS3", "Bootstrap 5", "Leaflet", "Vercel"],
    },
  ],

  /**
   * EXPERIENCE & CREDENTIALS (one section; each half shows only when it has a real entry).
   * Certifications: `verify` is either a public verification URL ("Verify ↗") or a
   *   certificate file in /public/certificates ("View ↗"). `note` is optional (e.g. "40-hour training").
   *   `logo` is the issuer's logo (image in /public); without one, `mark` (short text) is shown in the badge.
   * Experience: newest first. `text` is optional (one line on what you did).
   */
  certifications: [
    {
      title: "Introduction to Cybersecurity",
      issuer: "Cisco Networking Academy",
      date: "May 2026",
      note: "Course completion",
      logo: "/certificates/cisco-logo.svg",
      verify: "/certificates/cisco-introduction-to-cybersecurity.pdf",
    },
    {
      title: "Introduction to Data Science with Python",
      issuer: "DICT Region VI · ILCDB",
      date: "May 2026",
      note: "40-hour training",
      logo: "/certificates/dict-seal.png",
      verify: "/certificates/dict-data-science-python.jpg",
    },
    {
      title: "Startup Ideation Workshop",
      issuer: "DICT Region VI",
      date: "Jun 2026",
      note: "Workshop attendance",
      logo: "/certificates/dict-seal.png",
      verify: "/certificates/dict-startup-ideation-workshop.pdf",
    },
    {
      title: "CHED-RAISE 2026",
      issuer: "CHED-RAISE",
      date: "2026",
      note: "Achievement recognition",
      logo: "",
      mark: "CHED",
      verify: "/certificates/ched-raise-2026.png",
    },
  ],

  experience: [
    { year: "[YEAR]", role: "[ROLE]", org: "[ORGANIZATION]", text: "" },
    { year: "[YEAR]", role: "[ROLE]", org: "[ORGANIZATION]", text: "" },
  ],

  /**
   * TESTIMONIALS: real quotes only, with the person's permission.
   * `project` (optional) names the project they're talking about. `photo` (optional) is a path in /public.
   * The section stays hidden until at least one quote is real.
   */
  testimonials: [
    { quote: "[QUOTE — e.g. from the Dan Eric's owner]", name: "[NAME]", role: "[ROLE, COMPANY]", project: "", photo: "" },
  ],

  /** CV / résumé: put the PDF in /public (e.g. /public/James-Lagonero-CV.pdf) and set the path. Empty = hidden. */
  cv: "[CV PDF PATH — e.g. /James-Lagonero-CV.pdf]",

  /**
   * GITHUB ACTIVITY: your contribution graph, read from your public GitHub profile once a day.
   * Private repos only count if "Include private contributions on my profile" is on in GitHub settings.
   * Set to "" to hide the section.
   */
  github: "EROLVX",

  contact: {
    headline: "Let's build something.",
    text: "Open to internships, junior roles and freelance work. The fastest way to reach me is email.",
    email: "erollagonero@gmail.com",
    socials: [
      { label: "GitHub", href: "[GITHUB URL — replace]" },
      { label: "LinkedIn", href: "[LINKEDIN URL — replace]" },
      { label: "Instagram", href: "[INSTAGRAM URL — replace]" },
      { label: "X", href: "[X URL — replace]" },
    ],
  },

  nav: [
    { label: "Projects", href: "#work" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ],
} as const;

/** Placeholder links like "[GITHUB URL — replace]" render as "#" so nothing breaks before you fill them in. */
export const safeHref = (href: string) => (href.startsWith("[") ? "#" : href);

/** True for text still waiting for real info, e.g. "[CERT TITLE]". */
export const isPlaceholder = (text: string) => text.trim().startsWith("[");

/**
 * Sections that are still all placeholders are hidden on the live site.
 * Fill in a real entry in this file and the section (and its menu link) comes back by itself.
 */
/**
 * PLACEHOLDER PREVIEW SWITCH
 * true  → Kind words, Experience & credentials and the CV buttons show even while they
 *         still contain [BRACKET] placeholder text (handy for checking the layout).
 * false → anything still in [brackets] stays hidden (use this before going live
 *         if you haven't filled them in yet).
 */
export const showPlaceholders = true;

/** Keep an entry if it's real, or if placeholders are being previewed */
export const visible = (text: string) => showPlaceholders || !isPlaceholder(text);

export const hasCertifications = site.certifications.some((c) => visible(c.title));
export const hasExperience = site.experience.some((e) => visible(e.role));
export const hasCredentials = hasCertifications || hasExperience;
export const hasTestimonials = site.testimonials.some((t) => visible(t.quote));
/** CV link: the real path, "#" while previewing a placeholder, or null (hidden) */
export const cvHref: string | null = !site.cv ? null : !isPlaceholder(site.cv) ? site.cv : showPlaceholders ? "#" : null;
/** Only real files get the download attribute */
export const cvIsReal = !!site.cv && !isPlaceholder(site.cv);
