import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Bounds,
  Center,
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';

import { FurnitureModel } from './FurnitureModel';
import type { FurnitureModelProps } from './types';

/** Optional props for the landing-page hero. */
export interface HeroSceneProps {
  /** Extra classes for the wrapper; defaults to filling its container. */
  className?: string;
}

/** SSR-safe `prefers-reduced-motion` check, reactive to changes. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (): void => setReduced(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return reduced;
}

/** The showcase piece: a warm-gold lounge chair sized to feel inviting. */
const SHOWCASE: FurnitureModelProps = {
  modelType: 'chair',
  colorHex: '#D4A24E',
  dimensions: { width_cm: 70, height_cm: 78, depth_cm: 72 },
};

interface ShowpieceProps {
  animate: boolean;
}

/** Gently floating, slowly auto-rotating showcase model. */
function Showpiece({ animate }: ShowpieceProps): JSX.Element {
  const centered = (
    <Center disableY={false}>
      <FurnitureModel {...SHOWCASE} />
    </Center>
  );

  // Bounds wraps the (static) framing target so auto-fit measures the model at
  // rest; Float applies its gentle transform inside, leaving framing stable.
  return (
    <Bounds fit clip observe margin={1.1}>
      {animate ? (
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6} floatingRange={[-0.04, 0.06]}>
          {centered}
        </Float>
      ) : (
        centered
      )}
    </Bounds>
  );
}

export function HeroScene({ className }: HeroSceneProps = {}): JSX.Element {
  const reducedMotion = useReducedMotion();
  const animate = !reducedMotion;

  const wrapperClass = ['h-full w-full', className ?? ''].filter(Boolean).join(' ');

  return (
    <div className={wrapperClass} role="img" aria-label="Featured Artevo Living lounge chair, slowly rotating in a showroom setting">
      <Canvas
        dpr={[1, 2]}
        shadows
        camera={{ position: [2.6, 1.8, 3.2], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          {/* Dramatic showroom key + warm fill + cool rim. */}
          <hemisphereLight args={['#3d3833', '#080706', 0.3]} />
          <spotLight
            position={[4, 6, 3]}
            angle={0.5}
            penumbra={0.8}
            intensity={2.2}
            color={'#fff1dc'}
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          <directionalLight position={[-5, 3, -3]} intensity={0.5} color={'#aab4ff'} />
          <pointLight position={[0, 1.5, -4]} intensity={1.2} color={'#ffce8a'} />

          {/*
            Procedural studio environment — NO preset/files, so it bakes locally
            with zero network dependency. frames={1} bakes the cubemap once. The
            Lightformers give the gold chair soft, premium studio reflections.
          */}
          <Environment resolution={256} frames={1}>
            <color attach="background" args={['#080706']} />
            {/* Bright warm key panel, camera-right and high. */}
            <Lightformer
              form="rect"
              intensity={3.5}
              color="#fff1dc"
              position={[4, 5, 3]}
              rotation={[-Math.PI / 3, 0, 0]}
              scale={[7, 7, 1]}
            />
            {/* Cool fill from the far side. */}
            <Lightformer
              form="rect"
              intensity={1.3}
              color="#aab4ff"
              position={[-5, 3, -2]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[6, 6, 1]}
            />
            {/* Warm rim glow behind the piece. */}
            <Lightformer
              form="rect"
              intensity={2.5}
              color="#ffce8a"
              position={[0, 2, -5]}
              rotation={[0, Math.PI, 0]}
              scale={[5, 2.5, 1]}
            />
            {/* Overhead ring for soft top reflections. */}
            <Lightformer
              form="ring"
              intensity={1.6}
              color="#fff4e6"
              position={[0, 7, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[6, 6, 1]}
            />
          </Environment>

          {/* Auto-rotate handled by OrbitControls so drag interaction is unified. */}
          <Showpiece animate={animate} />

          <ContactShadows
            position={[0, -0.001, 0]}
            opacity={0.5}
            scale={8}
            blur={2.8}
            far={5}
            resolution={1024}
            color="#000000"
          />

          <OrbitControls
            makeDefault
            enablePan={false}
            enableZoom={false}
            autoRotate={animate}
            autoRotateSpeed={0.9}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 1.9}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
