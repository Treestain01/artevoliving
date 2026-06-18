import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ErrorInfo,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Bounds, Center, ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { Group } from 'three';

import { FurnitureModel } from './FurnitureModel';
import type { FurnitureModelProps, ModelViewerProps } from './types';

/** SSR-safe `prefers-reduced-motion` check, reactive to changes. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (): void => setReduced(mq.matches);
    update();
    // addEventListener is the modern API; guard for older Safari.
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return reduced;
}

/** One-time WebGL availability probe (SSR-safe). */
function detectWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

/** Idle duration after pointer interaction before auto-rotate resumes (ms). */
const RESUME_DELAY_MS = 4000;
/** Auto-rotate speed in radians/sec for ~8s per revolution. */
const ROTATE_SPEED = (Math.PI * 2) / 8;

interface RotatingModelProps {
  model: FurnitureModelProps;
  /** When false, the model holds a still frame (no rotation). */
  rotate: boolean;
  /** Ref shared with the interaction tracker so we can pause while dragging. */
  lastInteractionRef: MutableRefObject<number>;
}

/**
 * Wraps the furniture in a rotating group. Rotation is driven imperatively via
 * useFrame so React never re-renders per-frame. Auto-rotate pauses while the
 * user is interacting and resumes RESUME_DELAY_MS after the last interaction.
 */
function RotatingModel({ model, rotate, lastInteractionRef }: RotatingModelProps): JSX.Element {
  const ref = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!rotate || !ref.current) return;
    const idleFor = performance.now() - lastInteractionRef.current;
    if (idleFor < RESUME_DELAY_MS) return;
    ref.current.rotation.y += ROTATE_SPEED * delta;
  });

  return (
    <group ref={ref}>
      <FurnitureModel {...model} />
    </group>
  );
}

interface SceneProps {
  model: FurnitureModelProps;
  interactive: boolean;
  rotate: boolean;
}

/** The R3F scene graph: framing, lights, environment, shadow, model, controls. */
function Scene({ model, interactive, rotate }: SceneProps): JSX.Element {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const lastInteractionRef = useRef<number>(0);

  const handleInteractStart = useCallback(() => {
    lastInteractionRef.current = performance.now();
  }, []);
  const handleInteractChange = useCallback(() => {
    lastInteractionRef.current = performance.now();
  }, []);

  return (
    <>
      {/* Showroom lighting: soft warm key + cool fill + subtle warm rim. */}
      <hemisphereLight args={['#4a4540', '#0a0908', 0.35]} />
      <directionalLight
        position={[3, 5, 2]}
        intensity={1.1}
        color={'#fff4e6'}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 2, -2]} intensity={0.4} color={'#cdd6ff'} />
      <directionalLight position={[0, 2, -5]} intensity={0.5} color={'#ffd9a0'} />

      {/*
        Procedural studio environment for refined reflections — NO preset/files,
        so it bakes locally with zero network dependency. frames={1} renders the
        cubemap once (lighting is static). Lightformers act as soft area sources
        reflected in the model's PBR materials.
      */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#0a0908']} />
        {/* Large warm key panel, camera-right and high. */}
        <Lightformer
          form="rect"
          intensity={3}
          color="#ffe9cc"
          position={[3, 4, 2]}
          rotation={[-Math.PI / 3, 0, 0]}
          scale={[6, 6, 1]}
        />
        {/* Cool fill panel from the opposite side. */}
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#cdd6ff"
          position={[-4, 2, -1]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[5, 5, 1]}
        />
        {/* Warm rim strip behind for a premium edge highlight. */}
        <Lightformer
          form="rect"
          intensity={2}
          color="#ffd9a0"
          position={[0, 2, -5]}
          rotation={[0, Math.PI, 0]}
          scale={[4, 2, 1]}
        />
        {/* Soft overhead ring to round out top reflections. */}
        <Lightformer
          form="ring"
          intensity={1.4}
          color="#fff4e6"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5, 5, 1]}
        />
      </Environment>

      {/* Auto-fit framing keeps any model nicely centered. */}
      <Bounds fit clip observe margin={1.2}>
        <Center disableY={false}>
          <RotatingModel model={model} rotate={rotate} lastInteractionRef={lastInteractionRef} />
        </Center>
      </Bounds>

      {/* Soft contact shadow grounds the piece. */}
      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.45}
        scale={6}
        blur={2.6}
        far={4}
        resolution={512}
        color="#000000"
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableZoom={interactive}
        enableRotate={interactive}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 1.9}
        onStart={handleInteractStart}
        onChange={handleInteractChange}
      />
    </>
  );
}

