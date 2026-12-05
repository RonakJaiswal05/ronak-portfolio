"use client";

import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { Vector2 } from "three";

const CA_OFFSET = new Vector2(0.0007, 0.0005);

/**
 * The "film" look. Bloom carries the sun and emissive cracks; ACES tone
 * mapping then compresses the HDR range; chromatic aberration (radial, tiny),
 * grain and vignette act on the display-range image like a real lens and film.
 */
export function Effects({ quality }: { quality: "high" | "low" }) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        mipmapBlur
        intensity={quality === "high" ? 1.05 : 0.8}
        luminanceThreshold={0.82}
        luminanceSmoothing={0.25}
        radius={0.78}
        levels={quality === "high" ? 8 : 5}
      />
      {/* Tone map before the lens effects so grain and fringing work on display-range colour. */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <ChromaticAberration
        offset={CA_OFFSET}
        radialModulation
        modulationOffset={0.35}
        blendFunction={BlendFunction.NORMAL}
      />
      <Noise opacity={0.045} blendFunction={BlendFunction.OVERLAY} />
      <Vignette offset={0.28} darkness={0.62} />
    </EffectComposer>
  );
}
