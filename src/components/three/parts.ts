import type { ThreeEvent } from '@react-three/fiber';
import type * as THREE from 'three';

/** Something in the scene you can hover or click. */
export interface Part {
  key: string;
  kind: 'glass' | 'liquid' | 'ice' | 'garnish';
  label: string;
  /** Ingredient ids this part represents (used to highlight recipe rows). */
  ids: string[];
}

export interface PartHandlers {
  onPointerMove: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut: (e: ThreeEvent<PointerEvent>) => void;
  onClick: (e: ThreeEvent<MouseEvent>) => void;
}

/**
 * Glass surrounds everything, so it is always the first hit. Pick the nearest
 * non-glass part under the pointer, or fall back to the glass itself.
 */
export function pickPart(intersections: { object: THREE.Object3D }[]): Part | null {
  let glass: Part | null = null;
  for (const hit of intersections) {
    const part = findPart(hit.object);
    if (!part) continue;
    if (part.kind !== 'glass') return part;
    glass ??= part;
  }
  return glass;
}

function findPart(o: THREE.Object3D | null): Part | undefined {
  while (o) {
    if (o.userData.part) return o.userData.part as Part;
    o = o.parent;
  }
  return undefined;
}
