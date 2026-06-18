import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="container-page py-32 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 font-display text-h1 text-fg">Page not found</h1>
      <p className="mt-3 text-fg-muted">The page you were looking for doesn’t exist.</p>
      <Link to="/" className="mt-8 inline-block text-sm font-medium text-accent hover:underline">
        ← Back home
      </Link>
    </div>
  );
}
