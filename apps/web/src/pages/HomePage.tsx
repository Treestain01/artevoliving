import type { FurnitureSummaryDTO } from '@artevo/types';
import { motion } from 'framer-motion';
import { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SkeletonCard } from '../components/states/Feedback';
import { HeroScene } from '../components/three/lazy';
import { ViewerFallback } from '../components/three/ViewerFallback';
import { buttonClasses } from '../components/ui/Button';
import { useAsync, type AsyncState } from '../hooks/useAsync';
import { fetchFurniture } from '../lib/api';

export function HomePage() {
  const featured = useAsync((s) => fetchFurniture({ featured: true }, s), []);
  const fresh = useAsync((s) => fetchFurniture({ is_new: true }, s), []);

  return (
    <div>
      {/* Hero */}
      <section className="container-page grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="eyebrow">Designer furniture, in 3D</p>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.05] tracking-tight text-fg">
            Furniture worth
            <br />
            turning around.
          </h1>
          <p className="mt-6 max-w-prose text-lg leading-relaxed text-fg-muted">
            Artevo Living is a curated showcase of pieces from independent studios. Explore each one
            from every angle in your browser, then enquire for a personal consultation.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/catalogue" className={buttonClasses('primary', 'lg')}>
              Browse the catalogue
            </Link>
            <a href="#featured" className={buttonClasses('secondary', 'lg')}>
              See featured pieces
            </a>
          </div>
        </motion.div>

        <div className="relative h-[360px] sm:h-[460px] lg:h-[560px]">
          <Suspense fallback={<ViewerFallback className="h-full w-full" />}>
            <HeroScene className="h-full w-full" />
          </Suspense>
        </div>
      </section>

      <Section
        id="featured"
        eyebrow="Curated"
        title="Featured pieces"
        subtitle="A rotating selection from our designers."
        state={featured}
        cta={{ label: 'View all', to: '/catalogue' }}
      />

      <Section
        eyebrow="Just landed"
        title="New arrivals"
        subtitle="The latest additions to the collection."
        state={fresh}
      />

      {/* Brand / story */}
      <section className="container-page grid items-center gap-10 py-20 lg:grid-cols-2">
        <div className="aspect-[4/3] overflow-hidden rounded-xl border border-border bg-gradient-to-br from-surface-raised to-surface" />
        <div>
          <p className="eyebrow">Our approach</p>
          <h2 className="mt-3 font-display text-h2 text-fg">Considered, not mass-produced.</h2>
          <p className="mt-5 max-w-prose leading-relaxed text-fg-muted">
            Every piece in the Artevo catalogue is selected for how it feels to live with — the
            grain of the timber, the weight of the wool, the way light falls across a curve. We work
            with a small group of studios and show their work the way it deserves to be seen:
            slowly, and in three dimensions.
          </p>
          <Link to="/catalogue" className={`${buttonClasses('secondary')} mt-7`}>
            Explore the collection
          </Link>
        </div>
      </section>
    </div>
  );
}

function Section({
  id,
  eyebrow,
  title,
  subtitle,
  state,
  cta,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  state: AsyncState<FurnitureSummaryDTO[]>;
  cta?: { label: string; to: string };
}) {
  return (
    <section id={id} className="container-page py-14 scroll-mt-20">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-2 font-display text-h2 text-fg">{title}</h2>
          <p className="mt-2 text-fg-muted">{subtitle}</p>
        </div>
        {cta && (
          <Link to={cta.to} className="shrink-0 text-sm font-medium text-accent hover:underline">
            {cta.label} →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {state.status === 'loading' &&
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        {state.status === 'success' &&
          state.data.slice(0, 4).map((item) => <ProductCard key={item.id} item={item} />)}
        {state.status === 'error' && (
          <p className="col-span-full text-fg-muted">Couldn’t load this section right now.</p>
        )}
      </div>
    </section>
  );
}
