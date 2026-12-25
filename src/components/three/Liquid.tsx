import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LiquidLayer } from '../../data/drinks';
import { floorY, liquidOutline, radiusAt, type GlassProfile } from './glassProfiles';
import type { Part, PartHandlers } from './parts';
import { isFoam } from '../../lib/liquidLook';

interface Props {
  profile: GlassProfile;
  layers: LiquidLayer[];
  /** 0 (clear) to 1 (opaque) per layer, from layerTurbidity(). */
  turbidity: number[];
  /** Absolute y of the liquid surface (animated by the parent). */
  topY: number;
  parts: Part[];
  handlers: PartHandlers;
  activeKey: string | null;
  bubbles?: boolean;
}

export function Liquid({ profile, layers, turbidity, topY, parts, handlers, activeKey, bubbles }: Props) {
  const bottom = floorY(profile) + 0.002;
  const total = layers.reduce((s, l) => s + l.portion, 0);

  const bands = useMemo(() => {
    const out: { y0: number; y1: number; layer: LiquidLayer; part: Part; turbidity: number }[] = [];
    let y = bottom;
    layers.forEach((layer, i) => {
      const h = ((topY - bottom) * layer.portion) / total;
      if (h > 0.002) out.push({ y0: y, y1: y + h, layer, part: parts[i], turbidity: turbidity[i] ?? 0.3 });
      y += h;
    });
    return out;
  }, [layers, topY, bottom, total, parts, turbidity]);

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
  turbidity,
  handlers,
  active,
}: {
  profile: GlassProfile;
  y0: number;
  y1: number;
  layer: LiquidLayer;
  part: Part;
  turbidity: number;
  handlers: PartHandlers;
  active: boolean;
}) {
  const geometry = useMemo(() => new THREE.LatheGeometry(liquidOutline(profile, y0, y1), 64), [profile, y0, y1]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  // Light travels about one glass-width through the drink, so that's the path the color is tuned for.
  const width = 2 * radiusAt(profile, (y0 + y1) / 2);
  const material = useMemo(() => {
    const t = turbidity;
    const tint = new THREE.Color(layer.color);
    const strength = tintStrength(tint);
    if (isFoam(layer)) {
      // tiny bubbles: soft, matte and velvety, no wet gloss
      return new THREE.MeshPhysicalMaterial({
        color: tint,
        roughness: 0.95,
        sheen: 1,
        sheenColor: new THREE.Color('#ffffff'),
        sheenRoughness: 0.6,
        specularIntensity: 0.2,
        envMapIntensity: 0.5,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      // A clear drink gets most of its color from light passing through it (attenuation). In a dark scene
      // that alone reads as grey, because real glasses also catch light inside and glow with their color, so
      // a share of the color sits on the surface and in a faint glow. Cloudy drinks scatter light back, so
      // more of their look comes from the surface.
      color: tint,
      transmission: (1 - t) * (1 - 0.25 * strength),
      thickness: width,
      attenuationColor: tint,
      attenuationDistance: Math.max(width * 0.5, 0.05),
      ior: 1.34,
      emissive: glowColor(tint),
      emissiveIntensity: glowFor(t, strength),
      // what you see through the drink blurs as it gets cloudier, like looking through juice or milk
      roughness: 0.04 + 0.4 * t,
      // the liquid surface itself stays wet and glossy even when the body is cloudy
      clearcoat: t > 0.3 ? 0.5 : 0,
      clearcoatRoughness: 0.1,
      specularIntensity: 0.5,
      envMapIntensity: 0.4,
      // You can see ice and bubbles through a clear or hazy drink, so it mustn't hide them in the depth buffer.
      // An opaque one (orange juice, cream, tomato) does hide what's submerged in it.
      depthWrite: t > 0.6,
    });
  }, [layer, turbidity, width]);
  const glow = useMemo(() => glowFor(turbidity, tintStrength(new THREE.Color(layer.color))), [turbidity, layer.color]);
  useEffect(() => () => material.dispose(), [material]);
  material.emissive.copy(glowColor(new THREE.Color(layer.color)));
  material.emissiveIntensity = active ? 0.55 : glow;

  return <mesh geometry={geometry} material={material} renderOrder={5} userData={{ part }} {...handlers} />;
}

/** How much a clear liquid glows with its own color from light caught inside the glass. */
const GLOW = 0.3;

/**
 * How strongly a liquid absorbs some of the light: 0 for water-white (vodka soda), near 1 for deep colors
 * (whiskey, Campari). Only tinted drinks glow with color; a colorless one just looks clear.
 */
function tintStrength(c: THREE.Color): number {
  return 1 - Math.min(c.r, c.g, c.b);
}

/** Glow brightness (brightest channel, linear) below which a liquid can't be told from the dark backdrop. */
const MIN_GLOW_LEVEL = 0.17;

/**
 * Cola and coffee liqueur are so dark that glowing in their own color still reads as an empty glass.
 * Held to the light they show red-brown, so lift very dark colors to a visible level, keeping the hue.
 */
function glowColor(c: THREE.Color): THREE.Color {
  const level = Math.max(c.r, c.g, c.b);
  return level > 0 && level < MIN_GLOW_LEVEL ? c.clone().multiplyScalar(MIN_GLOW_LEVEL / level) : c.clone();
}

function glowFor(turbidity: number, strength: number): number {
  return GLOW * (1 - turbidity) * strength;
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
