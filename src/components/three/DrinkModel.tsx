import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Drink } from '../../data/drinks';
import type { DrinkParts } from '../../lib/drinkParts';
import { layerTurbidity } from '../../lib/liquidLook';
import { Glass } from './Glass';
import { Liquid } from './Liquid';
import { Ice, layoutIce } from './Ice';
import { Garnishes } from './Garnish';
import { GLASS_PROFILES, floorY, rimY } from './glassProfiles';
import type { PartHandlers } from './parts';

interface Props {
  drink: Drink;
  parts: DrinkParts;
  activeKey: string | null;
  handlers: PartHandlers;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** One drink: glass, liquid layers, ice and garnish. Mount with key={drink.id} to replay the pour animation. */
export function DrinkModel({ drink, parts, activeKey, handlers }: Props) {
  const profile = GLASS_PROFILES[drink.glass];
  const floor = floorY(profile);
  const finalTop = floor + (rimY(profile) - floor) * drink.visual.fill;

  const ice = useMemo(() => layoutIce(profile, drink.ice, finalTop), [profile, drink.ice, finalTop]);
  const turbidity = useMemo(() => drink.visual.layers.map((l) => layerTurbidity(drink, l)), [drink]);
  const surface = Math.max(finalTop, drink.ice === 'crushed' || drink.ice === 'cubes' ? ice.topY : finalTop);

  // pour animation: rebuild the liquid geometry in coarse steps as it fills
  const [fill, setFill] = useState(0);
  const t = useRef(0);
  const root = useRef<THREE.Group>(null);
  const garnishRef = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (t.current >= 1.6) return;
    t.current = Math.min(1.6, t.current + dt);
    const pour = easeOut(Math.min(1, t.current / 1.0));
    const step = Math.round(pour * 48) / 48;
    if (step !== fill) setFill(step);
    if (root.current) root.current.scale.setScalar(0.92 + 0.08 * easeOut(Math.min(1, t.current / 0.4)));
    if (garnishRef.current) {
      const g = easeOut(THREE.MathUtils.clamp((t.current - 0.8) / 0.5, 0, 1));
      garnishRef.current.scale.setScalar(Math.max(0.001, g));
      garnishRef.current.visible = g > 0.01;
    }
  });

  const liquidTop = floor + (finalTop - floor) * fill;
  const iceVisible = fill > 0.25;

  return (
    <group ref={root}>
      <Glass profile={profile} part={parts.glass} handlers={handlers} active={activeKey === 'glass'} />
      <Liquid
        profile={profile}
        layers={drink.visual.layers}
        turbidity={turbidity}
        topY={liquidTop}
        parts={parts.layers}
        handlers={handlers}
        activeKey={activeKey}
        bubbles={drink.visual.bubbles && fill > 0.95}
      />
      {parts.ice && iceVisible && <Ice layout={ice} part={parts.ice} handlers={handlers} active={activeKey === 'ice'} />}
      <group ref={garnishRef} visible={false}>
        <Garnishes
          garnish={drink.garnish}
          profile={profile}
          liquidTop={finalTop}
          surface={surface}
          parts={parts.garnish}
          handlers={handlers}
          activeKey={activeKey}
        />
      </group>
    </group>
  );
}
