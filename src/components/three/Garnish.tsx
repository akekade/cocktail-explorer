import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import type { Garnish as GarnishData, GarnishType } from '../../data/drinks';
import { radiusAt, rimR, rimY, type GlassProfile } from './glassProfiles';
import type { Part, PartHandlers } from './parts';

const RIM_TYPES: GarnishType[] = ['orange-wheel', 'lime-wheel', 'lemon-wheel', 'lime-wedge', 'lemon-wedge', 'pineapple-wedge', 'orange-peel', 'lemon-twist'];

interface Ctx {
  profile: GlassProfile;
  r: number;
  top: number;
  liquidTop: number;
  surface: number;
  active: boolean;
}

interface Props {
  garnish: GarnishData[];
  profile: GlassProfile;
  liquidTop: number;
  surface: number;
  parts: Part[];
  handlers: PartHandlers;
  activeKey: string | null;
}

export function Garnishes({ garnish, profile, liquidTop, surface, parts, handlers, activeKey }: Props) {
  const r = rimR(profile);
  const top = rimY(profile);
  let rimSlot = 0;
  return (
    <group>
      {garnish.map((g, i) => {
        const part = parts[i];
        const ctx: Ctx = { profile, r, top, liquidTop, surface, active: activeKey === part.key };
        // spread rim garnishes around the glass so they don't overlap
        const angle = RIM_TYPES.includes(g.type) ? [0.35, 2.6, 4.4][rimSlot++ % 3] : 0;
        return (
          <group key={i} rotation={[0, angle, 0]}>
            <Tagged part={part} handlers={handlers}>
              <GarnishModel type={g.type} ctx={ctx} />
            </Tagged>
          </group>
        );
      })}
    </group>
  );
}

/** Marks a subtree as one clickable part (pickPart walks up to find it). */
function Tagged({ part, handlers, children }: { part: Part; handlers: PartHandlers; children: ReactNode }) {
  return (
    <group userData={{ part }} {...handlers}>
      {children}
    </group>
  );
}

function Mat({ color, active, roughness = 0.5, side, transparent, opacity }: { color: string; active: boolean; roughness?: number; side?: THREE.Side; transparent?: boolean; opacity?: number }) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      emissive={active ? '#ffcf7a' : '#000000'}
      emissiveIntensity={active ? 0.35 : 0}
      side={side}
      transparent={transparent}
      opacity={opacity}
    />
  );
}

function GarnishModel({ type, ctx }: { type: GarnishType; ctx: Ctx }) {
  switch (type) {
    case 'orange-peel':
      return <Peel ctx={ctx} color="#e8781c" />;
    case 'lemon-twist':
      return <Peel ctx={ctx} color="#f2d53c" />;
    case 'orange-wheel':
      return <Wheel ctx={ctx} radius={0.22} rind="#e66d12" flesh="#f6a03a" />;
    case 'lime-wheel':
      return <Wheel ctx={ctx} radius={0.16} rind="#3f8f1f" flesh="#b8e06a" />;
    case 'lemon-wheel':
      return <Wheel ctx={ctx} radius={0.17} rind="#f0cf1e" flesh="#fbec8a" />;
    case 'lime-wedge':
      return <Wedge ctx={ctx} radius={0.11} length={0.22} rind="#3f8f1f" flesh="#c3e47a" />;
    case 'lemon-wedge':
      return <Wedge ctx={ctx} radius={0.12} length={0.25} rind="#f0cf1e" flesh="#fbef9a" />;
    case 'pineapple-wedge':
      return <PineappleWedge ctx={ctx} />;
    case 'cherry':
      return <Cherry ctx={ctx} />;
    case 'olive':
      return <OlivePick ctx={ctx} />;
    case 'mint-sprig':
      return <MintSprig ctx={ctx} />;
    case 'salt-rim':
      return <RimCrystals ctx={ctx} color="#f7f7f7" />;
    case 'sugar-rim':
      return <RimCrystals ctx={ctx} color="#fff6dc" />;
    case 'umbrella':
      return <Umbrella ctx={ctx} />;
    case 'coffee-beans':
      return <CoffeeBeans ctx={ctx} />;
    case 'celery':
      return <Celery ctx={ctx} />;
    case 'bitters-drops':
      return <BittersDrops ctx={ctx} />;
    case 'green-chilli':
      return <GreenChilli ctx={ctx} />;
    case 'cinnamon-stick':
      return <CinnamonStick ctx={ctx} />;
  }
}

// ───────────── individual garnishes ─────────────

class HelixCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private radius: number, private height: number, private turns: number) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2 * this.turns;
    const taper = 1 - t * 0.35;
    return target.set(Math.cos(a) * this.radius * taper, t * this.height, Math.sin(a) * this.radius * taper);
  }
}

