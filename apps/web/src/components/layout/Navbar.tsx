import { NavLink } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';

const linkBase =
  'relative py-1 text-sm font-medium text-fg-muted transition-colors hover:text-fg';
const linkActive = 'text-fg';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} theme`}
      className="flex h-11 w-11 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-raised hover:text-fg"
    >
      {theme === 'dark' ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <nav
        className="container-page flex h-16 items-center justify-between"
        aria-label="Primary"
      >
        <NavLink to="/" className="flex items-baseline gap-2">
          <span className="font-display text-xl font-semibold tracking-tight text-fg">Artevo</span>
          <span className="text-eyebrow uppercase tracking-[0.2em] text-accent">Living</span>
        </NavLink>

        <div className="flex items-center gap-6">
          <NavLink to="/" end className={({ isActive }) => `${linkBase} ${isActive ? linkActive : ''}`}>
            Home
          </NavLink>
          <NavLink
            to="/catalogue"
            className={({ isActive }) => `${linkBase} ${isActive ? linkActive : ''}`}
          >
            Catalogue
          </NavLink>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
