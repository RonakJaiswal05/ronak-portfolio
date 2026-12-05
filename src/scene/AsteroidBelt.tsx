"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, type Group, type InstancedMesh, MeshStandardMaterial, Object3D } from "three";
import { portfolio } from "@/content/portfolio";
import { hashString, seededRandom } from "@/lib/random";
import { runtime } from "@/lib/runtime";
import { BELT } from "@/lib/world";
import { Label } from "./Label";
import { makeRockGeometry } from "./rock";

/** Approximate a normal distribution (sum of uniforms), centred on 0, roughly ±1. */
const gaussian = (rand: () => number) => (rand() + rand() + rand() - 1.5) / 1.5;

const SKILLS = portfolio.skillGroups.flatMap((group) =>
  group.skills.map((skill) => ({ skill, group: group.name, color: group.color })),
);

/**
 * The belt is one InstancedMesh (a single draw call for every rock) plus a
 * handful of larger "skill" asteroids that carry labels. The whole belt
 * rotates as one group; the skill rocks also tumble individually.
 */
export function AsteroidBelt({ count = 1600 }: { count?: number }) {
  const belt = useRef<Group>(null);
  const instanced = useRef<InstancedMesh>(null);
  const skillRocks = useRef<Group>(null);

  const { geometries, material, skillMaterial } = useMemo(
    () => ({
      geometries: [makeRockGeometry(1, 1, 0.38), makeRockGeometry(2, 1, 0.3), makeRockGeometry(3, 2, 0.22)],
      material: new MeshStandardMaterial({ roughness: 0.92, metalness: 0.08, flatShading: true }),
      skillMaterial: new MeshStandardMaterial({
        color: "#a39a8e",
        roughness: 0.75,
        metalness: 0.15,
        flatShading: true,
      }),
    }),
    [],
  );

  const skills = useMemo(() => {
    const rand = seededRandom(hashString("skills"));
    return SKILLS.map((s, i) => {
      const angle = (i / SKILLS.length) * Math.PI * 2 + (rand() - 0.5) * 0.08;
      const r = BELT.radius + gaussian(rand) * BELT.width * 0.35;
      return {
        ...s,
        position: [Math.cos(angle) * r, gaussian(rand) * 1.2, Math.sin(angle) * r] as [
          number,
          number,
          number,
        ],
        scale: 0.9 + rand() * 0.6,
        spin: [rand() * 0.4, rand() * 0.4, rand() * 0.2] as [number, number, number],
        geometry: i % 3,
      };
    });
  }, []);

  useLayoutEffect(() => {
    const mesh = instanced.current;
    if (!mesh) return;
    const rand = seededRandom(1234);
    const dummy = new Object3D();
    const color = new Color();
    const tints = ["#6d655d", "#857a6c", "#5b5550", "#9a8e7d", "#4f4a46"];
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const r = BELT.radius + gaussian(rand) * BELT.width;
      dummy.position.set(Math.cos(angle) * r, gaussian(rand) * BELT.thickness, Math.sin(angle) * r);
      dummy.rotation.set(rand() * 6.28, rand() * 6.28, rand() * 6.28);
      // Power law: lots of gravel, a few boulders.
      const size = 0.12 + Math.pow(rand(), 4) * 1.4;
      dummy.scale.set(size, size * (0.7 + rand() * 0.5), size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(
        i,
        color.set(tints[Math.floor(rand() * tints.length)]).multiplyScalar(0.8 + rand() * 0.4),
      );
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count]);

  useFrame((_, dt) => {
    if (belt.current) belt.current.rotation.y = -runtime.time * BELT.speed;
    skillRocks.current?.children.forEach((child, i) => {
      const spin = skills[i].spin;
      const rock = child.children[0];
      rock.rotation.x += spin[0] * dt;
      rock.rotation.y += spin[1] * dt;
      rock.rotation.z += spin[2] * dt;
    });
  });

  return (
    <group ref={belt}>
      <instancedMesh ref={instanced} args={[geometries[0], material, count]} frustumCulled={false} />
      <group ref={skillRocks}>
        {skills.map((s) => (
          <group key={s.skill} position={s.position}>
            <mesh geometry={geometries[s.geometry]} material={skillMaterial} scale={s.scale} />
            <Label
              title={s.skill}
              caption={s.group}
              accent={s.color}
              size={0.95}
              offset={[s.scale * 1.4, s.scale * 0.6, 0]}
              near={22}
              far={42}
            />
          </group>
        ))}
      </group>
    </group>
  );
}
