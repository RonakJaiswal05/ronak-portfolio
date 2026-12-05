/**
 * The layout of the solar system, derived from `portfolio.ts`.
 *
 * Every system that needs to know where something is (the 3D scene, the
 * radar, the autopilot, proximity checks) calls `bodyPosition` with the same
 * universe time, so they can never disagree.
 */
// Type-only: this module is imported by the store, which ships in the initial
// bundle, so it must not pull three.js in at runtime.
import type { Vector3 } from "three";
import { portfolio } from "@/content/portfolio";
import type { PlanetLook, PlanetSurface, Project } from "@/content/types";
import { hashString, seededRandom } from "./random";

export type BodyKind = "sun" | "planet" | "belt" | "comet" | "station" | "secret";

export interface Body {
  id: string;
  kind: BodyKind;
  label: string;
  /** Second line on the radar / prompt. */
  caption: string;
  /** Visual radius, used for collision and camera framing. */
  radius: number;
  /** Distance from the surface at which the "land" prompt appears. */
  approach: number;
  /** Radar / UI tint. */
  color: string;
  orbit: { radius: number; speed: number; phase: number; inclination: number; height?: number };
  project?: Project;
  look?: PlanetLook;
}

export const SUN_RADIUS = 9;
export const BELT = { radius: 90, width: 9, thickness: 3.2, speed: 0.006 };
export const COMET_ORBIT = { a: 150, e: 0.72, inclination: 0.32, node: 0.9, period: 200 };
export const WORLD_BOUNDS = 270;

const SURFACES: PlanetSurface[] = ["rocky", "gas", "ice", "lava", "ocean", "crystal"];

/** Fills in any planet fields a project left out, seeded from its slug. */
export function resolveLook(project: Project): PlanetLook {
  const rand = seededRandom(hashString(project.slug));
  const hue = Math.floor(rand() * 360);
  const fallback: PlanetLook = {
    surface: SURFACES[Math.floor(rand() * SURFACES.length)],
    palette: [`hsl(${hue} 45% 10%)`, `hsl(${hue} 50% 38%)`, `hsl(${(hue + 30) % 360} 70% 78%)`],
    atmosphere: `hsl(${hue} 80% 70%)`,
    radius: 1.6 + rand() * 1.4,
    moons: rand() > 0.6 ? 1 : 0,
    tilt: rand() * 0.5,
    rings: rand() > 0.7 ? { color: `hsl(${hue} 30% 80%)`, tilt: 0.3 } : undefined,
  };
  // A project that configures its planet opts out of random rings and moons.
  if (project.planet) return { ...fallback, rings: undefined, moons: 0, ...project.planet } as PlanetLook;
  return fallback;
}

/** Inner planets are packed tighter; the belt sits after the fourth planet. */
function planetOrbitRadius(index: number) {
  const base = 32 + index * 14;
  return index >= 4 ? base + 22 : base;
}

/** Kepler-ish angular speed so inner worlds visibly move faster. */
const angularSpeed = (r: number) => 0.05 * Math.pow(32 / r, 1.5);

function buildBodies(): Body[] {
  const bodies: Body[] = [
    {
      id: "sun",
      kind: "sun",
      label: portfolio.profile.name,
      caption: "About me",
      radius: SUN_RADIUS,
      approach: 22,
      color: "#ffb347",
      orbit: { radius: 0, speed: 0, phase: 0, inclination: 0 },
    },
  ];

  portfolio.projects.forEach((project, index) => {
    const look = resolveLook(project);
    const r = planetOrbitRadius(index);
    const rand = seededRandom(hashString(project.slug + ":orbit"));
    bodies.push({
      id: `planet:${project.slug}`,
      kind: "planet",
      label: project.name,
      caption: project.kind,
      radius: look.radius ?? 2,
      approach: (look.radius ?? 2) * 3 + 8,
      color: look.atmosphere,
      orbit: {
        radius: r,
        speed: angularSpeed(r),
        phase: rand() * Math.PI * 2,
        inclination: (rand() - 0.5) * 0.12,
      },
      project,
      look,
    });
  });

  bodies.push(
    {
      id: "belt",
      kind: "belt",
      label: "Asteroid belt",
      caption: "Skills",
      radius: BELT.thickness,
      approach: 7,
      color: "#c9b79a",
      orbit: { radius: BELT.radius, speed: BELT.speed, phase: 0, inclination: 0 },
    },
    {
      id: "comet",
      kind: "comet",
      label: "Comet",
      caption: "Experience",
      radius: 1.2,
      approach: 16,
      color: "#9fd8ff",
      orbit: { radius: COMET_ORBIT.a, speed: 0, phase: 0, inclination: COMET_ORBIT.inclination },
    },
    {
      id: "station",
      kind: "station",
      label: "Station Relay",
      caption: "Contact",
      radius: 5,
      approach: 18,
      color: "#efe6d6",
      orbit: { radius: 205, speed: 0.0035, phase: 2.2, inclination: 0, height: 10 },
    },
    {
      id: "secret",
      kind: "secret",
      label: portfolio.secret.name,
      caption: "???",
      radius: 1.4,
      approach: 12,
      color: "#ff7ad9",
      orbit: { radius: 238, speed: 0.004, phase: 4.1, inclination: 0.18 },
      look: {
        surface: "crystal",
        palette: ["#2a0830", "#b13a9a", "#ffd6f5"],
        atmosphere: "#ff7ad9",
        radius: 1.4,
        rings: { color: "#ffb8ec", tilt: 0.6 },
        tilt: 0.5,
      },
    },
  );
  return bodies;
}