/** Minimal error boundary — swaps to a fallback render if the 3D layer throws. */
interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
}
class CanvasErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Surface for diagnostics without crashing the host app.
    if (typeof console !== 'undefined') {
      console.error('ModelViewer 3D error:', error, info.componentStack);
    }
  }
  render(): ReactNode {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/** Gold loading spinner shown while the scene suspends. */
function LoadingOverlay(): JSX.Element {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-surface" aria-hidden="true">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-accent"
        role="presentation"
      />
    </div>
  );
}

/** A static fallback image (no WebGL / error / reduced-motion-with-image). */
function FallbackImage({ url, alt }: { url: string; alt: string }): JSX.Element {
  return <img src={url} alt={alt} className="h-full w-full object-cover" loading="lazy" />;
}

export function ModelViewer({
  model,
  ariaLabel,
  interactive = false,
  autoRotate = false,
  fallbackImage = null,
  className,
}: ModelViewerProps): JSX.Element {
  const reducedMotion = useReducedMotion();
  const [loading, setLoading] = useState(true);

  // WebGL support is environment-stable; probe once on mount.
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  useEffect(() => {
    setWebglOk(detectWebGL());
  }, []);

  const frameClass = useMemo(
    () =>
      [
        'relative overflow-hidden rounded-xl border border-border bg-surface',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' '),
    [className],
  );

  // Decide whether to render the static image fallback.
  // - No WebGL: always fall back (to image if provided, else a neutral panel).
  // - Reduced motion + an image available: prefer the still image.
  const noWebGL = webglOk === false;
  const useImageFallback =
    Boolean(fallbackImage) && (noWebGL || reducedMotion);

  if (webglOk === null) {
    // Pre-probe paint: reserve space, announce as busy.
    return (
      <div className={frameClass} role="img" aria-label={ariaLabel} aria-busy="true">
        <LoadingOverlay />
      </div>
    );
  }

  if (useImageFallback && fallbackImage) {
    return (
      <div className={frameClass} role="img" aria-label={ariaLabel}>
        <FallbackImage url={fallbackImage.url} alt={fallbackImage.alt} />
      </div>
    );
  }

  if (noWebGL) {
    // No WebGL and no image — degrade gracefully to a labelled panel.
    return (
      <div
        className={frameClass}
        role="img"
        aria-label={ariaLabel}
      >
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-fg-muted">
          3D preview unavailable
        </div>
      </div>
    );
  }

  // When reduced motion is set (and no image), render a still, non-rotating model.
  const rotate = autoRotate && !reducedMotion;

  const imageFallbackNode = fallbackImage ? (
    <FallbackImage url={fallbackImage.url} alt={fallbackImage.alt} />
  ) : (
    <div className="flex h-full w-full items-center justify-center p-6 text-center text-fg-muted">
      3D preview unavailable
    </div>
  );

  return (
    <div
      className={frameClass}
      role="img"
      aria-label={ariaLabel}
      aria-busy={loading ? 'true' : 'false'}
    >
      <CanvasErrorBoundary fallback={imageFallbackNode}>
        <Canvas
          dpr={[1, 2]}
          shadows
          camera={{ position: [2.2, 1.6, 2.6], fov: 35 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={() => setLoading(false)}
        >
          <Suspense fallback={null}>
            <Scene model={model} interactive={interactive} rotate={rotate} />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
      {loading ? <LoadingOverlay /> : null}
    </div>
  );
}
