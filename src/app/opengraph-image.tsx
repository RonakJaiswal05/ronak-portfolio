import { ImageResponse } from "next/og";
import { portfolio } from "@/content/portfolio";

export const alt = `${portfolio.profile.name}, ${portfolio.profile.role}: a portfolio you can fly through as a solar system`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social card: the sun rising behind the name, planets on a tilted orbit. Generated at build time. */
export default function OpenGraphImage() {
  const { profile, projects } = portfolio;
  const dots = projects.slice(0, 8).map((p, i) => {
    const a = -1.25 + i * 0.36;
    const r = 250 + i * 34;
    return {
      x: 860 + Math.cos(a) * r,
      y: 330 + Math.sin(a) * r * 0.45,
      color: p.planet?.atmosphere ?? "#efe6d6",
      s: 10 + (p.planet?.radius ?? 2) * 4,
    };
  });
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background:
          "radial-gradient(circle at 78% 52%, #ffcf8a 0%, #ff8a3d 6%, rgba(255,106,42,0.35) 16%, rgba(58,29,92,0.55) 38%, #141a4a 62%, #05060b 100%)",
        color: "#efe6d6",
        fontFamily: "sans-serif",
      }}
    >
      {dots.map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: d.x,
            top: d.y,
            width: d.s,
            height: d.s,
            borderRadius: 999,
            background: d.color,
            boxShadow: `0 0 24px ${d.color}`,
          }}
        />
      ))}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 72,
          width: "100%",
        }}
      >
        <div
          style={{
            fontSize: 112,
            fontWeight: 800,
            letterSpacing: -4,
            lineHeight: 0.92,
            textTransform: "uppercase",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {profile.name.split(" ").map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div style={{ fontSize: 34, marginTop: 28, maxWidth: 720, color: "rgba(239,230,214,0.85)" }}>
          {profile.headline}
        </div>
        <div
          style={{ fontSize: 24, marginTop: 24, color: "#ffb35c" }}
        >{`${profile.role} · ${profile.location}`}</div>
      </div>
    </div>,
    size,
  );
}
