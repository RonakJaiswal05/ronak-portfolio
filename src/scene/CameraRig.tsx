"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { type PerspectiveCamera, Vector3 } from "three";
import { damp } from "@/lib/random";
import { BOOST_SPEED, runtime } from "@/lib/runtime";
import { BODY_BY_ID, type Body, SUN_RADIUS, bodyPosition } from "@/lib/world";

const chasePos = new Vector3();
const chaseLook = new Vector3();
const landPos = new Vector3();
const landLook = new Vector3();
const offset = new Vector3();
const toSun = new Vector3();
const side = new Vector3();
const right = new Vector3();
const UP = new Vector3(0, 1, 0);

/** How far back to sit when framing each kind of body, as a function of its radius. */
function framingDistance(body: Body) {
  switch (body.kind) {
    case "sun":
      return SUN_RADIUS * 8.5;
    case "belt":
      return 16;
    case "station":
      return 22;
    case "comet":
      return 18;
    default:
      return body.radius * 3.6 + 4;
  }
}

/**
 * Computes the landed camera pose for a body: lit three-quarters from the sun,
 * slightly above, with the look-at point shifted right so the body sits in the
 * left part of the frame and the content panel can take the right.
 */
function landedPose(body: Body, anchor: Vector3, aspect: number, outPos: Vector3, outLook: Vector3) {
  const distance = framingDistance(body);
  toSun.copy(anchor).negate();
  if (body.kind === "sun" || toSun.lengthSq() < 1) toSun.set(0.3, 0, 1);
  toSun.normalize();
  side.crossVectors(toSun, UP).normalize();
  // Mostly from the side with a bit of sun: a crescent of shadow gives the body shape.
  offset.copy(toSun).multiplyScalar(0.55).addScaledVector(side, 0.85).normalize();
  offset.y += 0.28;
  offset.normalize().multiplyScalar(distance);
  outPos.copy(anchor).add(offset);
  right.crossVectors(offset, UP).normalize().negate();
  // On wide screens the panel sits on the right, so push the body left. On
  // portrait screens the panel is a bottom sheet, so lift the body up instead.
  const shift = aspect > 1 ? distance * 0.28 : 0;
  outLook.copy(anchor).addScaledVector(right, shift);
  if (aspect <= 1) outLook.y -= distance * 0.22;
}

/**
 * Third-person chase camera, blended with a landing pose.
 *
 * The chase position trails behind and above the ship with exponential
 * smoothing (the lag is what makes it feel cinematic). Speed pulls the camera
 * back and widens the FOV. During a landing, `runtime.landing.progress`
 * (tweened by GSAP) blends to the framed pose; easing lives in the tween.
 */
const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const smoothedLook = useRef(new Vector3());
  const initialised = useRef(false);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const ship = runtime.ship;
    const speedFactor = Math.min(1, ship.speed / BOOST_SPEED);
    // Portrait screens have a narrow horizontal field of view, so the ship would
    // fill the frame. Pull back and widen the FOV in proportion to how tall the
    // screen is (0 at square or wider, 1 at a typical phone).
    const aspect = size.width / size.height;
    const portrait = Math.min(1, Math.max(0, (1 - aspect) / 0.5));
    const chaseScale = 1 + portrait * 0.45;

    offset
      .set(0, (2.1 + speedFactor * 0.6) * chaseScale, (8.5 + speedFactor * 5) * chaseScale)
      .applyQuaternion(ship.quaternion);
    const desired = landPos.copy(ship.position).add(offset);
    if (!initialised.current || runtime.warp.travel > 0.001) {
      chasePos.copy(desired);
      smoothedLook.current.copy(ship.position);
      initialised.current = true;
    }
    chasePos.lerp(desired, damp(5.5, dt));
    offset.set(0, 0.4, -9).applyQuaternion(ship.quaternion);
    smoothedLook.current.lerp(chaseLook.copy(ship.position).add(offset), damp(8, dt));

    const p = runtime.landing.progress;
    const body = runtime.landing.targetId ? BODY_BY_ID.get(runtime.landing.targetId) : null;
    if (body && p > 0) {
      if (body.kind !== "belt") bodyPosition(body, runtime.time, runtime.landing.anchor);
      landedPose(body, runtime.landing.anchor, aspect, landPos, landLook);
      camera.position.lerpVectors(chasePos, landPos, p);
      chaseLook.lerpVectors(smoothedLook.current, landLook, p);
      camera.lookAt(chaseLook);
    } else {
      camera.position.copy(chasePos);
      camera.lookAt(smoothedLook.current);
    }

    // Boost shake: a few incommensurate sines give an irregular, smooth
    // tremor (random noise would read as jitter). Scaled by speed so it builds
    // with the boost, faded out while landing, and skipped for reduced motion.
    if (ship.boosting && !reducedMotion && p < 1) {
      const t = performance.now() / 1000;
      const amp = 0.035 * speedFactor * (1 - p);
      camera.position.x += (Math.sin(t * 37.1) + Math.sin(t * 23.3) * 0.6) * amp;
      camera.position.y += (Math.sin(t * 41.7) + Math.sin(t * 29.9) * 0.6) * amp;
    }

    const fov = 56 + portrait * 16 + speedFactor * 14 + runtime.warp.amount * 50 - p * 14;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov += (fov - camera.fov) * damp(4, dt);
      camera.updateProjectionMatrix();
    }
    runtime.camera.position.copy(camera.position);
  });

  return null;
}
