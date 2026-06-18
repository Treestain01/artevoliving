import type { FurnitureDetailDTO, FurnitureSummaryDTO } from '@artevo/types';
import { Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EnquireModal } from '../components/EnquireModal';
import { ProductCard } from '../components/ProductCard';
import { ErrorState } from '../components/states/Feedback';
import { ModelViewer } from '../components/three/lazy';
import { ViewerFallback } from '../components/three/ViewerFallback';
import { AvailabilityBadge, Tag } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { SmartImage } from '../components/ui/SmartImage';
import { useAsync } from '../hooks/useAsync';
import { ApiError, fetchFurnitureBySlug, fetchRelated } from '../lib/api';
import { formatDimensions, formatPrice } from '../lib/format';

export function DetailPage() {
  const { slug = '' } = useParams();
  const detail = useAsync((s) => fetchFurnitureBySlug(slug, s), [slug]);
  const related = useAsync((s) => fetchRelated(slug, s), [slug]);

  if (detail.status === 'loading') {
    return (
      <div className="container-page py-12">
        <div className="grid animate-pulse gap-10 lg:grid-cols-2">
          <div className="aspect-square rounded-xl bg-surface-raised" />
          <div className="space-y-4">
            <div className="h-4 w-1/3 rounded bg-surface-raised" />
            <div className="h-10 w-2/3 rounded bg-surface-raised" />
            <div className="h-24 rounded bg-surface-raised" />
          </div>
        </div>
      </div>
    );
  }

  if (detail.status === 'error') {
    const notFound = detail.error instanceof ApiError && detail.error.status === 404;
    return (
      <div className="container-page py-20">
        {notFound ? (
          <div className="text-center">
            <p className="eyebrow">404</p>
            <h1 className="mt-2 font-display text-h1 text-fg">This piece has moved on</h1>
            <p className="mt-3 text-fg-muted">We couldn’t find the furniture you were looking for.</p>
            <Link
              to="/catalogue"
              className="mt-8 inline-block text-sm font-medium text-accent hover:underline"
            >
              ← Back to the catalogue
            </Link>
          </div>
        ) : (
          <ErrorState onRetry={() => window.location.reload()} />
        )}
      </div>
    );
  }

  // key on slug so the gallery view index + enquiry state reset when navigating between pieces.
  return (
    <DetailView
      key={detail.data.slug}
      item={detail.data}
      related={related.status === 'success' ? related.data : []}
    />
  );
}

function DetailView({
  item,
  related,
}: {
  item: FurnitureDetailDTO;
  related: FurnitureSummaryDTO[];
}) {
  const [enquireOpen, setEnquireOpen] = useState(false);
  // view 0 = 3D model; 1..n = photo at images[view-1]
  const [view, setView] = useState(0);
  const primary = item.images.find((i) => i.is_primary) ?? item.images[0] ?? null;

  return (
    <div className="container-page py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-fg-muted">
        <Link to="/" className="hover:text-fg">
          Home
        </Link>
        <span className="px-2 text-fg-subtle">/</span>
        <Link to={`/catalogue?category=${item.category.slug}`} className="hover:text-fg">
          {item.category.name}
        </Link>
        <span className="px-2 text-fg-subtle">/</span>
        <span className="text-fg">{item.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Viewer + gallery */}
        <div>
          <div className="aspect-square w-full">
            {view === 0 ? (
              <Suspense fallback={<ViewerFallback className="h-full w-full" />}>
                <ModelViewer
                  className="h-full w-full"
                  model={{
                    modelType: item.model_type,
                    colorHex: item.color_hex,
                    dimensions: item.dimensions,
                  }}
                  ariaLabel={`Interactive 3D model of the ${item.name}. Drag to rotate, scroll to zoom.`}
                  interactive
                  autoRotate
                  fallbackImage={primary ? { url: primary.url, alt: primary.alt } : null}
                />
              </Suspense>
            ) : (
              <SmartImage
                src={item.images[view - 1]?.url}
                alt={item.images[view - 1]?.alt ?? item.name}
                className="h-full w-full rounded-xl border border-border object-cover"
              />
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-3" role="group" aria-label="Media views">
            <Thumb active={view === 0} onClick={() => setView(0)} aria-label="View 3D model">
              <span className="font-display text-sm text-accent">3D</span>
            </Thumb>
            {item.images.map((img, i) => (
              <Thumb
                key={img.url}
                active={view === i + 1}
                onClick={() => setView(i + 1)}
                aria-label={`View photo: ${img.alt}`}
              >
                <SmartImage src={img.url} alt={img.alt} className="h-full w-full object-cover" />
              </Thumb>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="eyebrow">{item.collection}</p>
          <h1 className="mt-2 font-display text-h1 text-fg">{item.name}</h1>
          <p className="mt-2 text-lg text-fg-muted">by {item.designer}</p>

          <div className="mt-5 flex items-center gap-4">
            <span className="mono-nums text-2xl text-fg">
              {formatPrice(item.price_cents, item.currency)}
            </span>
            <AvailabilityBadge availability={item.availability} />
          </div>

          <div className="mt-3 flex gap-2">
            {item.is_new && <Tag tone="accent">New</Tag>}
            {item.featured && <Tag>Featured</Tag>}
          </div>

          <p className="mt-6 max-w-prose leading-relaxed text-fg-muted">{item.description}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => setEnquireOpen(true)}>
              Enquire / Request a quote
            </Button>
          </div>
          <p className="mt-2 text-xs text-fg-subtle">
            No checkout — every piece is sold through a personal consultation.
          </p>

          {/* Spec table */}
          <dl className="mt-10 divide-y divide-border border-y border-border">
            <SpecRow label="Dimensions" value={formatDimensions(item.dimensions)} />
            <SpecRow label="Material" value={item.material} />
            <SpecRow label="Colour" value={item.color} />
            <SpecRow label="Weight" value={`${item.weight_kg} kg`} />
            <SpecRow label="Category" value={item.category.name} />
            <SpecRow label="Collection" value={item.collection} />
          </dl>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20" aria-label="Related furniture">
          <h2 className="mb-6 font-display text-h2 text-fg">You may also like</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {related.slice(0, 4).map((r) => (
              <ProductCard key={r.id} item={r} />
            ))}
          </div>
        </section>
      )}

      {enquireOpen && <EnquireModal itemName={item.name} onClose={() => setEnquireOpen(false)} />}
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt className="text-sm text-fg-muted">{label}</dt>
      <dd className="mono-nums text-right text-sm text-fg">{value}</dd>
    </div>
  );
}

function Thumb({
  active,
  onClick,
  children,
  'aria-label': ariaLabel,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  'aria-label': string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`flex h-16 w-16 items-center justify-center overflow-hidden rounded-md border bg-surface transition-colors ${
        active ? 'border-accent' : 'border-border hover:border-border-strong'
      }`}
    >
      {children}
    </button>
  );
}
