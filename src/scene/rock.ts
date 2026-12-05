import { IcosahedronGeometry } from "three";
import { hashString, seededRandom } from "@/lib/random";

/**
 * A lumpy rock: an icosphere whose vertices are pushed in or out by a hash of
 * their position. Hashing by position (rather than by index) matters: the
 * icosphere has duplicated vertices along seams, and they must move together
 * or the mesh tears open.
 */
export function makeRockGeometry(seed: number, detail = 1, roughness = 0.35) {
  const geometry = new IcosahedronGeometry(1, detail);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    const rand = seededRandom(hashString(key) ^ seed);
    const k = 1 + (rand() - 0.5) * roughness * 2;
    pos.setXYZ(i, x * k, y * k * 0.85, z * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}
