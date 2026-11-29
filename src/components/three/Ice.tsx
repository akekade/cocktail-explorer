import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import type { IceType } from '../../data/drinks';
import { floorY, radiusAt, rimR, rimY, type GlassProfile } from './glassProfiles';
import type { Part, PartHandlers } from './parts';

/** Small deterministic PRNG so each drink's ice looks the same every time. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface IcePiece {
  shape: 'cube' | 'sphere' | 'chip';
  position: [number, number, number];
  rotation: [number, number, number];
  size: number;
}

export interface IceLayout {
  pieces: IcePiece[];
  /** Highest point of the ice (for placing garnishes on top). */
  topY: number;
}

export function layoutIce(profile: GlassProfile, ice: IceType, liquidTop: number): IceLayout {
  const floor = floorY(profile);
  const top = rimY(profile);
  const rand = rng(Math.round(liquidTop * 1000) + ice.length * 31);
  const pieces: IcePiece[] = [];

  if (ice === 'big-cube') {
    const r = radiusAt(profile, floor + 0.05);
    const s = Math.min(r * 1.3, 0.56, (liquidTop - floor) * 1.1);
    const y = Math.max(floor + s / 2 + 0.01, liquidTop - s * 0.38);
    pieces.push({ shape: 'cube', position: [0, y, 0], rotation: [0.04, 0.5, -0.05], size: s });
    return { pieces, topY: y + s / 2 };
  }

  if (ice === 'sphere') {
    const r = radiusAt(profile, floor + 0.05);
    const d = Math.min(r * 1.6, 0.62);
    const y = Math.max(floor + d / 2 + 0.005, liquidTop - d * 0.35);
    pieces.push({ shape: 'sphere', position: [0, y, 0], rotation: [0, 0, 0], size: d });
    return { pieces, topY: y + d / 2 };
  }

  if (ice === 'cubes') {
    const midR = radiusAt(profile, (floor + liquidTop) / 2);
    const s = THREE.MathUtils.clamp(midR * 0.62, 0.13, 0.24);
    let y = floor + s * 0.55;
    let level = 0;
    let highest = floor;
    while (y < liquidTop + s * 0.1 && y < top - s * 0.3) {
      // in curved bowls, wait until the glass is wide enough at the cube's lower corners
      const r = Math.min(radiusAt(profile, y), radiusAt(profile, y - s * 0.5));
      if (r < s * 0.75) {
        y += 0.02;
        continue;
      }
      const ring = Math.max(0, r - s * 0.72);
      const count = ring < s * 0.45 ? 1 : r > 0.38 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + level * 1.1 + rand() * 0.4;
        const rr = count === 1 ? 0 : ring;
        pieces.push({
          shape: 'cube',
          position: [Math.cos(a) * rr, y + (rand() - 0.5) * s * 0.15, Math.sin(a) * rr],
          rotation: [rand() * 0.6, rand() * Math.PI, rand() * 0.6],
          size: s * (0.9 + rand() * 0.15),
        });
      }
      highest = y + s / 2;
      y += s * 0.98;
      level++;
    }
    return { pieces, topY: highest };
  }

  if (ice === 'crushed') {
    const rim = rimR(profile);
    const dome = top + 0.12;
    const fillTop = Math.max(liquidTop, top - 0.04);
    for (let i = 0; i < 300; i++) {
      const y = floor + 0.04 + rand() * (dome - floor - 0.04);
      const maxR = Math.max(0, radiusAt(profile, Math.min(y, top)) - 0.05);
      const r = Math.sqrt(rand()) * maxR;
      // above the liquid, mound the ice into a dome
      if (y > fillTop) {
        const allowed = 1 - (y - fillTop) / (dome - fillTop);
        if (r / Math.max(rim, 0.01) > allowed) continue;
      }
      const a = rand() * Math.PI * 2;
      pieces.push({
        shape: 'chip',
        position: [Math.cos(a) * r, y, Math.sin(a) * r],
        rotation: [rand() * 3, rand() * 3, rand() * 3],
        size: 0.07 + rand() * 0.045,
      });
    }
    return { pieces, topY: dome };
  }

  return { pieces, topY: liquidTop };
}

interface Props {
  layout: IceLayout;
  part: Part;
  handlers: PartHandlers;
  active: boolean;
}

export function Ice({ layout, part, handlers, active }: Props) {
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f2faff',
        transparent: true,
        // low enough that the drink's color shows through the cubes
        opacity: 0.3,
        roughness: 0.12,
        clearcoat: 1,
        envMapIntensity: 1.6,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  // a faint cool self-glow keeps ice reading as ice (not grey stone) in a dark scene
  material.emissive.set(active ? '#9fd6ff' : '#2a3a48');
  material.emissiveIntensity = active ? 0.5 : 1;

  const chips = layout.pieces.filter((p) => p.shape === 'chip');
  const solids = layout.pieces.filter((p) => p.shape !== 'chip');

  const chipGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const instanced = useMemo(() => {
    if (!chips.length) return null;
    const mesh = new THREE.InstancedMesh(chipGeo, material, chips.length);
    const d = new THREE.Object3D();
    chips.forEach((c, i) => {
      d.position.set(...c.position);
      d.rotation.set(...c.rotation);
      d.scale.setScalar(c.size * 0.6);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    });
    mesh.renderOrder = 4;
    mesh.userData.part = part;
    return mesh;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, chipGeo, material]);

  return (
    <group>
      {solids.map((p, i) =>
        p.shape === 'sphere' ? (
          <mesh key={i} position={p.position} material={material} renderOrder={4} userData={{ part }} {...handlers}>
            <sphereGeometry args={[p.size / 2, 32, 24]} />
          </mesh>
        ) : (
          <RoundedBox
            key={i}
            args={[p.size, p.size, p.size]}
            radius={p.size * 0.12}
            smoothness={3}
            position={p.position}
            rotation={p.rotation}
            material={material}
            renderOrder={4}
            userData={{ part }}
            {...handlers}
          />
        ),
      )}
      {instanced && <primitive object={instanced} {...handlers} />}
    </group>
  );
}
