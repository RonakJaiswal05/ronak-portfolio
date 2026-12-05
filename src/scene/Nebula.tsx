"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import {
  BackSide,
  CubeCamera,
  HalfFloatType,
  Mesh,
  type PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  WebGLCubeRenderTarget,
} from "three";
import { trackLoad } from "@/lib/loadTasks";
import { NEBULA_FRAGMENT, NEBULA_VERTEX } from "./shaders/space";

/**
 * The nebula is expensive (many octaves of noise per pixel) but never changes,
 * so it is rendered once into a cube map and used as the scene background.
 * Per-frame cost after that: one cube texture lookup.
 *
 * The shader is compiled asynchronously first (KHR_parallel_shader_compile),
 * so the main thread isn't frozen while the driver chews on the noise code.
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
    const mesh = new Mesh(geometry, material);
    bakeScene.add(mesh);
    const cubeCamera = new CubeCamera(0.1, 100, target);
    const previous = scene.background;
    let disposed = false;

    // Bind the cube target while compiling so three builds the same program
    // variant (linear output, no tone mapping) that the bake will draw with.
    const previousTarget = gl.getRenderTarget();
    gl.setRenderTarget(target);
    const compiling = gl.compileAsync(mesh, cubeCamera.children[0] as PerspectiveCamera, bakeScene);
    gl.setRenderTarget(previousTarget);

    trackLoad(
      compiling
        .catch(() => undefined)
        .then(() => {
          if (disposed) return;
          cubeCamera.update(gl, bakeScene);
          scene.background = target.texture;
        })
        .finally(() => {
          geometry.dispose();
          material.dispose();
        }),
    );

    return () => {
      disposed = true;
      scene.background = previous;
      target.dispose();
    };
  }, [gl, scene, resolution]);

  return null;
}
