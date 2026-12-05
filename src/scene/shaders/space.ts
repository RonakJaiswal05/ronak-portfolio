/** Shaders for the sun, the starfield and the nebula backdrop. */
import { NOISE_GLSL } from "./noise";

/**
 * Sun surface. Domain-warped fbm makes slow plasma currents; a fine Voronoi
 * layer adds granulation (convection cells). Output is pushed well above 1.0
 * so the bloom pass catches it, and limb darkening keeps it from reading as a
 * flat disc.
 */
export const SUN_VERTEX = /* glsl */ `
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vObj = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const SUN_FRAGMENT = /* glsl */ `
uniform float uTime;
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
${NOISE_GLSL}
void main() {
  vec3 p = normalize(vObj);
  float t = uTime;
  // Warp the lookup with three independent noise fields: currents that fold over each other.
  vec3 warp = vec3(fbm3(p * 2.5 + t * 0.04), fbm3(p * 2.5 + 5.2 - t * 0.035), fbm3(p * 2.5 + 9.1 + t * 0.03));
  float plasma = fbm(p * 3.5 + warp * 1.6 + t * 0.015) * 0.5 + 0.5;
  vec3 cells = voronoi(p * 22.0 + warp * 0.8 + t * 0.02);
  float granules = smoothstep(0.0, 0.5, cells.y - cells.x);
  float heat = clamp(plasma * 0.85 + granules * 0.22, 0.0, 1.0);

  vec3 color = mix(vec3(1.0, 0.26, 0.04), vec3(1.0, 0.62, 0.2), smoothstep(0.2, 0.7, heat));
  color = mix(color, vec3(1.0, 0.93, 0.75), smoothstep(0.7, 1.0, heat));

  float mu = max(dot(normalize(vNormalW), normalize(cameraPosition - vWorld)), 0.0);
  color *= 0.35 + 0.65 * pow(mu, 0.45);
  gl_FragColor = vec4(color * 3.4, 1.0);
}
`;

/**
 * Corona: a camera-facing quad around the sun. Radial falloff for the glow and
 * noise sampled around the circle (not by raw angle, which would seam) for
 * slow-moving streamers.
 */
export const CORONA_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const CORONA_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uCore;
varying vec2 vUv;
${NOISE_GLSL}
void main() {
  vec2 c = vUv * 2.0 - 1.0;
  float r = length(c);
  float d = clamp((r - uCore) / (1.0 - uCore), 0.0, 1.0);
  vec2 dir = c / max(r, 1e-4);
  float streamers = snoise(vec3(dir * 2.4, uTime * 0.05)) * 0.5 + 0.5;
  streamers = pow(streamers, 3.0) * pow(1.0 - d, 2.5);
  float fine = pow(snoise(vec3(dir * 9.0, uTime * 0.08 + d * 2.0)) * 0.5 + 0.5, 4.0) * pow(1.0 - d, 4.0);
  float glow = pow(1.0 - d, 9.0) * 1.6 + pow(1.0 - d, 3.0) * 0.22 + pow(1.0 - d, 1.4) * 0.05;
  vec3 color = vec3(1.0, 0.5, 0.18) * glow + vec3(1.0, 0.7, 0.35) * (streamers * 0.9 + fine * 0.6);
  float fadeEdge = 1.0 - smoothstep(0.9, 1.0, r);
  gl_FragColor = vec4(color * fadeEdge, 1.0);
}
`;

/** Twinkling stars rendered as soft Gaussian points with additive blending. */
export const STAR_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uWarp;
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
varying vec3 vColor;
varying float vTwinkle;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  // Each star twinkles at its own rate and phase.
  float twinkle = 0.62 + 0.38 * sin(uTime * (0.4 + aPhase * 2.2) + aPhase * 61.0);
  vTwinkle = twinkle;
  vColor = aColor;
  gl_PointSize = aSize * uPixelRatio * (0.85 + 0.3 * twinkle) * (1.0 + uWarp * 1.5);
}
`;

export const STAR_FRAGMENT = /* glsl */ `
uniform float uBrightness;
varying vec3 vColor;
varying float vTwinkle;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d2 = dot(c, c);
  float core = exp(-d2 * 60.0);
  float halo = exp(-d2 * 9.0) * 0.12;
  float a = (core + halo) * vTwinkle * uBrightness;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vColor * a, 1.0);
}
`;

/**
 * Nebula backdrop, rendered once into a cube map at startup (see Nebula.tsx).
 * A galactic band, domain-warped emission clouds in ultramarine and violet,
 * warm knots of ionised gas and dark dust lanes cutting through.
 */
export const NEBULA_VERTEX = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const NEBULA_FRAGMENT = /* glsl */ `
varying vec3 vDir;
${NOISE_GLSL}
void main() {
  vec3 d = normalize(vDir);
  // Tilt the galactic plane so it crosses the sky diagonally.
  vec3 g = vec3(d.x, d.y * 0.86 - d.x * 0.5, d.z);
  float wobble = snoise(d * 1.2) * 0.35;
  float band = exp(-pow(g.y * 2.6 + wobble, 2.0));
  float halo = exp(-pow(g.y * 1.1 + wobble, 2.0));

  // Domain-warped fbm: soft, large-scale gas.
  vec3 q = d * 1.25;
  vec3 w = vec3(fbm3(q + 1.3), fbm3(q + 7.1), fbm3(q + 4.4));
  float gas = fbm(q * 1.6 + w * 1.4) * 0.5 + 0.5;
  gas = smoothstep(0.35, 0.95, gas);
  // Ridged noise gives thin bright filaments inside the gas.
  float filaments = pow(ridged(q * 2.4 + w * 2.0), 3.0) * 0.6;

  float hue = smoothstep(-0.5, 0.5, fbm3(d * 1.8 + 4.0));
  vec3 color = mix(vec3(0.05, 0.08, 0.32), vec3(0.28, 0.08, 0.36), hue);
  vec3 warm = vec3(1.0, 0.45, 0.18) * pow(max(fbm3(d * 3.0 + 2.0), 0.0), 2.0) * 0.8;

  // Dark dust lanes along the core of the band.
  float dust = smoothstep(0.1, 0.6, fbm(d * 3.2 + 7.0)) * band;

  vec3 nebula = (color * (gas + filaments) + warm * gas) * (0.12 + halo * 0.9);
  nebula *= 1.0 - dust * 0.8;
  // Unresolved star haze along the band.
  nebula += vec3(0.6, 0.62, 0.8) * band * 0.05 * (fbm3(d * 26.0) * 0.5 + 0.6) * (1.0 - dust);
  gl_FragColor = vec4(nebula * 0.42, 1.0);
}
`;
