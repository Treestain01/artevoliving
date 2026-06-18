import type { CategoryDTO, FurnitureSummaryDTO } from '@artevo/types';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, ErrorState, SkeletonCard } from '../components/states/Feedback';
import { useAsync } from '../hooks/useAsync';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { fetchCategories, fetchFurniture } from '../lib/api';

type Sort = 'newest' | 'price_asc' | 'price_desc';

const SORTS: { value: Sort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
];

function sortItems(items: FurnitureSummaryDTO[], sort: Sort): FurnitureSummaryDTO[] {
  const copy = [...items];
  switch (sort) {
    case 'price_asc':
      return copy.sort((a, b) => a.price_cents - b.price_cents);
    case 'price_desc':
      return copy.sort((a, b) => b.price_cents - a.price_cents);
    case 'newest':
    default:
      return copy.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
}

function matchesSearch(item: FurnitureSummaryDTO, q: string): boolean {
  if (!q) return true;
  const hay = `${item.name} ${item.designer} ${item.material} ${item.category.name}`.toLowerCase();
  return hay.includes(q.toLowerCase());
}

export function CataloguePage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const sortParam = params.get('sort');
  const sort: Sort = SORTS.some((s) => s.value === sortParam) ? (sortParam as Sort) : 'newest';

  const qParam = params.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebouncedValue(searchInput, 250);

  // Resync the input when the URL changes externally (back/forward, shared link).
  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  const categoriesState = useAsync((s) => fetchCategories(s), []);
  const furnitureState = useAsync((s) => fetchFurniture({}, s), []);

  function update(key: string, value: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }

  const visible = useMemo(() => {
    if (furnitureState.status !== 'success') return [];
    const byCategory = category
      ? furnitureState.data.filter((f) => f.category.slug === category)
      : furnitureState.data;
    const bySearch = byCategory.filter((f) => matchesSearch(f, debouncedSearch));
    return sortItems(bySearch, sort);
  }, [furnitureState, category, debouncedSearch, sort]);

  return (
    <div className="container-page py-12">
      <header className="mb-8">
        <p className="eyebrow">The collection</p>
        <h1 className="mt-2 font-display text-h1 text-fg">Catalogue</h1>
        <p className="mt-2 text-fg-muted" aria-live="polite">
          {furnitureState.status === 'success'
            ? `${visible.length} ${visible.length === 1 ? 'piece' : 'pieces'}`
            : 'Loading the collection…'}
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        {/* Filters */}
        <aside className="space-y-8">
          <div>
            <label htmlFor="search" className="mb-2 block text-sm font-medium text-fg-muted">
              Search
            </label>
            <input
              id="search"
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                update('q', e.target.value);
              }}
              placeholder="Name, material, designer…"
              className="w-full rounded-md border border-border-strong bg-bg px-3 py-2 text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-fg-muted">Category</legend>
            <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
              <CategoryPill label="All" active={category === ''} onClick={() => update('category', '')} />
              {categoriesState.status === 'success' &&
                categoriesState.data.map((c: CategoryDTO) => (
                  <CategoryPill
                    key={c.id}
                    label={c.name}
                    active={category === c.slug}
                    onClick={() => update('category', c.slug)}
                  />
                ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="sort" className="mb-2 block text-sm font-medium text-fg-muted">
              Sort by
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => update('sort', e.target.value)}
              className="w-full rounded-md border border-border-strong bg-bg px-3 py-2 text-fg focus:border-accent focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </aside>

        {/* Results */}
        <section aria-label="Furniture results">
          {furnitureState.status === 'loading' && (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          )}
          {furnitureState.status === 'error' && (
            <ErrorState onRetry={() => window.location.reload()} />
          )}
          {furnitureState.status === 'success' && visible.length === 0 && (
            <EmptyState
              title="No pieces match your filters"
              hint="Try clearing the search or choosing a different category."
            />
          )}
          {furnitureState.status === 'success' && visible.length > 0 && (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function CategoryPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
        active
          ? 'border-accent bg-accent/15 text-accent'
          : 'border-border text-fg-muted hover:border-border-strong hover:text-fg'
      }`}
    >
      {label}
    </button>
  );
}
