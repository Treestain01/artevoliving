import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import type { AddressInfo } from 'node:net';
import { app } from './app.js';
import {
  getFurnitureBySlug,
  listCategories,
  listFurniture,
} from './repository.js';

test('listCategories returns categories sorted by sort_order', () => {
  const cats = listCategories();
  assert.ok(cats.length > 0, 'expected at least one category');
  for (let i = 1; i < cats.length; i++) {
    assert.ok(cats[i].sort_order >= cats[i - 1].sort_order, 'categories must be sorted');
  }
});

test('listFurniture returns summaries with a category and dimensions', () => {
  const items = listFurniture();
  assert.ok(items.length > 0, 'expected furniture items');
  const first = items[0];
  assert.ok(first.slug && first.name, 'summary has slug and name');
  assert.ok(first.category.slug && first.category.name, 'summary has resolved category');
  assert.equal(typeof first.dimensions.width_cm, 'number');
  assert.ok(['chair', 'sofa', 'table', 'lamp', 'shelf', 'bed'].includes(first.model_type));
});

test('listFurniture honors the featured filter', () => {
  const featured = listFurniture({ featured: true });
  assert.ok(
    featured.every((f) => f.featured),
    'every result is featured',
  );
});

test('getFurnitureBySlug returns full detail including ordered images', () => {
  const slug = listFurniture()[0].slug;
  const detail = getFurnitureBySlug(slug);
  assert.ok(detail, 'detail found');
  assert.ok(detail!.description.length > 0, 'has description');
  assert.ok(Array.isArray(detail!.images), 'has images array');
  const primaries = detail!.images.filter((i) => i.is_primary);
  assert.ok(primaries.length <= 1, 'at most one primary image');
});

test('getFurnitureBySlug returns null for unknown slug', () => {
  assert.equal(getFurnitureBySlug('definitely-not-a-real-slug'), null);
});

test('GET /api/furniture/:slug returns 404 for unknown slug', async () => {
  const server = app.listen(0);
  after(() => server.close());
  const { port } = server.address() as AddressInfo;
  const res = await fetch(`http://localhost:${port}/api/furniture/nope-nope-nope`);
  assert.equal(res.status, 404);
  const body = (await res.json()) as { error: string };
  assert.equal(body.error, 'not_found');
});
