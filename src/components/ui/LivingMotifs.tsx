/**
 * Living Veins SVG botanical corner motif — draws organic leaf venation
 * around featured botanical photography without obstructing the image.
 */
export function LivingVeinsCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M8 112 C 24 72, 56 38, 112 10"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="animate-draw-vein"
      />
      <path
        d="M36 66 C 34 46, 42 30, 56 18"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        className="animate-draw-vein"
      />
      <path
        d="M58 46 C 72 44, 88 38, 100 28"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        className="animate-draw-vein"
      />
      <path
        d="M22 86 C 38 82, 56 76, 72 64"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        className="animate-draw-vein"
      />
    </svg>
  );
}

/**
 * Field-Note Annotation leader line connecting a botanical photograph
 * to its scientific metadata callout.
 */
export function FieldAnnotation({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 text-xs">
      <div className="hidden sm:flex items-center shrink-0">
        <span className="w-2 h-2 rounded-full bg-[var(--accent-secondary)]" />
        <span className="w-8 h-px bg-[var(--border-strong)]" />
      </div>
      <div>
        <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-secondary)] block">
          {label}
        </span>
        <span className="text-xs font-medium text-[var(--ink-primary)]">{value}</span>
      </div>
    </div>
  );
}
