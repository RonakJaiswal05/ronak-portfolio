/**
 * Mutable per-frame state shared between the scene, the HUD and the radar.
 *
 * This deliberately lives outside React and Zustand: it changes 60 times a
 * second, and nothing should re-render because the ship moved. UI that needs
 * these values reads them inside its own animation frame loop.
 */
import { Quaternion, Vector3 } from "three";

export const SHIP_START = new Vector3(-34, 7, 150);

export const runtime = {
  /** Universe clock in seconds. Drives every orbit. */
  time: 0,
  /** Multiplier on the clock (slowed during landings so targets don't drift). */
  timeScale: 1,
  ship: {
    position: SHIP_START.clone(),
    velocity: new Vector3(),
    quaternion: new Quaternion(),
    /** 0..1, how hard the engines are firing (drives glow, trail and audio). */
    throttle: 0,
    boosting: false,
    speed: 0,
  },
  input: {
    forward: 0, // -1..1
    yaw: 0, // -1..1
    pitch: 0, // -1..1
    lift: 0, // -1..1
    boost: false,
    /** Set by the virtual joystick on touch devices. */
    joystick: { x: 0, y: 0, active: false },
  },
  /** Landing blend 0 (chase cam) → 1 (framed on target). Tweened by GSAP. */
  landing: { progress: 0 },
  /** 0..1 hyperspace intensity, tweened during the intro. */
  warp: { amount: 0 },
};

export type Runtime = typeof runtime;
