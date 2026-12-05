"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import {
  BackSide,
  CubeCamera,
  HalfFloatType,
  Mesh,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  WebGLCubeRenderTarget,
} from "three";
import { NEBULA_FRAGMENT, NEBULA_VERTEX } from "./shaders/space";

/**
 * The nebula is expensive (many octaves of noise per pixel) but never changes,
 * so it is rendered once into a cube map and used as the scene background.
 * Per-frame cost after that: one cube texture lookup.
 */
export function Nebula({ resolution = 1024 }: { resolution?: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const target = new WebGLCubeRenderTarget(resolution, { type: HalfFloatType, generateMipmaps: false });
    const bakeScene = new Scene();
    const geometry = new SphereGeometry(10, 64, 32);
    const material = new ShaderMaterial({
      vertexShader: NEBULA_VERTEX,
      fragmentShader: NEBULA_FRAGMENT,
      side: BackSide,
      depthWrite: false,
    });
    bakeScene.add(new Mesh(geometry, material));
    new CubeCamera(0.1, 100, target).update(gl, bakeScene);
    geometry.dispose();
    material.dispose();

    const previous = scene.background;
    scene.background = target.texture;
    return () => {
      scene.background = previous;
      target.dispose();
    };
  }, [gl, scene, resolution]);

  return null;
}
