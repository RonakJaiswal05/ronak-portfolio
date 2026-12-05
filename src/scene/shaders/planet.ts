/**
 * Procedural planet surfaces.
 *
 * Every planet is a unit sphere scaled to its radius. The fragment shader works
 * in object space (`vObj` is the point on the unit sphere), so patterns rotate
 * with the planet. The sun and camera are passed in object space too
 * (`uSunObj`, `uCamObj`), updated each frame on the CPU, which keeps the
 * lighting maths simple and avoids per-vertex matrix inversions.
 *
 * Each surface type is compiled as its own program through a `#define`, so a
 * planet only pays for the branch it uses. A surface defines two functions:
 *   - `height(p)`: scalar height used for bump-mapped normals
 *   - `shade(p, h, out Surface)`: albedo, emission and specular response
 */
import type { PlanetSurface } from "@/content/types";
import { NOISE_GLSL } from "./noise";

export const PLANET_VERTEX = /* glsl */ `
varying vec3 vObj;
void main() {
  vObj = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SURFACES: Record<PlanetSurface, string> = {
  // Cratered stone: fbm terrain plus Voronoi craters, masked so they cluster.
  rocky: /* glsl */ `
    float height(vec3 p) {
      float h = fbm(p * 2.2 + uSeed) * 0.5 + 0.5;
      vec3 v = voronoi(p * 5.0 + uSeed);
      float bowl = smoothstep(0.0, 0.42, v.x) - 1.0;           // dips to -1 at crater centre
      float rim = smoothstep(0.3, 0.42, v.x) * (1.0 - smoothstep(0.42, 0.55, v.x));
      float mask = smoothstep(-0.1, 0.4, snoise(p * 1.3 + uSeed * 2.0));
      return h + (bowl * 0.22 + rim * 0.1) * mask;
    }
    void shade(vec3 p, float h, inout Surface s) {
      float grit = fbm3(p * 14.0 + uSeed) * 0.5 + 0.5;
      s.albedo = ramp(h * 0.85 + grit * 0.15);
      s.spec = 0.05; s.shininess = 8.0; s.bump = 0.9;
    }
  `,
  // Banded gas giant: latitude stripes, domain-warped and sheared by
  // differential rotation, with one long-lived storm.
  gas: /* glsl */ `
    float height(vec3 p) { return 0.0; }
    void shade(vec3 p, float h, inout Surface s) {
      float lat = p.y;
      float shear = uTime * 0.012 * sin(lat * 9.0 + uSeed);
      float c = cos(shear), sn = sin(shear);
      vec3 q = vec3(c * p.x - sn * p.z, p.y, sn * p.x + c * p.z);
      float warp = fbm(q * vec3(2.0, 5.0, 2.0) + uSeed);
      float bands = sin((lat + warp * 0.12) * 15.0 + uSeed) * 0.5 + 0.5;
      float fine = fbm3(vec3(q.x * 3.0, lat * 46.0 + warp * 2.0, q.z * 3.0)) * 0.5 + 0.5;
      float t = mix(bands, fine, 0.4);
      vec3 stormCentre = normalize(vec3(0.7, -0.32, 0.62));
      float d = distance(normalize(q), stormCentre);
      float storm = smoothstep(0.28, 0.0, d);
      float swirl = sin(d * 60.0 - uTime * 0.4 + warp * 6.0) * 0.5 + 0.5;
      t = mix(t, 0.75 + swirl * 0.25, storm * 0.85);
      s.albedo = ramp(t);
      s.spec = 0.08; s.shininess = 12.0; s.bump = 0.0;
    }
  `,
  // Frozen crust: soft rolling fbm with a network of ridged cracks.
  ice: /* glsl */ `
    float cracks(vec3 p) { return smoothstep(0.74, 0.93, ridged(p * 3.2 + uSeed)); }
    float height(vec3 p) { return fbm3(p * 3.0 + uSeed) * 0.25 - cracks(p) * 0.12; }
    void shade(vec3 p, float h, inout Surface s) {
      float frost = fbm(p * 5.0 + uSeed) * 0.5 + 0.5;
      float polar = smoothstep(0.55, 0.95, abs(p.y));
      s.albedo = ramp(0.45 + frost * 0.4 + polar * 0.3);
      s.albedo = mix(s.albedo, mix(uColorA, vec3(0.35, 0.6, 0.9), 0.5), cracks(p) * 0.8);
      s.spec = 0.55; s.shininess = 48.0; s.bump = 0.35;
    }
  `,
  // Dark basalt crust split by glowing cracks; emission pulses slowly so the
  // planet looks alive in the bloom pass.
  lava: /* glsl */ `
    float cracks(vec3 p) { return smoothstep(0.76, 0.97, ridged(p * 2.6 + uSeed)); }
    float height(vec3 p) { return (fbm(p * 2.5 + uSeed) * 0.5 + 0.5) * 0.4 - cracks(p) * 0.3; }
    void shade(vec3 p, float h, inout Surface s) {
      float k = cracks(p);
      float crust = fbm3(p * 9.0 + uSeed) * 0.5 + 0.5;
      s.albedo = mix(uColorA, uColorB, crust * 0.7) * (1.0 - k);
      float pulse = 0.7 + 0.3 * sin(uTime * 1.1 + fbm3(p * 3.0) * 7.0);
      s.emissive = uColorC * (k * k * 4.0 * pulse) + uColorC * 0.02;
      s.spec = 0.15; s.shininess = 20.0; s.bump = 0.8;
    }
  `,
  // Water world: an fbm threshold carves continents; seas get a sun glint and
  // the night side shows scattered settlement lights on land.
  ocean: /* glsl */ `
    float landNoise(vec3 p) { return fbm(p * 1.7 + uSeed); }
    float height(vec3 p) { float n = landNoise(p); return smoothstep(0.03, 0.12, n) * (0.2 + n * 0.5); }
    void shade(vec3 p, float h, inout Surface s) {
      float n = landNoise(p);
      float land = smoothstep(0.03, 0.08, n);
      vec3 sea = mix(uColorA, uColorB, smoothstep(-0.35, 0.05, n));
      vec3 ground = mix(uColorC * 0.42, uColorC, fbm3(p * 7.0 + uSeed) * 0.5 + 0.5);
      ground = mix(ground, vec3(0.18, 0.32, 0.16), smoothstep(0.1, 0.35, n) * 0.5);
      float ice = smoothstep(0.78, 0.9, abs(p.y) + n * 0.15);
      s.albedo = mix(mix(sea, ground, land), vec3(0.92, 0.95, 1.0), ice);
      vec3 v = voronoi(p * 38.0 + uSeed);
      float lights = land * (1.0 - ice) * smoothstep(0.18, 0.0, v.x) * step(0.6, v.z);
      s.nightGlow = vec3(1.0, 0.72, 0.38) * lights * 2.5;
      s.spec = (1.0 - land) * 0.9; s.shininess = 60.0; s.bump = 0.45;
    }
  `,
  // Faceted crystal: each Voronoi cell gets its own tilted normal and tint;
  // the cell borders glow.
  crystal: /* glsl */ `
    float height(vec3 p) { return 0.0; }
    void shade(vec3 p, float h, inout Surface s) {
      vec3 v = voronoi(p * 4.2 + uSeed);
      float edge = 1.0 - smoothstep(0.0, 0.05, v.y - v.x);
      s.albedo = ramp(0.15 + v.z * 0.7);
      s.facet = (hash33(vec3(v.z * 91.7, v.z * 13.1, v.z * 47.3)) - 0.5) * 0.9;
      s.emissive = uColorC * edge * 1.6;
      s.spec = 0.9; s.shininess = 90.0; s.bump = 0.0; s.iridescence = 0.35;
    }
  `,
};

const PLANET_FRAGMENT_BODY = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uAtmo;
uniform vec3 uSunObj;
uniform vec3 uCamObj;
uniform vec3 uSunColor;
uniform float uTime;
uniform float uSeed;
varying vec3 vObj;

struct Surface {
  vec3 albedo;
  vec3 emissive;
  vec3 nightGlow;
  vec3 facet;
  float spec;
  float shininess;
  float bump;
  float iridescence;
};

// Three-stop colour ramp: dark → mid → light.
vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0);
  return t < 0.5 ? mix(uColorA, uColorB, t * 2.0) : mix(uColorB, uColorC, (t - 0.5) * 2.0);
}
`;

