/** Placeholder shown while the 3D chunk loads (Suspense fallback). */
export function ViewerFallback({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center rounded-xl border border-border bg-surface ${className}`}
      aria-hidden="true"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-border-strong border-t-accent" />
    </div>
  );
}
