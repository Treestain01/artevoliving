import type { FurnitureSummaryDTO } from '@artevo/types';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ProductCard } from './ProductCard';

const item: FurnitureSummaryDTO = {
  id: 1,
  slug: 'aalto-lounge-chair',
  name: 'Aalto Lounge Chair',
  category: { slug: 'seating', name: 'Seating' },
  designer: 'Ingrid Sandvik',
  collection: 'Nordic Line',
  price_cents: 189000,
  currency: 'USD',
  material: 'Solid oak & wool bouclé',
  color: 'Oat',
  color_hex: '#C9B79C',
  model_type: 'chair',
  availability: 'in_stock',
  featured: true,
  is_new: true,
  dimensions: { width_cm: 72, height_cm: 81, depth_cm: 78 },
  primary_image: { url: 'https://example.com/x.jpg', alt: 'Aalto chair', is_primary: true, sort_order: 0 },
  created_at: '2025-01-01T00:00:00Z',
};

describe('ProductCard', () => {
  it('renders the name, designer, formatted price and links to the detail page', () => {
    render(
      <MemoryRouter>
        <ProductCard item={item} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Aalto Lounge Chair' })).toBeInTheDocument();
    expect(screen.getByText('Ingrid Sandvik')).toBeInTheDocument();
    expect(screen.getByText('$1,890')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/furniture/aalto-lounge-chair');
  });

  it('shows a "New" tag for new arrivals', () => {
    render(
      <MemoryRouter>
        <ProductCard item={item} />
      </MemoryRouter>,
    );
    expect(screen.getByText('New')).toBeInTheDocument();
  });
});
