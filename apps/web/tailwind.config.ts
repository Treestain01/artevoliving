import type { Config } from 'tailwindcss';

/**
 * Tailwind theme wired to the design tokens in state/design_spec.json.
 * Colors are CSS variables (defined in src/index.css) so the dark/light theme can be
 * swapped by toggling a class on <html> without rebuilding utilities.
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        'surface-raised': 'var(--color-surface-raised)',
        border: 'var(--color-border)',
        'border-strong': 'var(--color-border-strong)',
        fg: 'var(--color-fg)',
        'fg-muted': 'var(--color-fg-muted)',
        'fg-subtle': 'var(--color-fg-subtle)',
        accent: 'var(--color-accent)',
        'accent-hover': 'var(--color-accent-hover)',
        'accent-fg': 'var(--color-accent-fg)',
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        danger: 'var(--color-danger)',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        eyebrow: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.12em', fontWeight: '600' }],
        display: ['4.5rem', { lineHeight: '1.05', letterSpacing: '-0.01em', fontWeight: '600' }],
        h1: ['3rem', { lineHeight: '1.1', letterSpacing: '-0.01em', fontWeight: '600' }],
        h2: ['2.25rem', { lineHeight: '1.15', fontWeight: '500' }],
        h3: ['1.5rem', { lineHeight: '1.25', fontWeight: '500' }],
      },
      borderRadius: {
        sm: '0.25rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1.25rem',
        full: '9999px',
      },
      boxShadow: {
        e1: '0 1px 2px rgba(0,0,0,0.40)',
        e2: '0 8px 24px -8px rgba(0,0,0,0.55)',
        e3: '0 24px 60px -16px rgba(0,0,0,0.65)',
        'glow-accent': '0 0 0 1px #D4A24E, 0 8px 28px -8px rgba(212,162,78,0.35)',
      },
      maxWidth: {
        container: '1440px',
        prose: '65ch',
      },
      screens: {
        xs: '375px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1440px',
      },
      transitionTimingFunction: {
        'ease-out-expo': 'cubic-bezier(0.16,1,0.3,1)',
        'ease-in-expo': 'cubic-bezier(0.7,0,0.84,0)',
      },
    },
  },
  plugins: [],
};

export default config;
