"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  type Group,
  type Mesh,
  MeshStandardMaterial,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import { hashString, seededRandom } from "@/lib/random";
import { runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";
import { type Body, bodyPosition } from "@/lib/world";
import { Label } from "./Label";
import { makeRockGeometry } from "./rock";
import {
  ATMOSPHERE_FRAGMENT,
  ATMOSPHERE_VERTEX,
  CLOUD_FRAGMENT,
  PLANET_VERTEX,
  RING_FRAGMENT,
  RING_VERTEX,
  planetFragment,
} from "./shaders/planet";

/** Level of detail: swap sphere resolution with distance. Shared by every planet. */
const SPHERE_HIGH = new SphereGeometry(1, 160, 112);
const SPHERE_MID = new SphereGeometry(1, 72, 48);
const SPHERE_LOW = new SphereGeometry(1, 28, 18);
const SHELL = new SphereGeometry(1, 64, 40);
const SUN_POS = new Vector3(0, 0, 0);

const tmp = new Vector3();

/** Rock and crystal worlds get a thin haze; gas giants and water worlds a thick one. */
const ATMOSPHERE_STRENGTH: Record<string, number> = {
  rocky: 0.45,
  crystal: 0.6,
  ice: 0.75,
  lava: 0.8,
  ocean: 1.1,
  gas: 1.2,
};

/** `growIn` scales the planet up from nothing when it first mounts (the secret world). */
export function Planet({ body, growIn = false }: { body: Body; growIn?: boolean }) {
  const look = body.look!;
  const radius = body.radius;
  const seed = (hashString(body.id) % 1000) / 10;
  const orbit = useRef<Group>(null);
  const surface = useRef<Mesh>(null);
  const clouds = useRef<Mesh>(null);
  const moonGroup = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const born = useRef<number | null>(null);
  const camera = useThree((s) => s.camera);
  const landedId = useOrbit((s) => s.landedId);

  const materials = useMemo(() => {
    const [a, b, c] = look.palette.map((hex) => new Color(hex));
    const atmo = new Color(look.atmosphere);
    return {
      surface: new ShaderMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: planetFragment(look.surface),
        uniforms: {
          uColorA: { value: a },
          uColorB: { value: b },
          uColorC: { value: c },
          uAtmo: { value: atmo },
          uSunObj: { value: new Vector3() },
          uCamObj: { value: new Vector3() },
          uSunColor: { value: new Color(1.0, 0.9, 0.78).multiplyScalar(1.5) },
          uTime: { value: 0 },
          uSeed: { value: seed },
        },
      }),
      atmosphere: new ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        uniforms: {
          uColor: { value: atmo },
          uCenter: { value: new Vector3() },
          uSunPos: { value: SUN_POS },
          uIntensity: { value: ATMOSPHERE_STRENGTH[look.surface] },
        },
        side: BackSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
      clouds:
        look.surface === "ocean"
          ? new ShaderMaterial({
              vertexShader: PLANET_VERTEX,
              fragmentShader: CLOUD_FRAGMENT,
              uniforms: { uSunObj: { value: new Vector3() }, uTime: { value: 0 }, uSeed: { value: seed } },
              transparent: true,
              depthWrite: false,
            })
          : null,
      ring: look.rings
        ? new ShaderMaterial({
            vertexShader: RING_VERTEX,
            fragmentShader: RING_FRAGMENT,
            uniforms: {
              uColor: { value: new Color(look.rings.color) },
              uCenter: { value: new Vector3() },
              uSunPos: { value: SUN_POS },
              uPlanetRadius: { value: radius },
              uInner: { value: radius * 1.45 },
              uOuter: { value: radius * 2.5 },
              uSeed: { value: seed },
            },
            side: DoubleSide,
            transparent: true,
            depthWrite: false,
          })
        : null,
    };
  }, [look, radius, seed]);

  const moons = useMemo(() => {
    const rand = seededRandom(hashString(body.id + ":moons"));
    return Array.from({ length: look.moons ?? 0 }, (_, i) => ({
      geometry: makeRockGeometry(i + 7, 2, 0.16),
      material: new MeshStandardMaterial({ color: "#8f8a84", roughness: 0.95, flatShading: true }),
      distance: radius * (2.1 + i * 0.9 + rand() * 0.4),
      size: radius * (0.12 + rand() * 0.1),
      speed: 0.25 + rand() * 0.25,
      phase: rand() * Math.PI * 2,
      tilt: (rand() - 0.5) * 0.6,
    }));
  }, [body.id, look.moons, radius]);

  useFrame((state, dt) => {
    const o = orbit.current;
    const s = surface.current;
    if (!o || !s) return;
    const t = runtime.time;
    bodyPosition(body, t, o.position);
    s.rotation.y = t * 0.04;
    if (growIn && inner.current) {
      born.current ??= state.clock.elapsedTime;
      const k = Math.min(1, (state.clock.elapsedTime - born.current) / 3);
      inner.current.scale.setScalar(Math.max(0.001, 1 - Math.pow(1 - k, 4)));
    }
    o.updateMatrixWorld(true);

    // Level of detail by apparent size.
    const d = o.position.distanceTo(camera.position);
    const apparent = radius / d;
    s.geometry = apparent > 0.12 ? SPHERE_HIGH : apparent > 0.03 ? SPHERE_MID : SPHERE_LOW;

    const u = materials.surface.uniforms;
    u.uSunObj.value.copy(s.worldToLocal(tmp.copy(SUN_POS)));
    u.uCamObj.value.copy(s.worldToLocal(tmp.copy(camera.position)));
    u.uTime.value = t;
    materials.atmosphere.uniforms.uCenter.value.copy(o.position);
    if (materials.ring) materials.ring.uniforms.uCenter.value.copy(o.position);
    if (clouds.current && materials.clouds) {
      clouds.current.rotation.y = t * 0.055;
      clouds.current.updateMatrixWorld();
      materials.clouds.uniforms.uSunObj.value.copy(clouds.current.worldToLocal(tmp.copy(SUN_POS)));
      materials.clouds.uniforms.uTime.value = t;
    }
    moonGroup.current?.children.forEach((child, i) => {
      const m = moons[i];
      const a = m.phase + t * m.speed;
      child.position.set(
        Math.cos(a) * m.distance,
        Math.sin(a) * m.distance * m.tilt,
        Math.sin(a) * m.distance,
      );
      child.rotation.y += dt * 0.2;
    });
  });

  const landedHere = landedId === body.id;

  return (
    <group ref={orbit}>
      <group ref={inner}>
        <group rotation={[0, 0, look.tilt ?? 0]}>
          <mesh ref={surface} scale={radius} material={materials.surface} geometry={SPHERE_MID} />
          {materials.clouds && (
            <mesh ref={clouds} scale={radius * 1.015} material={materials.clouds} geometry={SHELL} />
          )}
          <mesh scale={radius * 1.16} material={materials.atmosphere} geometry={SHELL} />
          {materials.ring && (
            <mesh rotation={[Math.PI / 2 + (look.rings?.tilt ?? 0), 0, 0]} material={materials.ring}>
              <ringGeometry args={[radius * 1.45, radius * 2.5, 160, 1]} />
            </mesh>
          )}
        </group>
        <group ref={moonGroup}>
          {moons.map((m, i) => (
            <mesh key={i} geometry={m.geometry} material={m.material} scale={m.size} />
          ))}
        </group>
      </group>
      <Label
        title={body.label}
        caption={body.caption}
        accent={body.color}
        size={Math.max(1.1, radius * 0.55)}
        offset={[radius * 1.5, radius * 1.1, 0]}
        near={radius * 10}
        far={radius * 10 + 50}
        hideWithin={radius * 5}
        visibility={() => (landedHere ? 0 : 1 - runtime.landing.progress)}
      />
    </group>
  );
}
