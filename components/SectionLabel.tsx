/** Small numbered label + large heading used at the top of each section. */
export default function SectionLabel({ index, title, id }: { index: string; title: string; id?: string }) {
  return (
    <div className="mb-12 flex items-baseline gap-4 sm:mb-16">
      <span className="text-xs font-medium tabular-nums text-muted">{index}</span>
      <h2 id={id} data-reveal className="text-[clamp(2.2rem,6vw,4.5rem)] font-black leading-none tracking-[-0.045em]">
        {title}
      </h2>
    </div>
  );
}
