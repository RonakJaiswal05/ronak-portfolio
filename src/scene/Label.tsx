"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type Sprite, SpriteMaterial, Vector3 } from "three";
import { makeLabelTexture } from "./labels";

interface LabelProps {
  title: string;
  caption?: string | null;
  accent: string;
  /** World height of the label. */
  size?: number;
  /** Fully visible inside `near`, gone beyond `far` (distance to camera). */
  near?: number;
  far?: number;
  /** Fades out again when the camera is closer than this (so it never fills the screen). */
  hideWithin?: number;
  offset?: [number, number, number];
  /** Extra opacity multiplier, e.g. to hide labels during a landing. */
  visibility?: () => number;
}

const worldPos = new Vector3();

/** A camera-facing text label that fades with distance. */
export function Label({
  title,
  caption = null,
  accent,
  size = 1.6,
  near = 30,
  far = 70,
  hideWithin = 0,
  offset = [0, 0, 0],
  visibility,
}: LabelProps) {
  const sprite = useRef<Sprite>(null);
  const camera = useThree((s) => s.camera);
  const { material, aspect } = useMemo(() => {
    const { texture, aspect } = makeLabelTexture(title, caption, accent);
    const material = new SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      opacity: 0,
      toneMapped: false,
      sizeAttenuation: true,
    });
    return { material, aspect };
  }, [title, caption, accent]);

  useEffect(
    () => () => {
      material.map?.dispose();
      material.dispose();
    },
    [material],
  );

  useFrame(() => {
    const s = sprite.current;
    if (!s) return;
    s.getWorldPosition(worldPos);
    const d = worldPos.distanceTo(camera.position);
    const fade =
      (1 - Math.min(1, Math.max(0, (d - near) / (far - near)))) *
      Math.min(1, Math.max(0, (d - hideWithin) / Math.max(1, hideWithin * 0.5)));
    const opacity = fade * (visibility ? visibility() : 1);
    s.material.opacity = opacity;
    s.visible = opacity > 0.01;
  });

  return (
    <sprite
      ref={sprite}
      material={material}
      position={offset}
      scale={[size * aspect, size, 1]}
      center={[0, 0.5]}
      renderOrder={10}
    />
  );
}
