import * as THREE from 'three';
import type { GlassType } from '../../data/drinks';

/** [radius, y] */
export type Pt = [number, number];

export type GlassMaterialKind = 'glass' | 'copper' | 'silver';

export interface GlassProfile {
  /** Inside of the glass, from the floor (radius 0) up to the rim. y must not decrease. */
  cavity: Pt[];
  /** Outline of the foot/stem/base from (0,0) up to where the outer bowl wall begins. */
  base: Pt[];
  thickness: number;
  material: GlassMaterialKind;
  handle?: boolean;
}

function stemmed(footR: number, bowlFloor: number, stemR = 0.035, t = 0.025): Pt[] {
  return [
    [0, 0],
    [footR, 0],
    [footR, 0.014],
    [footR * 0.55, 0.035],
    [stemR * 1.6, 0.08],
    [stemR, 0.13],
    [stemR, bowlFloor - 0.12],
    [stemR * 1.5, bowlFloor - 0.05],
    [stemR * 2.6, bowlFloor - t],
  ];
}

function tumblerBase(innerR: number, t: number): Pt[] {
  return [
    [0, 0],
    [innerR + t - 0.015, 0],
    [innerR + t, 0.015],
  ];
}

/** Rounded bowl: quarter-ellipse from the center of the floor out to (r, floor + depth). */
function bowl(floor: number, r: number, depth: number, n = 10): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2);
    pts.push([r * Math.sin(a), floor + depth * (1 - Math.cos(a))]);
  }
  return pts;
}

/** Smooth a coarse list of points through a Catmull-Rom curve. */
function smooth(pts: Pt[], n = 24): Pt[] {
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)));
  return curve.getPoints(n).map((p) => [Math.max(0, p.x), p.y] as Pt);
}

export const GLASS_PROFILES: Record<GlassType, GlassProfile> = {
  rocks: {
    cavity: [[0, 0.16], [0.4, 0.16], [0.415, 0.19], [0.45, 0.92]],
    base: tumblerBase(0.4, 0.04),
    thickness: 0.04,
    material: 'glass',
  },
  highball: {
    cavity: [[0, 0.13], [0.31, 0.13], [0.325, 0.16], [0.35, 1.6]],
    base: tumblerBase(0.31, 0.03),
    thickness: 0.03,
    material: 'glass',
  },
  collins: {
    cavity: [[0, 0.13], [0.28, 0.13], [0.295, 0.16], [0.3, 1.85]],
    base: tumblerBase(0.28, 0.028),
    thickness: 0.028,
    material: 'glass',
  },
  pint: {
    cavity: [[0, 0.1], [0.28, 0.1], [0.295, 0.13], [0.385, 1.45], [0.42, 1.56], [0.405, 1.78]],
    base: tumblerBase(0.28, 0.03),
    thickness: 0.03,
    material: 'glass',
  },
  shot: {
    cavity: [[0, 0.2], [0.16, 0.2], [0.175, 0.23], [0.22, 0.72]],
    base: tumblerBase(0.16, 0.04).map(([r, y]) => [r + 0.02, y] as Pt),
    thickness: 0.04,
    material: 'glass',
  },
  'copper-mug': {
    cavity: [[0, 0.07], ...smooth([[0.38, 0.07], [0.42, 0.45], [0.4, 0.98]], 12)],
    base: tumblerBase(0.38, 0.03),
    thickness: 0.03,
    material: 'copper',
    handle: true,
  },
  'julep-cup': {
    cavity: [[0, 0.08], [0.29, 0.08], [0.305, 0.11], [0.37, 1.1]],
    base: [[0, 0], [0.33, 0], [0.33, 0.04], [0.31, 0.06]],
    thickness: 0.02,
    material: 'silver',
  },
  coupe: {
    cavity: [...bowl(0.85, 0.54, 0.3), [0.565, 1.19]],
    base: stemmed(0.36, 0.85),
    thickness: 0.022,
    material: 'glass',
  },
  'nick-nora': {
    cavity: [...bowl(0.8, 0.39, 0.36), [0.385, 1.3]],
    base: stemmed(0.32, 0.8),
    thickness: 0.022,
    material: 'glass',
  },
  martini: {
    cavity: [[0, 0.85], [0.05, 0.875], [0.62, 1.42]],
    base: stemmed(0.4, 0.85),
    thickness: 0.022,
    material: 'glass',
  },
  margarita: {
    cavity: smooth(
      [[0, 0.72], [0.13, 0.74], [0.2, 0.86], [0.24, 0.96], [0.42, 1.04], [0.58, 1.18], [0.64, 1.3]],
      28,
    ),
    base: stemmed(0.4, 0.72),
    thickness: 0.022,
    material: 'glass',
  },
  hurricane: {
    cavity: smooth(
      [[0, 0.36], [0.2, 0.4], [0.32, 0.6], [0.33, 0.82], [0.26, 1.15], [0.26, 1.35], [0.34, 1.7], [0.38, 1.95]],
      30,
    ),
    base: [[0, 0], [0.34, 0], [0.34, 0.02], [0.18, 0.06], [0.07, 0.12], [0.06, 0.26], [0.12, 0.34]],
    thickness: 0.025,
    material: 'glass',
  },
  wine: {
    cavity: smooth(
      [[0, 0.82], [0.22, 0.85], [0.37, 0.95], [0.44, 1.12], [0.44, 1.3], [0.4, 1.55], [0.36, 1.76]],
      28,
    ),
    base: stemmed(0.36, 0.82),
    thickness: 0.02,
    material: 'glass',
  },
  flute: {
    cavity: smooth([[0, 0.68], [0.09, 0.73], [0.16, 0.88], [0.195, 1.15], [0.2, 1.45], [0.215, 1.78]], 24),
    base: stemmed(0.28, 0.68, 0.03),
    thickness: 0.018,
    material: 'glass',
  },
  glencairn: {
    cavity: smooth([[0, 0.3], [0.18, 0.32], [0.3, 0.45], [0.33, 0.6], [0.29, 0.82], [0.23, 1.05], [0.22, 1.15]], 24),
    base: [[0, 0], [0.27, 0], [0.27, 0.07], [0.2, 0.12], [0.15, 0.2], [0.14, 0.27]],
    thickness: 0.03,
    material: 'glass',
  },
};