const PLANET_FRAGMENT_MAIN = /* glsl */ `
// Bump mapping by forward differences along a tangent frame on the sphere.
vec3 bumpNormal(vec3 p, float h0, float strength) {
  if (strength <= 0.0) return p;
  float e = 0.003;
  vec3 t = normalize(cross(abs(p.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), p));
  vec3 b = cross(p, t);
  float ht = height(normalize(p + t * e));
  float hb = height(normalize(p + b * e));
  vec3 grad = t * (ht - h0) / e + b * (hb - h0) / e;
  return normalize(p - strength * 0.12 * grad);
}

void main() {
  vec3 p = normalize(vObj);
  Surface s = Surface(vec3(0.5), vec3(0.0), vec3(0.0), vec3(0.0), 0.0, 16.0, 0.0, 0.0);
  float h = height(p);
  shade(p, h, s);

  vec3 N = normalize(bumpNormal(p, h, s.bump) + s.facet);
  vec3 L = normalize(uSunObj - p);
  vec3 V = normalize(uCamObj - p);
  float geoLight = dot(p, L);

  // Soft terminator: light wraps slightly past 90° like a thin atmosphere.
  float diffuse = smoothstep(-0.1, 1.0, dot(N, L)) * smoothstep(-0.25, 0.05, geoLight);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), s.shininess) * s.spec * smoothstep(0.0, 0.2, geoLight);
  float fresnel = pow(1.0 - max(dot(p, V), 0.0), 3.0);

  // Thin iridescent sheen for crystal worlds: hue rotates with viewing angle.
  vec3 sheen = 0.5 + 0.5 * cos(6.2831 * (fresnel + vec3(0.0, 0.33, 0.67)));
  vec3 albedo = s.albedo + sheen * s.iridescence * fresnel;

  vec3 color = albedo * (diffuse * uSunColor + 0.012);
  color += spec * uSunColor;
  color += s.emissive;
  color += s.nightGlow * smoothstep(0.05, -0.2, geoLight);
  // Atmospheric rim on the lit side, plus a warm scattering band at the terminator.
  float dayRim = smoothstep(-0.35, 0.6, geoLight);
  color += uAtmo * fresnel * (0.12 + 0.9 * dayRim);
  float band = smoothstep(-0.2, 0.05, geoLight) * (1.0 - smoothstep(0.05, 0.35, geoLight));
  color += uAtmo * band * 0.08;

  gl_FragColor = vec4(color, 1.0);
}
`;