export const BODIES: Body[] = buildBodies();
export const BODY_BY_ID = new Map(BODIES.map((b) => [b.id, b]));
export const PLANET_BODIES = BODIES.filter((b) => b.kind === "planet");

/** The guided tour order. The secret planet is never part of it. */
export const TOUR_ORDER: string[] = [
  "sun",
  ...PLANET_BODIES.slice(0, 4).map((b) => b.id),
  "belt",
  ...PLANET_BODIES.slice(4).map((b) => b.id),
  "comet",
  "station",
];

/** Solve Kepler's equation for the eccentric anomaly (a few Newton steps are plenty). */
function eccentricAnomaly(meanAnomaly: number, e: number) {
  let E = meanAnomaly;
  for (let i = 0; i < 5; i++) E -= (E - e * Math.sin(E) - meanAnomaly) / (1 - e * Math.cos(E));
  return E;
}

/**
 * World position of a body at universe time `t`.
 * For the belt, pass the ship position to get the nearest point on the ring.
 */
export function bodyPosition(body: Body, t: number, out: Vector3, near?: Vector3): Vector3 {
  const o = body.orbit;
  switch (body.kind) {
    case "sun":
      return out.set(0, 0, 0);
    case "belt": {
      const angle = near ? Math.atan2(near.z, near.x) : t * o.speed;
      return out.set(Math.cos(angle) * o.radius, 0, Math.sin(angle) * o.radius);
    }
    case "comet": {
      const { a, e, inclination, node, period } = COMET_ORBIT;
      const M = ((t / period) * Math.PI * 2 + 1.3) % (Math.PI * 2);
      const E = eccentricAnomaly(M, e);
      const x = a * (Math.cos(E) - e);
      const y = a * Math.sqrt(1 - e * e) * Math.sin(E);
      // Ellipse in its own plane, tilted by the inclination, then rotated around Y by the node angle.
      const px = x;
      const pz = y * Math.cos(inclination);
      const cos = Math.cos(node);
      const sin = Math.sin(node);
      return out.set(px * cos + pz * sin, y * Math.sin(inclination), -px * sin + pz * cos);
    }
    default: {
      const angle = o.phase + t * o.speed;
      return out.set(
        Math.cos(angle) * o.radius,
        Math.sin(angle) * o.radius * Math.sin(o.inclination) + (o.height ?? 0),
        Math.sin(angle) * o.radius,
      );
    }
  }
}

/** Minimal stand-in for a Vector3 so this module needs no three.js at runtime. */
const scratchXYZ = { x: 0, y: 0, z: 0 };
const scratch = {
  ...scratchXYZ,
  set(this: typeof scratchXYZ, x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  },
} as unknown as Vector3;

/** Distance from a point to a body's surface (or to the belt's band). */
export function surfaceDistance(body: Body, t: number, point: Vector3): number {
  if (body.kind === "belt") {
    const radial = Math.hypot(point.x, point.z) - BELT.radius;
    const outside = Math.max(0, Math.abs(radial) - BELT.width);
    return Math.hypot(outside, Math.max(0, Math.abs(point.y) - BELT.thickness));
  }
  const c = bodyPosition(body, t, scratch);
  return Math.hypot(c.x - point.x, c.y - point.y, c.z - point.z) - body.radius;
}
