import SectionLabel from "./SectionLabel";
import {
  Bot,
  BrainCircuit,
  Code,
  Monitor,
  Palette,
  PenTool,
  Rocket,
  Smartphone,
  Sparkles,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { site } from "@/content/site";
import { ClaudeLogo, OpenCodeLogo } from "./BrandIcons";

/** Icon names usable in content/site.ts → about.body chips */
const ICONS: Record<string, LucideIcon> = {
  code: Code,
  palette: Palette,
  monitor: Monitor,
  brain: BrainCircuit,
  workflow: Workflow,
  zap: Zap,
  pen: PenTool,
  rocket: Rocket,
  sparkles: Sparkles,
  bot: Bot,
  phone: Smartphone,
};

/** AI tool logos for the overlapping logo stack */
const TOOLS: Record<string, { name: string; Logo: (p: { className?: string }) => React.ReactElement }> = {
  claude: { name: "Claude", Logo: ClaudeLogo },
  // OpenAI's mark isn't in the open icon set, so a neutral sparkle stands in (see BrandIcons.tsx)
  openai: { name: "OpenAI", Logo: ({ className }) => <Sparkles className={className} color="#000" strokeWidth={2.2} /> },
  opencode: { name: "OpenCode", Logo: OpenCodeLogo },
};

type Piece = string | { chip: string; icon: string } | { tools: readonly string[]; label: string };

/** Small pill with an icon, sitting inline in a sentence */
function Chip({ label, icon }: { label: string; icon: string }) {
  const Icon = ICONS[icon] ?? Sparkles;
  return (
    <span className="mx-[0.1em] inline-flex translate-y-[-0.06em] items-center gap-[0.35em] whitespace-nowrap rounded-full border border-line bg-card px-[0.55em] py-[0.12em] align-middle font-semibold leading-tight text-fg transition-colors hover:border-accent">
      <Icon className="size-[0.9em] shrink-0" strokeWidth={2.2} aria-hidden="true" />
      {label}
    </span>
  );
}

/** Overlapping round logo badges + label, e.g. Claude / OpenAI / OpenCode */
function ToolStack({ tools, label }: { tools: readonly string[]; label: string }) {
  return (
    <span className="mx-[0.1em] inline-flex translate-y-[-0.06em] items-center gap-[0.45em] whitespace-nowrap align-middle font-semibold text-fg">
      <span className="inline-flex items-center">
        {tools.map((t, i) => {
          const tool = TOOLS[t];
          if (!tool) return null;
          return (
            <span
              key={t}
              title={tool.name}
              className={`grid size-[1.55em] place-items-center rounded-full bg-white ring-2 ring-bg ${i > 0 ? "-ml-[0.45em]" : ""}`}
            >
              <tool.Logo className="size-[0.95em]" />
            </span>
          );
        })}
      </span>
      {label}
    </span>
  );
}

/** ABOUT — the sheet that slides over the pinned hero (higher z-index + solid background). */
export default function About() {
  const { about } = site;
  return (
    <section
      id="about"
      className="relative z-10 flex min-h-[100svh] flex-col justify-center rounded-t-[1.5rem] border-t border-line bg-bg px-4 py-28 shadow-[0_-30px_60px_-24px_rgba(0,0,0,0.35)] sm:rounded-t-[2.5rem] sm:px-6 lg:px-10"
    >
      <div className="mx-auto w-full max-w-6xl">
        <SectionLabel index="01" title={about.heading} />

        <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] md:gap-16 lg:gap-24">
        {/* Quick facts: a tidy column on the left (desktop), under the story on phones */}
        <dl className="order-2 grid content-start gap-0 border-t border-line sm:grid-cols-3 md:order-1 md:grid-cols-1">
          {about.facts.map((f) => (
            <div data-reveal key={f.label} className="border-b border-line py-5 sm:pr-6 md:pr-0">
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{f.label}</dt>
              <dd className="mt-1.5 text-base font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="order-1 max-w-2xl space-y-[1.15em] text-[1.0625rem] font-medium leading-[1.85] text-muted sm:text-lg md:order-2">
          {about.body.map((para, pi) => {
            const pieces = para as readonly Piece[];
            return (
              <p data-reveal key={pi}>
                {pieces.map((piece, i) => {
                  if (typeof piece === "string") {
                    // punctuation right after a chip is drawn with the chip (below), so drop it here
                    const prev = pieces[i - 1];
                    const text = prev && typeof prev !== "string" ? piece.replace(/^[,.;:!?]/, "") : piece;
                    return <span key={i}>{text}</span>;
                  }
                  // keep a following "," or "." on the same line as its chip
                  const next = pieces[i + 1];
                  const punct = typeof next === "string" ? (next.match(/^[,.;:!?]/)?.[0] ?? "") : "";
                  const el = "chip" in piece ? <Chip label={piece.chip} icon={piece.icon} /> : <ToolStack tools={piece.tools} label={piece.label} />;
                  return (
                    <span key={i} className="whitespace-nowrap">
                      {el}
                      {punct}
                    </span>
                  );
                })}
              </p>
            );
          })}
        </div>
        </div>
      </div>
    </section>
  );
}
