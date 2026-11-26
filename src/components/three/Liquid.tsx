import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LiquidLayer } from '../../data/drinks';
import { floorY, liquidOutline, radiusAt, type GlassProfile } from './glassProfiles';
import type { Part, PartHandlers } from './parts';

interface Props {
  profile: GlassProfile;
  layers: LiquidLayer[];
  /** Absolute y of the liquid surface (animated by the parent). */
  topY: number;
  parts: Part[];
  handlers: PartHandlers;
  activeKey: string | null;
  bubbles?: boolean;
}

export function Liquid({ profile, layers, topY, parts, handlers, activeKey, bubbles }: Props) {
  const bottom = floorY(profile) + 0.002;
  const total = layers.reduce((s, l) => s + l.portion, 0);

  const bands = useMemo(() => {
    const out: { y0: number; y1: number; layer: LiquidLayer; part: Part }[] = [];
    let y = bottom;
    layers.forEach((layer, i) => {
      const h = ((topY - bottom) * layer.portion) / total;
      if (h > 0.002) out.push({ y0: y, y1: y + h, layer, part: parts[i] });
      y += h;
    });
    return out;
  }, [layers, topY, bottom, total, parts]);

  return (
    <group>
      {bands.map((b, i) => (
        <LiquidBand key={i} profile={profile} {...b} handlers={handlers} active={activeKey === b.part.key} />
      ))}
      {bubbles && topY - bottom > 0.05 && <Bubbles profile={profile} bottom={bottom} top={topY} />}
    </group>
  );
}

function LiquidBand({
  profile,
  y0,
  y1,
  layer,
  part,
  handlers,
  active,
}: {
  profile: GlassProfile;
  y0: number;
  y1: number;
  layer: LiquidLayer;
  part: Part;
  handlers: PartHandlers;
  active: boolean;
}) {
  const geometry = useMemo(() => new THREE.LatheGeometry(liquidOutline(profile, y0, y1), 64), [profile, y0, y1]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const opacity = layer.opacity ?? 0.85;
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: layer.color,
        transparent: opacity < 1,
        opacity,
        roughness: opacity >= 1 ? 0.6 : 0.08,
        clearcoat: opacity >= 1 ? 0 : 0.6,
        envMapIntensity: 0.9,
      }),
    [layer.color, opacity],
  );
  useEffect(() => () => material.dispose(), [material]);
  material.emissive.set(active ? layer.color : '#000000');
  material.emissiveIntensity = active ? 0.55 : 0;

  return <mesh geometry={geometry} material={material} renderOrder={5} userData={{ part }} {...handlers} />;
}

const BUBBLE_COUNT = 60;

function Bubbles({ profile, bottom, top }: { profile: GlassProfile; bottom: number; top: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: BUBBLE_COUNT }, () => ({
        angle: Math.random() * Math.PI * 2,
        frac: Math.sqrt(Math.random()) * 0.85,
        phase: Math.random(),
        speed: 0.12 + Math.random() * 0.18,
        size: 0.6 + Math.random() * 0.8,
      })),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const h = top - bottom;
    const t = clock.elapsedTime;
    seeds.forEach((s, i) => {
      const p = (s.phase + (t * s.speed) / Math.max(h, 0.1)) % 1;
      const y = bottom + 0.02 + p * (h - 0.04);
      const r = Math.max(0, radiusAt(profile, y) - 0.03) * s.frac;
      const wobble = Math.sin(t * 3 + i) * 0.006;
      dummy.position.set(Math.cos(s.angle) * r + wobble, y, Math.sin(s.angle) * r);
      dummy.scale.setScalar(s.size * (0.6 + p * 0.6));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, BUBBLE_COUNT]} renderOrder={6}>
      <sphereGeometry args={[0.011, 8, 6]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.65} roughness={0.1} />
    </instancedMesh>
  );
}
