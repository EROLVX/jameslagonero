/**
 * EROLVX wordmark.
 * "EROLV" is set in Inter Black; the final X is a custom mark:
 * two code brackets (> and <) interlocked into an X, with a knockout
 * cut where they cross. Height = Inter's cap height so it sits in the word.
 */
export function BracketX({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 100"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* ">" */}
      <polygon points="0,0 26,0 48,50 26,100 0,100 22,50" fill="var(--accent-text)" />
      {/* "<" drawn on top, outlined in the page colour to cut the crossing */}
      <polygon
        points="80,0 54,0 32,50 54,100 80,100 58,50"
        fill="var(--accent-text)"
        stroke="var(--bg)"
        strokeWidth={7}
        strokeLinejoin="miter"
        paintOrder="stroke"
      />
    </svg>
  );
}

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-baseline font-black tracking-[-0.045em] leading-none ${className}`}
      aria-label="EROLVX"
      role="img"
    >
      <span aria-hidden="true">EROLV</span>
      <BracketX className="ml-[0.035em] h-[0.727em] w-[0.58em] overflow-hidden" />
    </span>
  );
}
