import { ClassicView } from "@/components/classic/ClassicView";
import { ExperienceGate } from "@/components/ExperienceGate";
import { portfolio } from "@/content/portfolio";

const { profile, projects } = portfolio;

/** Structured data so search engines understand who this page is about. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    description: profile.headline,
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressCountry: "IN" },
    url: profile.siteUrl,
    sameAs: profile.links.map((l) => l.href),
    knowsAbout: portfolio.skillGroups.flatMap((g) => g.skills),
  },
  hasPart: projects
    .filter((p) => p.liveUrl)
    .map((p) => ({ "@type": "CreativeWork", name: p.name, description: p.tagline, url: p.liveUrl })),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ClassicView />
      <ExperienceGate />
    </>
  );
}
