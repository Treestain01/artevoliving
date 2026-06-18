import { Button } from '../ui/Button';

/** Loading placeholder card matching the ProductCard footprint. */
export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface" aria-hidden="true">
      <div className="aspect-[4/5] animate-pulse bg-surface-raised" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-surface-raised" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-raised" />
        <div className="h-3 w-1/4 animate-pulse rounded bg-surface-raised" />
      </div>
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-20 text-center">
      <p className="font-display text-h3 text-fg">{title}</p>
      {hint && <p className="mt-2 max-w-sm text-fg-muted">{hint}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-danger/40 bg-danger/5 py-20 text-center"
    >
      <p className="font-display text-h3 text-fg">Something didn’t load</p>
      <p className="mt-2 max-w-sm text-fg-muted">
        {message ?? 'We couldn’t reach the gallery. Please try again.'}
      </p>
      {onRetry && (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
