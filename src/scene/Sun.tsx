"use client";

import { Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { AdditiveBlending, ShaderMaterial } from "three";
import { runtime } from "@/lib/runtime";
import { SUN_RADIUS } from "@/lib/world";
import { CORONA_FRAGMENT, CORONA_VERTEX, SUN_FRAGMENT, SUN_VERTEX } from "./shaders/space";

const CORONA_SIZE = SUN_RADIUS * 9;

/** The star at the centre: animated plasma sphere, corona billboard and the scene's key light. */
export function Sun() {
  const materials = useMemo(
    () => ({
      surface: new ShaderMaterial({
        vertexShader: SUN_VERTEX,
        fragmentShader: SUN_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
      }),
      corona: new ShaderMaterial({
        vertexShader: CORONA_VERTEX,
        fragmentShader: CORONA_FRAGMENT,
        uniforms: { uTime: { value: 0 }, uCore: { value: (SUN_RADIUS * 0.96) / (CORONA_SIZE / 2) } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    }),
    [],
  );

  useFrame(() => {
    materials.surface.uniforms.uTime.value = runtime.time;
    materials.corona.uniforms.uTime.value = runtime.time;
  });

  return (
    <group>
      <mesh material={materials.surface}>
        <sphereGeometry args={[SUN_RADIUS, 96, 64]} />
      </mesh>
      <Billboard>
        <mesh material={materials.corona} renderOrder={-1}>
          <planeGeometry args={[CORONA_SIZE, CORONA_SIZE]} />
        </mesh>
      </Billboard>
      {/* decay 0: constant falloff so outer planets aren't left in the dark. */}
      <pointLight color="#ffe2c0" intensity={2.6} decay={0} distance={0} />
    </group>
  );
}