function Peel({ ctx, color }: { ctx: Ctx; color: string }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new HelixCurve(0.05, 0.3, 1.4), 80, 0.024, 8), []);
  return (
    <mesh geometry={geo} position={[ctx.r * 0.62, Math.max(ctx.liquidTop - 0.06, ctx.top - 0.3), 0]} rotation={[0.2, 0, -0.95]} scale={[1, 1, 0.5]}>
      <Mat color={color} active={ctx.active} roughness={0.55} />
    </mesh>
  );
}

function Wheel({ ctx, radius, rind, flesh }: { ctx: Ctx; radius: number; rind: string; flesh: string }) {
  const segs = 8;
  return (
    <group position={[ctx.r - radius * 0.1, ctx.top + radius * 0.12, 0]} rotation={[0, 0.25, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius, radius, 0.03, 40]} />
        <Mat color={rind} active={ctx.active} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.93, radius * 0.93, 0.033, 40]} />
        <Mat color="#fbf6e4" active={ctx.active} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.86, radius * 0.86, 0.036, 40]} />
        <Mat color={flesh} active={ctx.active} roughness={0.35} />
      </mesh>
      {Array.from({ length: segs }, (_, i) => (
        <mesh key={i} rotation={[0, 0, (i / segs) * Math.PI]}>
          <boxGeometry args={[radius * 1.7, 0.008, 0.038]} />
          <Mat color="#fdf7e3" active={ctx.active} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[radius * 0.08, 12, 8]} />
        <Mat color="#fdf7e3" active={ctx.active} />
      </mesh>
    </group>
  );
}

function Wedge({ ctx, radius, length, rind, flesh }: { ctx: Ctx; radius: number; length: number; rind: string; flesh: string }) {
  const phi = 1.25;
  return (
    <group position={[ctx.r - 0.02, ctx.top + 0.01, 0]} rotation={[Math.PI / 2, 0, -0.3]}>
      <group rotation={[0, Math.PI - phi / 2, 0]} scale={[1, length / radius / 2, 1]}>
        <mesh>
          <sphereGeometry args={[radius, 24, 16, 0, phi]} />
          <Mat color={rind} active={ctx.active} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <circleGeometry args={[radius * 0.99, 24, Math.PI / 2, Math.PI]} />
          <Mat color={flesh} active={ctx.active} side={THREE.DoubleSide} roughness={0.35} />
        </mesh>
        <mesh rotation={[0, phi, 0]}>
          <circleGeometry args={[radius * 0.99, 24, Math.PI / 2, Math.PI]} />
          <Mat color={flesh} active={ctx.active} side={THREE.DoubleSide} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function PineappleWedge({ ctx }: { ctx: Ctx }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.2, 0);
    s.lineTo(0.2, 0);
    s.lineTo(0.17, 0.22);
    s.lineTo(-0.17, 0.22);
    s.closePath();
    return s;
  }, []);
  return (
    <group position={[ctx.r + 0.02, ctx.top - 0.06, 0]} rotation={[0, Math.PI / 2, 0.15]}>
      <mesh position={[0, 0, -0.04]}>
        <extrudeGeometry args={[shape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }]} />
        <Mat color="#f6d24a" active={ctx.active} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.235, 0]}>
        <boxGeometry args={[0.36, 0.03, 0.1]} />
        <Mat color="#9a6a2a" active={ctx.active} roughness={0.9} />
      </mesh>
      {[-0.08, 0, 0.08].map((x, i) => (
        <mesh key={i} position={[x, 0.33, 0]} rotation={[0, 0, -x * 3]}>
          <coneGeometry args={[0.03, 0.2, 6]} />
          <Mat color="#3d8a33" active={ctx.active} />
        </mesh>
      ))}
    </group>
  );
}

function Cherry({ ctx }: { ctx: Ctx }) {
  const stem = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, 0), new THREE.Vector3(0.02, 0.12, 0), new THREE.Vector3(0.07, 0.19, 0)]),
        16,
        0.006,
        6,
      ),
    [],
  );
  const y = ctx.surface + 0.03;
  const x = Math.min(0.14, radiusAt(ctx.profile, y) * 0.45);
  return (
    <group position={[-x, y, x * 0.5]}>
      <mesh>
        <sphereGeometry args={[0.065, 24, 16]} />
        <meshPhysicalMaterial color="#7a0618" roughness={0.15} clearcoat={1} emissive={ctx.active ? '#ff6a6a' : '#000000'} emissiveIntensity={ctx.active ? 0.35 : 0} />
      </mesh>
      <mesh geometry={stem}>
        <Mat color="#5d3a1a" active={ctx.active} />
      </mesh>
    </group>
  );
}

