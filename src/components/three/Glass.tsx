import { useMemo } from 'react';
import * as THREE from 'three';
import { glassOutline, rimR, rimY, type GlassProfile } from './glassProfiles';
import type { Part, PartHandlers } from './parts';

interface Props {
  profile: GlassProfile;
  part: Part;
  handlers: PartHandlers;
  active: boolean;
}

export function Glass({ profile, part, handlers, active }: Props) {
  const geometry = useMemo(() => new THREE.LatheGeometry(glassOutline(profile), 96), [profile]);

  const handleGeometry = useMemo(() => {
    if (!profile.handle) return null;
    return new THREE.TorusGeometry(0.24, 0.045, 16, 32, Math.PI);
  }, [profile]);

  const material = useMemo(() => {
    switch (profile.material) {
      case 'copper':
        return new THREE.MeshStandardMaterial({ color: '#c8693a', metalness: 1, roughness: 0.28, side: THREE.DoubleSide });
      case 'silver':
        return new THREE.MeshStandardMaterial({ color: '#dfe3e8', metalness: 1, roughness: 0.42, side: THREE.DoubleSide });
      default:
        return new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          transparent: true,
          // real glass is almost invisible face-on; the reflections and edges are what show it
          opacity: 0.07,
          roughness: 0.03,
          metalness: 0,
          clearcoat: 1,
          clearcoatRoughness: 0.03,
          envMapIntensity: 2.6,
          specularIntensity: 1,
          ior: 1.5,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
    }
  }, [profile.material]);

  material.emissive.set(active ? '#e0a45a' : '#000000');
  material.emissiveIntensity = active ? 0.18 : 0;

  const r = rimR(profile);
  const top = rimY(profile);

  return (
    <group>
      <mesh geometry={geometry} material={material} renderOrder={10} userData={{ part }} {...handlers} castShadow />
      {handleGeometry && (
        <mesh
          geometry={handleGeometry}
          material={material}
          position={[r + profile.thickness + 0.02, top * 0.5, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          userData={{ part }}
          {...handlers}
        />
      )}
    </group>
  );
}
