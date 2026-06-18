import type { Availability } from '@artevo/types';
import { availabilityLabel } from '../../lib/format';

/** Small pill. Color is never the sole signal — text always present (a11y). */
export function Tag({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'accent' }) {
  const tones = {
    neutral: 'bg-surface-raised text-fg-muted border-border',
    accent: 'bg-accent/15 text-accent border-accent/40',
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

const DOT: Record<Availability, string> = {
  in_stock: 'bg-success',
  made_to_order: 'bg-warning',
  sold_out: 'bg-danger',
};

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-fg-muted">
      <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[availability]}`} aria-hidden="true" />
      {availabilityLabel(availability)}
    </span>
  );
}
