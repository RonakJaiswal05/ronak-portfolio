"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Euler, type Group, Vector3 } from "three";
import { attachFlightInput } from "@/lib/input";
import { clamp, damp } from "@/lib/random";
import { BOOST_SPEED, MAX_SPEED, SHIP_START, SHIP_START_YAW, runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";
import { BODIES, BODY_BY_ID, type Body, WORLD_BOUNDS, bodyPosition, surfaceDistance } from "@/lib/world";
import { Ship } from "./Ship";

const DRAG = 1.1; // per second; sets terminal velocity together with thrust
const THRUST = MAX_SPEED * DRAG;
const BOOST_THRUST = BOOST_SPEED * DRAG;
const MAX_PITCH = 1.15;

const forward = new Vector3();
const up = new Vector3();
const accel = new Vector3();
const toTarget = new Vector3();
const bodyPos = new Vector3();
const away = new Vector3();
const euler = new Euler(0, 0, 0, "YXZ");

/** Bodies the ship can physically bump into (the belt is flown through). */
const SOLID = BODIES.filter((b) => b.kind !== "belt");

/** Shortest signed difference between two angles. */
const angleDelta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/**
 * Ship physics, autopilot and proximity detection.
 *
 * Movement is inertial: input sets acceleration, a constant drag bleeds
 * velocity off, and turn rates are smoothed, so nothing ever snaps. The flight
 * frame is yaw + pitch only; roll is purely visual (banking into turns).
 */
export function FlightSystem({ surface }: { surface: HTMLElement | null }) {
  const shipRef = useRef<Group>(null);
  const proximityTimer = useRef(0);
  const boostTimer = useRef(0);

  useEffect(() => {
    if (!surface) return;
    return attachFlightInput(surface);
  }, [surface]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { phase, landedId, autopilotTarget, land, setNearby, unlock, secretUnlocked } = useOrbit.getState();
    const ship = runtime.ship;
    const input = runtime.input;
    const flying = phase === "flight" && !landedId;
    const t = runtime.time;

    let wantYaw = 0;
    let wantPitch = 0;
    let thrust = 0;
    let lift = 0;
    let boost = false;

    // Any manual input hands control back from the autopilot (and ends a tour).
    const manual =
      input.forward !== 0 ||
      input.yaw !== 0 ||
      input.lift !== 0 ||
      input.steer.x !== 0 ||
      input.steer.y !== 0 ||
      input.joystick.x !== 0 ||
      input.joystick.y !== 0;
    if (flying && autopilotTarget && manual) useOrbit.getState().stopTour();

    if (flying && autopilotTarget && !manual) {
      // ── Autopilot: seek a stand-off point in front of the target, steering
      //    around anything else in the way with a simple repulsion field.
      const target = BODY_BY_ID.get(autopilotTarget);
      if (target) {
        bodyPosition(target, t, bodyPos, target.kind === "belt" ? ship.position : undefined);
        toTarget.subVectors(bodyPos, ship.position);
        const distance = surfaceDistance(target, t, ship.position);
        toTarget.normalize();
        for (const other of SOLID) {
          if (other.id === target.id || (other.kind === "secret" && !secretUnlocked)) continue;
          bodyPosition(other, t, away);
          const d = away.distanceTo(ship.position) - other.radius;
          const reach = other.kind === "sun" ? 30 : other.radius + 10;
          if (d < reach) {
            away.subVectors(ship.position, away).normalize();
            toTarget.addScaledVector(away, ((reach - d) / reach) * 1.6);
          }
        }
        toTarget.normalize();
        const desiredYaw = Math.atan2(-toTarget.x, -toTarget.z);
        const desiredPitch = Math.asin(clamp(toTarget.y, -1, 1));
        wantYaw = clamp(angleDelta(ship.yaw, desiredYaw) * 2.2, -1.6, 1.6);
        wantPitch = clamp((desiredPitch - ship.pitch) * 2.2, -1.2, 1.2);
        const facing = Math.cos(angleDelta(ship.yaw, desiredYaw));
        thrust = facing > 0.6 ? clamp(distance / 40, 0.25, 1) : 0.15;
        boost = distance > 90 && facing > 0.95;
        if (distance < target.approach * 0.75) land(target.id);
      }
    } else if (phase === "warp") {
      // ── Dropping out of hyperspace: ride a rail from far behind to the start point.
      thrust = 1;
      boost = true;
    } else if (flying) {
      // ── Manual flight
      const stick = input.joystick;
      wantYaw = -(input.yaw + input.steer.x * 1.2 + stick.x) * 1.35;
      wantPitch = -input.steer.y * 1.0;
      thrust = clamp(input.forward + Math.max(0, -stick.y) - Math.max(0, stick.y) * 0.6, -0.6, 1);
      lift = input.lift;
      boost = input.boost && thrust > 0;
    }

    // Smooth turn rates toward the requested rates (inertia on rotation).
    ship.yawRate += (wantYaw - ship.yawRate) * damp(5, dt);
    ship.pitchRate += (wantPitch - ship.pitchRate) * damp(5, dt);
    ship.yaw += ship.yawRate * dt;
    ship.pitch = clamp(ship.pitch + ship.pitchRate * dt, -MAX_PITCH, MAX_PITCH);
    // Ease pitch back toward level when not steering vertically: keeps the horizon readable.
    if (flying && !autopilotTarget && Math.abs(input.steer.y) < 0.05) ship.pitch *= 1 - damp(0.35, dt);
    ship.roll += (ship.yawRate * 0.55 - ship.roll) * damp(4, dt);
    euler.set(ship.pitch, ship.yaw, 0);
    ship.quaternion.setFromEuler(euler);

    forward.set(0, 0, -1).applyQuaternion(ship.quaternion);
    up.set(0, 1, 0);
    accel.copy(forward).multiplyScalar(thrust * (boost ? BOOST_THRUST : THRUST));
    accel.addScaledVector(up, lift * THRUST * 0.5);

    // While landed, bleed off all motion.
    const drag = landedId ? 4 : DRAG;
    ship.velocity.addScaledVector(accel, dt);
    ship.velocity.multiplyScalar(Math.exp(-drag * dt));
    ship.position.addScaledVector(ship.velocity, dt);
    if (phase === "warp" || phase === "loading" || phase === "ready") {
      ship.yaw = SHIP_START_YAW;
      ship.pitch = 0;
      ship.quaternion.setFromEuler(euler.set(0, SHIP_START_YAW, 0));
      forward.set(0, 0, -1).applyQuaternion(ship.quaternion);
      ship.position.copy(SHIP_START).addScaledVector(forward, -runtime.warp.travel * 700);
      ship.velocity.copy(forward).multiplyScalar(phase === "warp" ? 20 + runtime.warp.amount * 200 : 0);
    }

    // Collisions: push out of solid bodies and cancel the inward velocity.
    for (const body of SOLID) {
      if (body.kind === "secret" && !secretUnlocked) continue;
      bodyPosition(body, t, bodyPos);
      const minDist = body.radius + (body.kind === "sun" ? 6 : 1.8);
      away.subVectors(ship.position, bodyPos);
      const d = away.length();
      if (d < minDist && d > 1e-4) {
        away.divideScalar(d);
        ship.position.copy(bodyPos).addScaledVector(away, minDist);
        const inward = ship.velocity.dot(away);
        if (inward < 0) ship.velocity.addScaledVector(away, -inward * 1.2);
      }
    }
    // Soft boundary at the edge of the system.
    const r = ship.position.length();
    if (r > WORLD_BOUNDS) ship.velocity.addScaledVector(ship.position, (-(r - WORLD_BOUNDS) / r) * dt * 3);

    ship.speed = ship.velocity.length();
    ship.boosting = boost;
    const targetThrottle = Math.max(0, thrust) * (boost ? 1 : 0.7) + (flying ? 0.08 : 0);
    ship.throttle += (targetThrottle - ship.throttle) * damp(6, dt);

    if (shipRef.current) {
      shipRef.current.position.copy(ship.position);
      shipRef.current.quaternion.copy(ship.quaternion);
    }

    // Achievement: hold full boost for two seconds.
    boostTimer.current = boost && ship.speed > BOOST_SPEED * 0.9 ? boostTimer.current + dt : 0;
    if (boostTimer.current > 2) unlock("speed-demon");

    // Proximity check, ten times a second is plenty.
    proximityTimer.current += dt;
    if (proximityTimer.current > 0.1) {
      proximityTimer.current = 0;
      let nearest: Body | null = null;
      let best = Infinity;
      for (const body of BODIES) {
        if (body.kind === "secret" && !secretUnlocked) continue;
        const d = surfaceDistance(body, t, ship.position);
        if (d < body.approach && d < best) {
          best = d;
          nearest = body;
        }
      }
      setNearby(landedId ? null : (nearest?.id ?? null));
    }
  });

  return <Ship ref={shipRef} />;
}
