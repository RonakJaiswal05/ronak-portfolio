/**
 * Shared GLSL noise, injected into the shaders that need it.
 *
 * - `snoise`: 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT licence).
 * - `fbm`: fractal Brownian motion, several octaves of simplex at rising
 *   frequency and falling amplitude. The building block of every surface.
 * - `ridged`: 1 - |noise|, which turns smooth noise into sharp crests. Used for
 *   cracks in lava and ice.
 * - `voronoi`: distance to the nearest two cell points (F1, F2). F1 gives
 *   craters and cells, F2 - F1 gives crisp facet edges for crystal worlds.
 *
 * Loop bounds include `uLoopGuard`, a uniform that is never set and so is
 * always 0. The bound is then unknown at compile time, so the driver keeps a
 * real loop instead of unrolling it. Unrolled, every octave inlines a full
 * copy of simplex noise, and on Windows (ANGLE → Direct3D) that made each
 * planet shader take over a second to compile, freezing the page on load.
 * At run time the difference is negligible.
 */
export const NOISE_GLSL = /* glsl */ `
uniform highp int uLoopGuard;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// Five octaves; each doubles frequency and halves amplitude. Output ~[-1, 1].
float fbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5 + uLoopGuard; i++) {
    sum += amp * snoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 4.1);
    amp *= 0.5;
  }
  return sum;
}

// Cheaper three-octave version for secondary detail.
float fbm3(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 3 + uLoopGuard; i++) {
    sum += amp * snoise(p);
    p = p * 2.07 + vec3(3.1, 1.3, 7.7);
    amp *= 0.5;
  }
  return sum;
}

// Ridged multifractal: sharp bright crests where the noise crosses zero.
float ridged(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4 + uLoopGuard; i++) {
    float n = 1.0 - abs(snoise(p));
    sum += amp * n * n;
    p *= 2.1;
    amp *= 0.5;
  }
  return sum;
}

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

// Returns (F1, F2, cellId) for 3D cellular noise.
vec3 voronoi(vec3 p) {
  vec3 b = floor(p);
  vec3 f = fract(p);
  float d1 = 8.0;
  float d2 = 8.0;
  float id = 0.0;
  for (int k = -1; k <= 1 + uLoopGuard; k++)
  for (int j = -1; j <= 1 + uLoopGuard; j++)
  for (int i = -1; i <= 1 + uLoopGuard; i++) {
    vec3 g = vec3(float(i), float(j), float(k));
    vec3 o = hash33(b + g);
    vec3 r = g + o - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = dot(b + g, vec3(7.0, 157.0, 113.0)); }
    else if (d < d2) { d2 = d; }
  }
  return vec3(sqrt(d1), sqrt(d2), fract(sin(id) * 43758.5453));
}
`;