function OlivePick({ ctx }: { ctx: Ctx }) {
  const { mid, quat, len, olives } = useMemo(() => {
    const a = new THREE.Vector3(ctx.r * 0.9, ctx.top + 0.25, 0.05);
    const b = new THREE.Vector3(-ctx.r * 0.15, Math.max(ctx.liquidTop - 0.32, ctx.top - 0.45), -0.02);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const olives = [0.62, 0.8].map((t) => a.clone().lerp(b, t));
    return { mid, quat, len, olives };
  }, [ctx.r, ctx.top, ctx.liquidTop]);
  return (
    <group>
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[0.007, 0.007, len, 8]} />
        <Mat color="#d7b98a" active={ctx.active} />
      </mesh>
      {olives.map((p, i) => (
        <group key={i} position={p} quaternion={quat}>
          <mesh scale={[1, 1.3, 1]}>
            <sphereGeometry args={[0.055, 20, 14]} />
            <meshPhysicalMaterial color="#6b7f22" roughness={0.3} clearcoat={0.6} emissive={ctx.active ? '#ffcf7a' : '#000000'} emissiveIntensity={ctx.active ? 0.3 : 0} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <sphereGeometry args={[0.018, 10, 8]} />
            <Mat color="#c3261c" active={ctx.active} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function MintSprig({ ctx }: { ctx: Ctx }) {
  const leaves = useMemo(() => {
    const out: { pos: [number, number, number]; rot: [number, number, number]; s: number }[] = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      const h = 0.04 + (i / n) * 0.2;
      const spread = 0.07 * (1 - i / n) + 0.02;
      out.push({
        pos: [Math.cos(a) * spread, h, Math.sin(a) * spread],
        rot: [Math.sin(a) * 0.9, -a, Math.cos(a) * 0.9],
        s: 1 - (i / n) * 0.45,
      });
    }
    return out;
  }, []);
  return (
    <group position={[-0.06, ctx.surface - 0.02, 0.08]}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.008, 0.01, 0.2, 6]} />
        <Mat color="#4c7a2e" active={ctx.active} />
      </mesh>
      {leaves.map((l, i) => (
        <mesh key={i} position={l.pos} rotation={l.rot} scale={[0.06 * l.s, 0.012 * l.s, 0.1 * l.s]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color={i % 2 ? '#3e9a3a' : '#5bb84a'} roughness={0.6} emissive={ctx.active ? '#ffcf7a' : '#000000'} emissiveIntensity={ctx.active ? 0.3 : 0} />
        </mesh>
      ))}
    </group>
  );
}

function RimCrystals({ ctx, color }: { ctx: Ctx; color: string }) {
  const mesh = useMemo(() => {
    const count = 900;
    const geo = new THREE.BoxGeometry(0.013, 0.013, 0.013);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35 });
    const m = new THREE.InstancedMesh(geo, mat, count);
    const d = new THREE.Object3D();
    const t = ctx.profile.thickness;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const y = ctx.top - Math.random() * 0.08 + 0.01;
      const rr = radiusAt(ctx.profile, Math.min(y, ctx.top)) + t + 0.006 + Math.random() * 0.006;
      d.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
      d.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      d.scale.setScalar(0.6 + Math.random() * 0.8);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    return m;
  }, [ctx.profile, ctx.top, color]);
  const mat = mesh.material as THREE.MeshStandardMaterial;
  mat.emissive.set(ctx.active ? '#ffcf7a' : '#000000');
  mat.emissiveIntensity = ctx.active ? 0.4 : 0;
  return <primitive object={mesh} />;
}

function Umbrella({ ctx }: { ctx: Ctx }) {
  return (
    <group position={[ctx.r * 0.35, ctx.surface - 0.15, -0.1]} rotation={[0.25, 0, -0.3]}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.7, 6]} />
        <Mat color="#d8c39a" active={ctx.active} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <coneGeometry args={[0.26, 0.11, 10, 1, true]} />
        <Mat color="#ee4f8a" active={ctx.active} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.672, 0]}>
        <coneGeometry args={[0.15, 0.064, 10, 1, true]} />
        <Mat color="#ffd24a" active={ctx.active} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
    </group>
  );
}

