import type { Dimensions, ModelType } from '@artevo/types';

/** Everything a procedural furniture model needs to render. */
export interface FurnitureModelProps {
  modelType: ModelType;
  /** Dominant material color (hex), used to tint the model. */
  colorHex: string;
  dimensions: Dimensions;
}

/** Public props for the reusable 3D viewer frame. */
export interface ModelViewerProps {
  model: FurnitureModelProps;
  /** Accessible label, e.g. "Interactive 3D model of the Aalto Lounge Chair". */
  ariaLabel: string;
  /** Allow drag-to-rotate / zoom. Detail page = true; small previews = false. */
  interactive?: boolean;
  /** Auto-rotate when idle (disabled under prefers-reduced-motion). */
  autoRotate?: boolean;
  /** Static image shown on no-WebGL / load error / reduced-motion fallback. */
  fallbackImage?: { url: string; alt: string } | null;
  className?: string;
}
