/**
 * Starts downloading the 3D chunk without mounting it. Called on intent
 * (hovering, focusing or touching Engage) so the scene is usually already
 * downloaded by the time the click lands. Safe to call repeatedly.
 */
let pending: Promise<unknown> | null = null;

export function preloadOrbit() {
  pending ??= import("@/ui/OrbitApp").catch(() => {
    pending = null;
  });
  return pending;
}
