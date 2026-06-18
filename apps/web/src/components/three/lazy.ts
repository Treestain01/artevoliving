import { lazy } from 'react';

/**
 * Lazy entry points for the 3D layer. Importing these (instead of the barrel) lets the
 * bundler split Three.js / R3F into a separate chunk that loads only on pages that show
 * 3D (Home hero, Detail viewer) — the catalogue and other routes stay light.
 */
export const HeroScene = lazy(() =>
  import('./HeroScene').then((m) => ({ default: m.HeroScene })),
);

export const ModelViewer = lazy(() =>
  import('./ModelViewer').then((m) => ({ default: m.ModelViewer })),
);