// ───────────── geometry helpers ─────────────

export function floorY(p: GlassProfile) {
  return p.cavity[0][1];
}
export function rimY(p: GlassProfile) {
  return p.cavity[p.cavity.length - 1][1];
}
export function rimR(p: GlassProfile) {
  return p.cavity[p.cavity.length - 1][0];
}
export function glassHeight(p: GlassProfile) {
  return rimY(p) + p.thickness * 0.5;
}

/** Inner radius of the glass at height y (largest radius if several points share that y). */
export function radiusAt(p: GlassProfile, y: number): number {
  const c = p.cavity;
  if (y <= c[0][1]) {
    let r = 0;
    for (const [pr, py] of c) if (py <= c[0][1] + 1e-6) r = Math.max(r, pr);
    return r;
  }
  for (let i = 0; i < c.length - 1; i++) {
    const [r0, y0] = c[i];
    const [r1, y1] = c[i + 1];
    if (y >= y0 && y <= y1) {
      if (y1 - y0 < 1e-6) return Math.max(r0, r1);
      return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
    }
  }
  return c[c.length - 1][0];
}

function dedupe(pts: Pt[]): THREE.Vector2[] {
  const out: THREE.Vector2[] = [];
  for (const [r, y] of pts) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.x - r) < 1e-5 && Math.abs(last.y - y) < 1e-5) continue;
    out.push(new THREE.Vector2(r, y));
  }
  return out;
}

/** Closed outline of the glass wall (outside up, over the rim, inside down) for a LatheGeometry. */
export function glassOutline(p: GlassProfile): THREE.Vector2[] {
  const t = p.thickness;
  const outer: Pt[] = p.cavity.filter(([r]) => r > 0.001).map(([r, y]) => [r + t, y]);
  const [rr, ry] = p.cavity[p.cavity.length - 1];
  const rim: Pt[] = [[rr + t * 0.8, ry + t * 0.35], [rr + t * 0.5, ry + t * 0.5], [rr + t * 0.2, ry + t * 0.35]];
  const inner = [...p.cavity].reverse();
  return dedupe([...p.base, ...outer, ...rim, ...inner]);
}

/** Outline of a solid band of liquid filling the cavity from y0 to y1. */
export function liquidOutline(p: GlassProfile, y0: number, y1: number, inset = 0.006): THREE.Vector2[] {
  const r = (y: number) => Math.max(0, radiusAt(p, y) - inset);
  const pts: Pt[] = [[0, y0], [r(y0), y0]];
  for (const [, cy] of p.cavity) if (cy > y0 + 1e-4 && cy < y1 - 1e-4) pts.push([r(cy), cy]);
  // a few extra samples so curved walls look smooth
  const n = 6;
  for (let i = 1; i < n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    pts.push([r(y), y]);
  }
  pts.push([r(y1), y1], [0, y1]);
  const body = pts.slice(1, -1).sort((a, b) => a[1] - b[1]);
  return dedupe([pts[0], ...body, pts[pts.length - 1]]);
}
