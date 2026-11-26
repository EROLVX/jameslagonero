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
    heading: "About",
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

  stack: [
    { group: "Languages", items: ["TypeScript", "Python", "PHP", "JavaScript"] },
    { group: "Frontend", items: ["Next.js", "React", "Tailwind CSS", "HTML/CSS"] },
    { group: "Backend", items: ["FastAPI"] },
    { group: "Database", items: ["SQLite"] },
    { group: "Machine Learning", items: ["XGBoost", "Random Forest", "LightGBM", "scikit-learn"] },
    { group: "Browser", items: ["Chromium Extension APIs"] },
    { group: "Tools", items: ["Git / GitHub", "Vercel"] },
  ],

  /**
   * Projects show as cards (Selected work). "View project" opens the details panel
   * with the step-by-step story.
   *  - logo:     app logo image in /public (shown on the card); `icon` is the fallback
   *  - icon:     "shield" | "icecream" (used only when there's no logo)
   *  - badges:   small tags on the card
   *  - status:   how people can get it:
   *              { type: "download", label, href }  → a download button (hidden while href is a [placeholder])
   *              { type: "private",  label }        → a lock badge, no public link
   *              { type: "link",     label, href }  → an external link button (e.g. GitHub)
   *  - steps:    the story in the details panel. Put screenshots in /public and set `image`.
   */
  projects: [
    {
      index: "01",
      name: "Phend",
      title: "Phend — Phishing Detector",
      kind: "ML phishing-detection browser extension",
      summary: "A browser extension that flags phishing sites in real time with machine learning.",
      icon: "shield",
      logo: "/projects/phend-logo.png",
      badges: ["Machine learning", "Browser extension"],
      status: { type: "download", label: "Download .zip", href: "[PHEND ZIP URL — replace]" },
      links: [{ label: "GitHub", href: "[GITHUB URL — replace]" }],
      steps: [
        {
          title: "The problem",
          text: "Phishing pages look exactly like the real thing. Most people can't tell until it's too late.",
          image: "",
          caption: "[SCREENSHOT: a phishing page that looks legitimate]",
        },
        {
          title: "How the model decides",
          text: "An ensemble of XGBoost, Random Forest and LightGBM scores each site in real time from URL and page features.",
          image: "",
          caption: "[DIAGRAM / SCREENSHOT: features → models → score]",
        },
        {
          title: "The stack",
          text: "A Chromium extension talks to a FastAPI model service, with a Next.js site around it.",
          image: "",
          caption: "[SCREENSHOT: extension popup flagging a site]",
        },
        {
          title: "Try it",
          text: "Download the .zip, load it in Chrome as an unpacked extension, and Phend warns you before you type anything in.",
          image: "",
          caption: "[SCREENSHOT: Phend landing page]",
        },
      ],
      tags: ["XGBoost", "Random Forest", "LightGBM", "Next.js", "FastAPI", "Chromium extension"],
    },
    {
      index: "02",
      name: "Dan Eric's Grand Ice Cream",
      title: "Dan Eric's — Admin & POS",
      kind: "Admin & POS system for a real business",
      summary: "Orders, inventory, flavors and receipts for a real ice-cream shop, in one admin system.",
      icon: "icecream",
      logo: "/projects/icecream-logo.png",
      badges: ["Real client", "Point of sale"],
      status: { type: "private", label: "Live · private deployment" },
      links: [
        { label: "GitHub", href: "[GITHUB URL — replace]" },
        { label: "Screenshots", href: "[SCREENSHOTS URL — replace]" },
      ],
      steps: [
        {
          title: "The problem",
          text: "Orders, inventory, flavors, receipts and reports were spread across paper and memory.",
          image: "",
          caption: "[PHOTO / SCREENSHOT: the shop or the old process]",
        },
        {
          title: "One place for everything",
          text: "A single admin system for orders, inventory, products, flavors, receipts and reports, behind session auth.",
          image: "",
          caption: "[SCREENSHOT: admin dashboard]",
        },
        {
          title: "Runs anywhere, zero install",
          text: "PHP 8 + SQLite with a bundled runtime — copy the folder and it runs. Migrated the schema from MySQL to SQLite to make that possible.",
          image: "",
          caption: "[SCREENSHOT: POS / receipt screen]",
        },
      ],
      tags: ["PHP 8", "SQLite", "Session auth", "Portable build", "MySQL → SQLite"],
    },
    {
      index: "03",
      name: "QuickServe",
      title: "QuickServe — Ordering & Queue",
      kind: "Food ordering, reservations & live queue",
      summary: "Customers order or reserve from the menu, then watch a live queue until their food is ready. Staff get sales dashboards.",
      icon: "shield",
      logo: "/projects/quickserve-logo.png",
      badges: ["Web app", "Live queue"],
      status: { type: "link", label: "View on GitHub", href: "https://github.com/EROLVX/quickserve" },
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
  ],

  certifications: [
    { title: "[CERT TITLE]", issuer: "[ISSUER]", date: "[DATE]", verify: "[VERIFY LINK]" },
    { title: "[CERT TITLE]", issuer: "[ISSUER]", date: "[DATE]", verify: "[VERIFY LINK]" },
    { title: "[CERT TITLE]", issuer: "[ISSUER]", date: "[DATE]", verify: "[VERIFY LINK]" },
  ],

  experience: [
    { year: "[YEAR]", role: "[ROLE]", org: "[ORGANIZATION]" },
    { year: "[YEAR]", role: "[ROLE]", org: "[ORGANIZATION]" },
    { year: "[YEAR]", role: "[ROLE]", org: "[ORGANIZATION]" },
  ],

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
    { label: "Work", href: "#work" },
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
export const hasCertifications = site.certifications.some((c) => !isPlaceholder(c.title));
export const hasExperience = site.experience.some((e) => !isPlaceholder(e.role));
