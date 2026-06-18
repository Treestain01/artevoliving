import { useMemo } from 'react';
import * as THREE from 'three';

import type { FurnitureModelProps } from './types';
import type { Dimensions } from '@artevo/types';

/**
 * Procedurally-generated furniture, assembled from Three.js box/cylinder
 * primitives keyed by `modelType`. No external assets are loaded.
 *
 * Each piece is normalized so its largest footprint dimension maps to ~1 world
 * unit and the model rests on the ground plane (y = 0 at the bottom), centered
 * on the x/z origin. This keeps every model nicely framed regardless of its
 * real-world centimetre dimensions.
 */

/** Target size (world units) of the largest horizontal dimension. */
const TARGET_SPAN = 1;

/** A normalized, centered set of proportions in world units. */
interface NormalizedDims {
  /** Width along x. */
  w: number;
  /** Height along y. */
  h: number;
  /** Depth along z. */
  d: number;
}

/**
 * Convert real centimetre dimensions into normalized world units. We scale by
 * the largest of width/depth so the footprint fits the unit box; height is
 * allowed to exceed 1 (e.g. lamps, shelves) which reads as "tall".
 */
function normalize(dimensions: Dimensions): NormalizedDims {
  const { width_cm, height_cm, depth_cm } = dimensions;
  const safe = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 1);
  const w = safe(width_cm);
  const h = safe(height_cm);
  const d = safe(depth_cm);
  const scale = TARGET_SPAN / Math.max(w, d);
  return { w: w * scale, h: h * scale, d: d * scale };
}

interface PartMaterials {
  body: THREE.MeshStandardMaterial;
  frame: THREE.MeshStandardMaterial;
}

/** Derive subtle wood/fabric material tones from the base tint. */
function useMaterials(colorHex: string): PartMaterials {
  return useMemo(() => {
    const base = new THREE.Color(colorHex);

    // Body: the main upholstered / painted surface — soft, low metalness.
    const body = new THREE.MeshStandardMaterial({
      color: base,
      roughness: 0.72,
      metalness: 0.04,
    });

    // Frame: slightly darker, a touch smoother — reads as wood/structure.
    const frameColor = base.clone().multiplyScalar(0.7);
    const frame = new THREE.MeshStandardMaterial({
      color: frameColor,
      roughness: 0.5,
      metalness: 0.08,
    });

    return { body, frame };
  }, [colorHex]);
}

interface PartProps {
  dims: NormalizedDims;
  materials: PartMaterials;
}

/** chair: seat slab + backrest + 4 tapered legs. */
function Chair({ dims: { w, h, d }, materials: m }: PartProps): JSX.Element {
  const legH = h * 0.45;
  const seatT = h * 0.08;
  const seatY = legH + seatT / 2;
  const backH = h - legH - seatT;
  const legInset = 0.12;
  const legX = w / 2 - w * legInset;
  const legZ = d / 2 - d * legInset;
  const legR = Math.min(w, d) * 0.05;

  return (
    <group>
      {/* Seat */}
      <mesh material={m.body} position={[0, seatY, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, seatT, d]} />
      </mesh>
      {/* Backrest */}
      <mesh
        material={m.body}
        position={[0, seatY + seatT / 2 + backH / 2, -d / 2 + seatT / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w * 0.92, backH, seatT * 0.8]} />
      </mesh>
      {/* Legs */}
      {([
        [legX, legZ],
        [-legX, legZ],
        [legX, -legZ],
        [-legX, -legZ],
      ] as const).map(([x, z], i) => (
        <mesh key={i} material={m.frame} position={[x, legH / 2, z]} castShadow>
          <cylinderGeometry args={[legR * 0.7, legR, legH, 12]} />
        </mesh>
      ))}
    </group>
  );
}

