/**
 * Types for everything in `portfolio.ts`.
 *
 * The 3D scene and the classic view both read from the same data, so a field
 * added here shows up in both places. Visual fields (`planet`) are optional:
 * leave them out and the scene derives a look from the project's slug.
 */

/** Shader families a planet can use. Each maps to a branch in the planet shader. */
export type PlanetSurface =
  | "rocky" // cratered stone, warm dust
  | "gas" // banded gas giant with storms
  | "ice" // pale, smooth, frosted crust
  | "lava" // dark crust with glowing cracks
  | "ocean" // water world with continents and clouds
  | "crystal"; // faceted, iridescent shards

export interface PlanetLook {
  surface: PlanetSurface;
  /** Three colours from dark to light, used by the shader as a ramp. */
  palette: [string, string, string];
  /** Atmosphere rim glow colour. */
  atmosphere: string;
  /** World-space radius. Roughly 1.2 (small) to 3.2 (giant). */
  radius?: number;
  rings?: { color: string; tilt?: number };
  moons?: number;
  /** Axial tilt in radians. */
  tilt?: number;
}

export interface Project {
  /** URL-safe id, also seeds the procedural look. Must be unique. */
  slug: string;
  name: string;
  /** One line, shown on the radar label and the classic-view card. */
  tagline: string;
  kind: "Shopify store" | "Custom website" | "Web app";
  client: string;
  year: string;
  /** What I did, in two or three short paragraphs. */
  summary: string[];
  highlights: string[];
  tech: string[];
  liveUrl?: string;
  githubUrl?: string;
  planet?: Partial<PlanetLook>;
}

/** Smaller work listed in the classic view and the Projects panel, not given a planet. */
export interface SideProject {
  name: string;
  kind: string;
  description: string;
  tech: string[];
  url?: string;
}

export interface SkillGroup {
  name: string;
  /** Tints this group's asteroids and badges. */
  color: string;
  skills: string[];
}

export interface Role {
  title: string;
  company: string;
  start: string;
  end: string;
  location?: string;
  points: string[];
}

export interface Education {
  degree: string;
  school: string;
  detail?: string;
}

export interface Profile {
  name: string;
  /** Short title, used in the hero and metadata. */
  role: string;
  /** Longer positioning line. */
  headline: string;
  location: string;
  /** About-me paragraphs, first person. */
  bio: string[];
  stats: { value: string; label: string }[];
  email: string;
  phone?: string;
  /** Phone is in the content but only rendered when this is true. */
  showPhone: boolean;
  links: { label: string; href: string }[];
  resumeUrl: string;
  /** Production URL, used for metadata, sitemap and Open Graph. */
  siteUrl: string;
}

export interface SecretPlanet {
  name: string;
  title: string;
  fact: string;
}

export interface Portfolio {
  profile: Profile;
  projects: Project[];
  sideProjects: SideProject[];
  skillGroups: SkillGroup[];
  experience: Role[];
  education: Education[];
  certifications: string[];
  secret: SecretPlanet;
}