export function planetFragment(surface: PlanetSurface) {
  return [PLANET_FRAGMENT_BODY, NOISE_GLSL, SURFACES[surface], PLANET_FRAGMENT_MAIN].join("\n");
}

/** Fresnel halo rendered on a slightly larger back-facing shell. */
export const ATMOSPHERE_VERTEX = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const ATMOSPHERE_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uCenter;
uniform vec3 uSunPos;
uniform float uIntensity;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vec3 V = normalize(cameraPosition - vWorld);
  // On the back face, |N·V| is ~0.5 at the planet's limb and 0 at the shell's
  // edge, so this fades the glow outward from the surface.
  float limb = smoothstep(0.05, 0.52, abs(dot(vNormalW, V)));
  float glow = pow(limb, 5.0);
  vec3 L = normalize(uSunPos - uCenter);
  float lit = smoothstep(-0.45, 0.6, dot(normalize(vWorld - uCenter), L));
  gl_FragColor = vec4(uColor * glow * (0.03 + lit) * uIntensity * 0.7, 1.0);
}
`;

/** Drifting cloud shell for ocean worlds. */
export const CLOUD_FRAGMENT = /* glsl */ `
uniform vec3 uSunObj;
uniform float uTime;
uniform float uSeed;
varying vec3 vObj;
${NOISE_GLSL}
void main() {
  vec3 p = normalize(vObj);
  float n = fbm(p * 2.6 + vec3(uTime * 0.01, 0.0, uSeed) + fbm3(p * 4.0 + uTime * 0.005) * 0.6);
  float alpha = smoothstep(0.05, 0.45, n) * 0.85;
  float light = smoothstep(-0.15, 0.6, dot(p, normalize(uSunObj - p)));
  gl_FragColor = vec4(vec3(1.0, 0.98, 0.95) * (0.02 + light * 1.1), alpha * (0.15 + light * 0.85));
}
`;

/**
 * Planetary rings. Radius drives a 1D band pattern; a ray-sphere test darkens
 * the part of the ring that sits in the planet's shadow.
 */
export const RING_VERTEX = /* glsl */ `
varying vec3 vLocal;
varying vec3 vWorld;
void main() {
  vLocal = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const RING_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uCenter;
uniform vec3 uSunPos;
uniform float uPlanetRadius;
uniform float uInner;
uniform float uOuter;
uniform float uSeed;
varying vec3 vLocal;
varying vec3 vWorld;
${NOISE_GLSL}
void main() {
  float r = length(vLocal.xy);
  float t = (r - uInner) / (uOuter - uInner);
  float bands = snoise(vec3(t * 18.0, uSeed, 0.0)) * 0.5 + 0.5;
  bands = mix(bands, snoise(vec3(t * 70.0, uSeed, 3.0)) * 0.5 + 0.5, 0.4);
  float gap = smoothstep(0.52, 0.55, t) * (1.0 - smoothstep(0.58, 0.61, t));
  float edge = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.88, 1.0, t));
  float alpha = edge * (0.25 + bands * 0.6) * (1.0 - gap * 0.85);

  // Is this point in the planet's shadow? Cast a ray toward the sun.
  vec3 toSun = normalize(uSunPos - vWorld);
  vec3 oc = uCenter - vWorld;
  float along = dot(oc, toSun);
  float miss = length(oc - toSun * along);
  float shadow = along > 0.0 ? smoothstep(uPlanetRadius * 0.92, uPlanetRadius * 1.05, miss) : 1.0;

  vec3 color = uColor * (0.85 + bands * 0.4) * (0.06 + shadow * 1.1);
  gl_FragColor = vec4(color, alpha);
}
`;
