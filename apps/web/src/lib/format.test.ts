import { describe, expect, it } from 'vitest';
import { availabilityLabel, formatDimensions, formatPrice } from './format';

describe('formatPrice', () => {
  it('renders integer cents as a whole-dollar currency string', () => {
    expect(formatPrice(189000, 'USD')).toBe('$1,890');
  });
  it('defaults to USD', () => {
    expect(formatPrice(52000)).toBe('$520');
  });
});

describe('formatDimensions', () => {
  it('formats W × H × D in cm', () => {
    expect(formatDimensions({ width_cm: 72, height_cm: 81, depth_cm: 78 })).toBe(
      'W 72 × H 81 × D 78 cm',
    );
  });
});

describe('availabilityLabel', () => {
  it('maps enum values to human labels', () => {
    expect(availabilityLabel('in_stock')).toBe('In stock');
    expect(availabilityLabel('made_to_order')).toBe('Made to order');
    expect(availabilityLabel('sold_out')).toBe('Sold out');
  });
});
