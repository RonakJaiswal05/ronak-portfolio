/**
 * Mutable per-frame state shared between the scene, the HUD and the radar.
 *
 * This deliberately lives outside React and Zustand: it changes 60 times a
 * second, and nothing should re-render because the ship moved. UI that needs
 * these values reads them inside its own animation frame loop.
 */
import { Quaternion, Vector3 } from "three";

/** Starting point: just below the orbital plane, inside the belt, the sun ahead and to the right. */
export const SHIP_START = new Vector3(-22, -10, 63);
export const SHIP_START_YAW = 0;

export const MAX_SPEED = 30;
export const BOOST_SPEED = 68;

export const runtime = {
  /** Universe clock in seconds. Drives every orbit. */
  time: 0,
  /** Multiplier on the clock (slowed during landings so targets don't drift). */
  timeScale: 1,
  ship: {
    position: SHIP_START.clone(),
    velocity: new Vector3(),
    quaternion: new Quaternion(),
    yaw: SHIP_START_YAW,
    pitch: 0,
    /** Visual bank angle, derived from turn rate. */
    roll: 0,
    yawRate: 0,
    pitchRate: 0,
    /** 0..1, how hard the engines are firing (drives glow, trail and audio). */
    throttle: 0,
    boosting: false,
    speed: 0,
    /** Extra roll for the barrel-roll easter egg, tweened by GSAP. */
    trick: { roll: 0 },
  },
  input: {
    forward: 0, // -1..1
    yaw: 0, // -1..1
    pitch: 0, // -1..1
    lift: 0, // -1..1
    boost: false,
    /** Pointer-drag steering, -1..1 on each axis. */
    steer: { x: 0, y: 0 },
    /** Virtual joystick on touch devices. */
    joystick: { x: 0, y: 0 },
  },
  landing: {
    /** 0 (chase cam) → 1 (framed on target). Tweened by GSAP. */
    progress: 0,
    /** The point the camera frames; for the belt it's the spot nearest the ship. */
    anchor: new Vector3(),
    targetId: null as string | null,
  },
  /** 0..1 hyperspace intensity, tweened during the intro. */
  warp: { amount: 0, travel: 0 },
  /** Camera position, mirrored here so HTML overlays can project into the scene. */
  camera: { position: new Vector3(), fovBoost: 0 },
};

export type Runtime = typeof runtime;
