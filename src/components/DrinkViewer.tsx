import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { GLASS_NAMES, ICE_NAMES, type Drink } from '../data/drinks';
import { ingredientName } from '../data/ingredients';
import type { DrinkParts } from '../lib/drinkParts';
import { DrinkModel } from './three/DrinkModel';
import { GLASS_PROFILES, glassHeight } from './three/glassProfiles';
import { pickPart, type Part, type PartHandlers } from './three/parts';

interface Props {
  drink: Drink;
  parts: DrinkParts;
  selected: Part | null;
  onSelect: (part: Part | null) => void;
}

export function DrinkViewer({ drink, parts, selected, onSelect }: Props) {
  const [hover, setHover] = useState<Part | null>(null);
  const [insideOpen, setInsideOpen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const idleTimer = useRef<number>();

  useEffect(() => {
    setInsideOpen(false);
    setHover(null);
  }, [drink.id]);

  const handlers = useMemo<PartHandlers>(
    () => ({
      onPointerMove: (e) => {
        e.stopPropagation();
        const p = pickPart(e.intersections);
        setHover((prev) => (prev?.key === p?.key ? prev : p));
        const el = tooltipRef.current;
        if (el) {
          el.style.transform = `translate(${e.nativeEvent.offsetX + 14}px, ${e.nativeEvent.offsetY + 14}px)`;
        }
        document.body.style.cursor = p ? 'pointer' : '';
      },
      onPointerOut: () => {
        setHover(null);
        document.body.style.cursor = '';
      },
      onClick: (e) => {
        e.stopPropagation();
        if (e.delta > 6) return; // that was a drag, not a click
        const p = pickPart(e.intersections);
        if (!p) return;
        if (p.kind === 'glass') setInsideOpen(true);
        onSelect(p);
      },
    }),
    [onSelect],
  );

  const pauseRotation = () => {
    window.clearTimeout(idleTimer.current);
    setAutoRotate(false);
  };
  const resumeRotationLater = () => {
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setAutoRotate(true), 5000);
  };

  const activeKey = hover?.key ?? selected?.key ?? null;
  const selectedDetail = selected && selected.kind !== 'glass' ? selected : null;

  return (
    <div className="viewer">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [2.2, 1.8, 3.2], fov: 35 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onPointerMissed={(e) => {
          if (e.type === 'click') {
            onSelect(null);
            setInsideOpen(false);
          }
        }}
      >
        <Backdrop />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 5, 2]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#ffb780" />
        <pointLight position={[0, 0.4, 2]} intensity={0.8} color="#ffd9a8" />

        <Environment resolution={256}>
          <Lightformer intensity={2.2} position={[0, 4, -5]} scale={[10, 2, 1]} />
          <Lightformer intensity={1.4} rotation-y={Math.PI / 2} position={[-5, 1.5, 0]} scale={[10, 1.2, 1]} />
          <Lightformer intensity={1.4} rotation-y={-Math.PI / 2} position={[5, 1.5, 0]} scale={[10, 1.2, 1]} />
          <Lightformer form="ring" color="#ffb36b" intensity={4} position={[2, 3, 4]} scale={1.6} />
          <Lightformer intensity={0.6} color="#7aa0ff" position={[0, -2, 3]} scale={[6, 1, 1]} />
        </Environment>

        <DrinkModel key={drink.id} drink={drink} parts={parts} activeKey={activeKey} handlers={handlers} />

        {/* leather coaster with a brass edge */}
        <mesh position={[0, -0.012, 0]} receiveShadow>
          <cylinderGeometry args={[0.8, 0.8, 0.02, 64]} />
          <meshStandardMaterial color="#2b1e17" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.006, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.8, 0.007, 12, 128]} />
          <meshStandardMaterial color="#e3a85c" metalness={0.9} roughness={0.3} />
        </mesh>
        <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={4} blur={2.4} far={2.5} />

        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={1.6}
          maxDistance={9}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI / 2 - 0.02}
          autoRotate={autoRotate}
          autoRotateSpeed={1.2}
          enableDamping
          onStart={pauseRotation}
          onEnd={resumeRotationLater}
        />
        <CameraRig drink={drink} />
      </Canvas>

      <div className="viewer-hint">
        <span className="hint-mouse">Drag to spin, scroll to zoom, click any part</span>
        <span className="hint-touch">Drag to spin, pinch to zoom, tap any part</span>
      </div>

      <button className="inside-btn" onClick={() => setInsideOpen((o) => !o)}>
        {insideOpen ? 'Close' : "What's inside?"}
      </button>

      <div ref={tooltipRef} className={`tooltip ${hover ? 'show' : ''}`}>
        {hover && (
          <>
            <span className={`dot dot-${hover.kind}`} />
            {hover.kind === 'glass' ? `${hover.label}: click to see what's inside` : hover.label}
          </>
        )}
      </div>

      {selectedDetail && !insideOpen && (
        <div className="part-card">
          <div className="part-kind">{selectedDetail.kind}</div>
          <div className="part-label">{selectedDetail.label}</div>
          {selectedDetail.ids.length > 0 && (
            <ul>
              {selectedDetail.ids.map((id) => {
                const ing = drink.ingredients.find((i) => i.id === id);
                return (
                  <li key={id}>
                    <span>{ingredientName(id)}</span>
                    {ing && <span className="amt">{ing.amount}</span>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {insideOpen && (
        <div className="inside-popover" role="dialog" aria-label={`What's inside a ${drink.name}`}>
          <div className="inside-head">
            <h3>Inside the {drink.name}</h3>
            <button aria-label="Close" onClick={() => setInsideOpen(false)}>
              ×
            </button>
          </div>
          <div className="inside-meta">
            {GLASS_NAMES[drink.glass]}, {ICE_NAMES[drink.ice].toLowerCase()}
          </div>
          <ul className="inside-list">
            {drink.ingredients.map((ing) => (
              <li key={ing.id}>
                <span>
                  {ingredientName(ing.id)}
                  {ing.optional && <em> (optional)</em>}
                </span>
                <span className="amt">{ing.amount}</span>
              </li>
            ))}
          </ul>
          {drink.garnish.length > 0 && (
            <>
              <div className="inside-sub">Garnish</div>
              <ul className="inside-list">
                {drink.garnish.map((g, i) => (
                  <li key={i}>{g.name}</li>
                ))}
              </ul>
            </>
          )}
          <div className="inside-layers">
            {drink.visual.layers
              .slice()
              .reverse()
              .map((l, i) => (
                <div key={i} className="layer-swatch" title={l.label}>
                  <span style={{ background: l.color }} />
                  {l.label}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Frame each glass nicely when the drink changes, then hand control back to the user. */
/**
 * Paint the same radial gradient as the page behind the scene, inside WebGL. Liquids are rendered with
 * light transmission, which can only show what the renderer itself drew behind them; with a see-through
 * canvas they'd show nothing where the CSS background is.
 */
function Backdrop() {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    if (!g) return;
    // matches --stage in styles.css
    const grad = g.createRadialGradient(256, 205, 0, 256, 205, 362);
    grad.addColorStop(0, '#3a2a24');
    grad.addColorStop(0.55, '#1d1517');
    grad.addColorStop(1, '#100d0f');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const prev = scene.background;
    scene.background = tex;
    return () => {
      scene.background = prev;
      tex.dispose();
    };
  }, [scene]);
  return null;
}

function CameraRig({ drink }: { drink: Drink }) {
  const { camera, controls, size } = useThree() as {
    camera: THREE.PerspectiveCamera;
    controls: OrbitControlsImpl | null;
    size: { width: number; height: number };
  };
  // narrow (portrait) viewports need the camera further back to fit the glass's width
  const aspectBoost = Math.max(1, Math.pow(size.height / Math.max(size.width, 1), 0.75));
  const anim = useRef(0);
  const goal = useMemo(() => {
    const h = glassHeight(GLASS_PROFILES[drink.glass]) + (drink.garnish.some((g) => g.type === 'celery' || g.type === 'umbrella') ? 0.4 : 0.15);
    return { target: new THREE.Vector3(0, h * 0.48, 0), distance: Math.max(3.1, h * 2.45) * aspectBoost };
  }, [drink, aspectBoost]);

  useEffect(() => {
    anim.current = 0;
  }, [goal]);

  useFrame((_, dt) => {
    if (!controls || anim.current >= 1) return;
    anim.current = Math.min(1, anim.current + dt / 0.8);
    const k = 1 - Math.pow(1 - anim.current, 3);
    controls.target.lerp(goal.target, k);
    const dir = camera.position.clone().sub(controls.target).normalize();
    const dist = THREE.MathUtils.lerp(camera.position.distanceTo(controls.target), goal.distance, k);
    camera.position.copy(controls.target).addScaledVector(dir, dist);
    controls.update();
  });
  return null;
}