function CoffeeBeans({ ctx }: { ctx: Ctx }) {
  return (
    <group position={[0, ctx.liquidTop + 0.008, 0]}>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        return (
          <group key={i} position={[Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07]} rotation={[0, a, 0]}>
            <mesh scale={[0.032, 0.018, 0.045]}>
              <sphereGeometry args={[1, 16, 10]} />
              <Mat color="#3b2010" active={ctx.active} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.017, 0]}>
              <boxGeometry args={[0.005, 0.004, 0.07]} />
              <Mat color="#1a0c05" active={ctx.active} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Celery({ ctx }: { ctx: Ctx }) {
  const len = ctx.top + 0.55 - 0.3;
  return (
    <group position={[0.12, 0.3, -0.05]} rotation={[0.1, 0, -0.18]}>
      <mesh position={[0, len / 2, 0]} scale={[1, 1, 0.7]}>
        <cylinderGeometry args={[0.045, 0.05, len, 12]} />
        <Mat color="#a7cf6b" active={ctx.active} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.3) * 0.06, len + 0.04 + (i % 2) * 0.05, Math.sin(i * 1.3) * 0.06]} scale={[0.07, 0.02, 0.09]} rotation={[0.4, i * 1.3, 0.3]}>
          <sphereGeometry args={[1, 10, 8]} />
          <Mat color="#4f9a34" active={ctx.active} />
        </mesh>
      ))}
    </group>
  );
}

function BittersDrops({ ctx }: { ctx: Ctx }) {
  return (
    <group position={[0, ctx.liquidTop + 0.004, 0]}>
      {[-0.09, 0, 0.09].map((x, i) => (
        <mesh key={i} position={[x, 0, (i - 1) * 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.024, 16]} />
          <Mat color="#7a1c12" active={ctx.active} />
        </mesh>
      ))}
    </group>
  );
}

/** A slender chilli leaning on the rim: a curved, tapering pod with its stem up. */
function GreenChilli({ ctx }: { ctx: Ctx }) {
  const { pod, stem } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.03, -0.2, 0), new THREE.Vector3(0.015, -0.4, 0), new THREE.Vector3(-0.05, -0.56, 0)]);
    const rings = 40;
    const sides = 14;
    const pod = new THREE.TubeGeometry(curve, rings, 1, sides);
    // TubeGeometry has one radius, so pull each ring in towards the curve to taper it
    const pos = pod.attributes.position;
    const p = new THREE.Vector3();
    for (let i = 0; i <= rings; i++) {
      const t = i / rings;
      const radius = 0.046 * Math.min(1, 0.55 + t * 5) * Math.pow(1 - t, 0.55) + 0.001;
      const c = curve.getPointAt(t);
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j;
        p.fromBufferAttribute(pos, k).sub(c).multiplyScalar(radius).add(c);
        pos.setXYZ(k, p.x, p.y, p.z);
      }
    }
    pod.computeVertexNormals();
    const stem = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.01, 0), new THREE.Vector3(0, 0.07, 0), new THREE.Vector3(0.035, 0.14, 0)]), 16, 0.01, 8);
    return { pod, stem };
  }, []);
  return (
    <group position={[ctx.r * 0.74, ctx.top + 0.16, 0.04]} rotation={[0, 0, -0.3]}>
      <mesh geometry={pod}>
        <meshPhysicalMaterial color="#3f8f24" roughness={0.25} clearcoat={0.8} emissive={ctx.active ? '#ffcf7a' : '#000000'} emissiveIntensity={ctx.active ? 0.3 : 0} />
      </mesh>
      <mesh position={[0, 0.002, 0]}>
        <sphereGeometry args={[0.032, 16, 10]} />
        <Mat color="#5f8f35" active={ctx.active} />
      </mesh>
      <mesh geometry={stem}>
        <Mat color="#6f9440" active={ctx.active} />
      </mesh>
    </group>
  );
}

/** A cinnamon quill standing in the drink: bark rolled in from both edges. */
function CinnamonStick({ ctx }: { ctx: Ctx }) {
  const len = 0.85;
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const coil = (side: 1 | -1) => Array.from({ length: 29 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2.6;
      const r = 0.034 - (i / 28) * 0.02;
      return new THREE.Vector2(side * (0.034 - Math.sin(a) * r), Math.cos(a) * r);
    });
    const thick = 0.008;
    const spine = [...coil(-1).reverse(), ...coil(1)];
    const offset = spine.map((p, i) => {
      const d = spine[Math.min(i + 1, spine.length - 1)].clone().sub(spine[Math.max(i - 1, 0)]).normalize();
      return new THREE.Vector2(p.x + d.y * thick, p.y - d.x * thick);
    });
    s.setFromPoints([...spine, ...offset.reverse()]);
    return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  }, []);
  return (
    <group position={[ctx.r * 0.7, ctx.top + 0.3, 0.02]} rotation={[0, 0, -0.32]}>
      <mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]}>
        <Mat color="#8a4b22" active={ctx.active} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
