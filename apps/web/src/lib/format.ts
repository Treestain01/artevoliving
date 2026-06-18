import type { Availability, Dimensions } from '@artevo/types';

/** Format integer cents + ISO currency into a localized price string. */
export function formatPrice(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

/** "W 72 × H 81 × D 78 cm" */
export function formatDimensions(d: Dimensions): string {
  return `W ${d.width_cm} × H ${d.height_cm} × D ${d.depth_cm} cm`;
}

const AVAILABILITY_LABELS: Record<Availability, string> = {
  in_stock: 'In stock',
  made_to_order: 'Made to order',
  sold_out: 'Sold out',
};

export function availabilityLabel(a: Availability): string {
  return AVAILABILITY_LABELS[a];
}
