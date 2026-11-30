interface FormBadgeProps {
  tier: 'good' | 'average' | 'poor' | string;
  label: string;
  score?: number;
}

/**
 * Semantic form indicator pairing Green / Yellow / Red color with an explicit
 * text label so status is never communicated by color alone.
 */
export default function FormBadge({ tier, label, score }: FormBadgeProps) {
  const styles =
    tier === 'good'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80'
      : tier === 'poor'
      ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/80'
      : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap shrink-0 ${styles}`}
    >
      <span>{label}</span>
      {typeof score === 'number' && (
        <span className="font-mono-num opacity-85">({score})</span>
      )}
    </span>
  );
}