/** sofa: wide base cushion + back cushion + 2 arms + low feet. */
function Sofa({ dims: { w, h, d }, materials: m }: PartProps): JSX.Element {
  const footH = h * 0.1;
  const baseH = h * 0.3;
  const baseY = footH + baseH / 2;
  const armH = h * 0.55;
  const armW = w * 0.12;
  const backH = h - footH - baseH;
  const footR = Math.min(w, d) * 0.04;
  const footX = w / 2 - armW / 2;
  const footZ = d / 2 - footR * 2;

  return (
    <group>
      {/* Base seat cushion */}
      <mesh material={m.body} position={[0, baseY, d * 0.05]} castShadow receiveShadow>
        <boxGeometry args={[w - armW * 2, baseH, d * 0.85]} />
      </mesh>
      {/* Back cushion */}
      <mesh
        material={m.body}
        position={[0, footH + backH / 2, -d / 2 + d * 0.12]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w - armW * 2, backH, d * 0.24]} />
      </mesh>
      {/* Arms */}
      {([w / 2 - armW / 2, -(w / 2 - armW / 2)] as const).map((x, i) => (
        <mesh key={i} material={m.body} position={[x, footH + armH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[armW, armH, d]} />
        </mesh>
      ))}
      {/* Feet */}
      {([
        [footX, footZ],
        [-footX, footZ],
        [footX, -footZ],
        [-footX, -footZ],
      ] as const).map(([x, z], i) => (
        <mesh key={i} material={m.frame} position={[x, footH / 2, z]} castShadow>
          <cylinderGeometry args={[footR, footR, footH, 10]} />
        </mesh>
      ))}
    </group>
  );
}

/** table: rectangular top + 4 legs. */
function Table({ dims: { w, h, d }, materials: m }: PartProps): JSX.Element {
  const topT = h * 0.07;
  const legH = h - topT;
  const topY = legH + topT / 2;
  const legR = Math.min(w, d) * 0.045;
  const inset = legR * 1.6;
  const legX = w / 2 - inset;
  const legZ = d / 2 - inset;

  return (
    <group>
      {/* Top */}
      <mesh material={m.body} position={[0, topY, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, topT, d]} />
      </mesh>
      {/* Legs */}
      {([
        [legX, legZ],
        [-legX, legZ],
        [legX, -legZ],
        [-legX, -legZ],
      ] as const).map(([x, z], i) => (
        <mesh key={i} material={m.frame} position={[x, legH / 2, z]} castShadow>
          <cylinderGeometry args={[legR, legR, legH, 12]} />
        </mesh>
      ))}
    </group>
  );
}

interface LampProps extends PartProps {
  colorHex: string;
}

/** lamp: slim base + pole + shade with a warm glow (emissive + point light). */
function Lamp({ dims: { w, h, d }, materials: m, colorHex }: LampProps): JSX.Element {
  const baseR = Math.max(w, d) * 0.42;
  const baseH = h * 0.04;
  const poleH = h * 0.74;
  const poleR = Math.min(w, d) * 0.035;
  const shadeH = h * 0.22;
  const shadeTopR = Math.max(w, d) * 0.26;
  const shadeBotR = Math.max(w, d) * 0.42;
  const shadeY = baseH + poleH + shadeH / 2;

  return (
    <group>
      {/* Base */}
      <mesh material={m.frame} position={[0, baseH / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[baseR, baseR * 1.05, baseH, 32]} />
      </mesh>
      {/* Pole */}
      <mesh material={m.frame} position={[0, baseH + poleH / 2, 0]} castShadow>
        <cylinderGeometry args={[poleR, poleR, poleH, 16]} />
      </mesh>
      {/* Shade — warm parchment that emits light. */}
      <mesh position={[0, shadeY, 0]} castShadow>
        <cylinderGeometry args={[shadeTopR, shadeBotR, shadeH, 32, 1, true]} />
        <meshStandardMaterial
          color={new THREE.Color('#F4D9A0').lerp(new THREE.Color(colorHex), 0.2)}
          emissive={'#FFB454'}
          emissiveIntensity={0.9}
          roughness={0.6}
          metalness={0}
          transparent
          opacity={0.96}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Warm glow emanating from inside the shade */}
      <pointLight
        position={[0, shadeY, 0]}
        color={'#FFC066'}
        intensity={2.2}
        distance={2.5}
        decay={2}
      />
    </group>
  );
}

