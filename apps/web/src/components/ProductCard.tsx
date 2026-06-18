import type { FurnitureSummaryDTO } from '@artevo/types';
import { Link } from 'react-router-dom';
import { formatPrice } from '../lib/format';
import { Tag } from './ui/Badge';
import { SmartImage } from './ui/SmartImage';

export function ProductCard({ item }: { item: FurnitureSummaryDTO }) {
  return (
    <Link
      to={`/furniture/${item.slug}`}
      className="group block overflow-hidden rounded-lg border border-border bg-surface transition-[border-color,box-shadow] duration-200 ease-out-expo hover:border-border-strong hover:shadow-e2 focus-visible:shadow-glow-accent"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-raised">
        <SmartImage
          src={item.primary_image?.url}
          alt={item.primary_image?.alt ?? item.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out-expo motion-safe:group-hover:scale-[1.03]"
        />
        {(item.is_new || item.featured) && (
          <div className="absolute left-3 top-3 flex gap-2">
            {item.is_new && <Tag tone="accent">New</Tag>}
            {item.featured && !item.is_new && <Tag tone="accent">Featured</Tag>}
          </div>
        )}
      </div>
      <div className="space-y-1 p-4">
        <p className="eyebrow text-fg-subtle">{item.category.name}</p>
        <h3 className="font-display text-lg text-fg transition-colors duration-200 group-hover:text-accent">
          {item.name}
        </h3>
        <p className="text-sm text-fg-muted">{item.designer}</p>
        <p className="mono-nums pt-1 text-fg">{formatPrice(item.price_cents, item.currency)}</p>
      </div>
    </Link>
  );
}
