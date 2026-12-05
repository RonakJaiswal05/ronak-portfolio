/**
 * Text labels drawn onto a 2D canvas and uploaded as a texture.
 *
 * Using the page's own web fonts this way means no font files for the 3D text
 * renderer and no DOM nodes repositioned every frame.
 */
import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";

/** Resolve a `next/font` CSS variable (e.g. `--font-mono`) to its real family name. */
export function cssFontFamily(variable: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

export interface LabelTexture {
  texture: CanvasTexture;
  /** Width / height, so the sprite can be scaled without distortion. */
  aspect: number;
}

export function makeLabelTexture(title: string, caption: string | null, accent: string): LabelTexture {
  const scale = 2;
  const display = cssFontFamily("--font-display", "sans-serif");
  const mono = cssFontFamily("--font-mono", "monospace");
  const titleFont = `600 ${30 * scale}px ${display}`;
  const captionFont = `500 ${17 * scale}px ${mono}`;

  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = titleFont;
  const titleWidth = measure.measureText(title.toUpperCase()).width;
  measure.font = captionFont;
  const captionWidth = caption ? measure.measureText(caption.toUpperCase()).width : 0;

  const pad = 18 * scale;
  const width = Math.ceil(Math.max(titleWidth, captionWidth) + pad * 2 + 14 * scale);
  const height = (caption ? 92 : 58) * scale;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // Accent tick on the left, aligned with the title's cap height.
  ctx.fillStyle = accent;
  ctx.fillRect(pad, 16 * scale, 3 * scale, 26 * scale);

  ctx.fillStyle = "rgba(239, 230, 214, 0.96)";
  ctx.font = titleFont;
  ctx.textBaseline = "top";
  ctx.letterSpacing = `${2 * scale}px`;
  ctx.fillText(title.toUpperCase(), pad + 14 * scale, 14 * scale);
  if (caption) {
    ctx.font = captionFont;
    ctx.letterSpacing = `${3 * scale}px`;
    ctx.fillStyle = "rgba(239, 230, 214, 0.6)";
    ctx.fillText(caption.toUpperCase(), pad + 14 * scale, 56 * scale);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return { texture, aspect: width / height };
}
