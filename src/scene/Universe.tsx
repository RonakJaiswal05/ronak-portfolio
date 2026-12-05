"use client";

import { useFrame } from "@react-three/fiber";
import { runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";
import { BODY_BY_ID, PLANET_BODIES } from "@/lib/world";
import { AsteroidBelt } from "./AsteroidBelt";
import { Comet } from "./Comet";
import { Nebula } from "./Nebula";
import { Planet } from "./Planet";
import { Starfield } from "./Starfield";
import { Station } from "./Station";
import { Sun } from "./Sun";

const secret = BODY_BY_ID.get("secret")!;

/** Everything in the solar system except the player's ship. */
export function Universe({ lite }: { lite: boolean }) {
  const secretUnlocked = useOrbit((s) => s.secretUnlocked);

  // The universe clock. Slows almost to a stop during landings so the framed
  // body doesn't drift out of shot while the visitor reads.
  useFrame((_, dt) => {
    runtime.time += Math.min(dt, 0.1) * runtime.timeScale;
  });

  return (
    <>
      <Nebula resolution={lite ? 512 : 1024} />
      <Starfield count={lite ? 3500 : 7000} />
      <ambientLight intensity={0.05} color="#7d8cff" />
      <Sun />
      {PLANET_BODIES.map((body) => (
        <Planet key={body.id} body={body} />
      ))}
      <AsteroidBelt count={lite ? 700 : 1600} />
      <Comet particles={lite ? 1200 : 2600} />
      <Station />
      {secretUnlocked && <Planet body={secret} growIn />}
    </>
  );
}