/** shelf: 2 vertical sides + 4 horizontal shelves (open bookcase). */
function Shelf({ dims: { w, h, d }, materials: m }: PartProps): JSX.Element {
  const sideT = w * 0.06;
  const shelfT = h * 0.03;
  const shelfCount = 4;
  const innerW = w - sideT * 2;
  const sideX = w / 2 - sideT / 2;

  const shelves: JSX.Element[] = [];
  for (let i = 0; i < shelfCount; i++) {
    const y = (h - shelfT) * (i / (shelfCount - 1)) + shelfT / 2;
    shelves.push(
      <mesh key={i} material={m.body} position={[0, y, 0]} castShadow receiveShadow>
        <boxGeometry args={[innerW, shelfT, d]} />
      </mesh>,
    );
  }

  return (
    <group>
      {/* Vertical sides */}
      {([sideX, -sideX] as const).map((x, i) => (
        <mesh key={i} material={m.frame} position={[x, h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[sideT, h, d]} />
        </mesh>
      ))}
      {shelves}
    </group>
  );
}

/** bed: low platform + mattress block + headboard + feet. */
function Bed({ dims: { w, h, d }, materials: m }: PartProps): JSX.Element {
  const footH = h * 0.12;
  const platformH = h * 0.12;
  const platformY = footH + platformH / 2;
  const mattressH = h * 0.18;
  const mattressY = footH + platformH + mattressH / 2;
  const headboardH = h - footH;
  const footR = Math.min(w, d) * 0.04;
  const footX = w / 2 - footR * 2;
  const footZ = d / 2 - footR * 2;

  return (
    <group>
      {/* Platform / frame */}
      <mesh material={m.frame} position={[0, platformY, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, platformH, d]} />
      </mesh>
      {/* Mattress */}
      <mesh material={m.body} position={[0, mattressY, d * 0.05]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.94, mattressH, d * 0.88]} />
      </mesh>
      {/* Headboard */}
      <mesh
        material={m.body}
        position={[0, footH + headboardH / 2, -d / 2 + w * 0.03]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w, headboardH, w * 0.06]} />
      </mesh>
      {/* Feet */}
      {([
        [footX, footZ],
        [-footX, footZ],
        [footX, -footZ],
        [-footX, -footZ],
      ] as const).map(([x, z], i) => (
        <mesh key={i} material={m.frame} position={[x, footH / 2, z]} castShadow>
          <cylinderGeometry args={[footR, footR, footH, 10]} />
        </mesh>
      ))}
    </group>
  );
}

export function FurnitureModel({ modelType, colorHex, dimensions }: FurnitureModelProps): JSX.Element {
  const dims = useMemo(() => normalize(dimensions), [dimensions]);
  const materials = useMaterials(colorHex);

  let piece: JSX.Element;
  switch (modelType) {
    case 'chair':
      piece = <Chair dims={dims} materials={materials} />;
      break;
    case 'sofa':
      piece = <Sofa dims={dims} materials={materials} />;
      break;
    case 'table':
      piece = <Table dims={dims} materials={materials} />;
      break;
    case 'lamp':
      piece = <Lamp dims={dims} materials={materials} colorHex={colorHex} />;
      break;
    case 'shelf':
      piece = <Shelf dims={dims} materials={materials} />;
      break;
    case 'bed':
      piece = <Bed dims={dims} materials={materials} />;
      break;
    default: {
      // Exhaustiveness guard — if ModelType grows, this errors at compile time.
      const _exhaustive: never = modelType;
      void _exhaustive;
      piece = <group />;
    }
  }

  return <group dispose={null}>{piece}</group>;
}
