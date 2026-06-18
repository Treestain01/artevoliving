import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="container-page grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-xl font-semibold text-fg">Artevo</span>
            <span className="text-eyebrow uppercase tracking-[0.2em] text-accent">Living</span>
          </p>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-fg-muted">
            A curated showcase of designer furniture. Explore each piece in interactive 3D, then
            reach out for a personal consultation — every commission is made to last.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-3">Explore</p>
          <ul className="space-y-2 text-sm text-fg-muted">
            <li>
              <Link to="/" className="hover:text-fg">
                Home
              </Link>
            </li>
            <li>
              <Link to="/catalogue" className="hover:text-fg">
                Catalogue
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3">Studio</p>
          <ul className="space-y-2 text-sm text-fg-muted">
            <li>By appointment only</li>
            <li>hello@artevoliving.example</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="container-page py-6 text-xs text-fg-subtle">
          © {new Date().getFullYear()} Artevo Living. A demonstration showcase — pieces and prices
          are illustrative.
        </p>
      </div>
    </footer>
  );
}
