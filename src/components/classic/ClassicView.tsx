import { portfolio } from "@/content/portfolio";
import {
  AboutContent,
  ContactContent,
  ExperienceContent,
  ProjectContent,
  SkillsContent,
} from "@/components/content/sections";
import { ActionLink } from "@/components/content/primitives";
import { ProjectPlate } from "@/components/content/ProjectPlate";
import { LaunchButton, ReasonNotice } from "./ModeControls";
import { OrbitDiagram } from "./OrbitDiagram";

const { profile, projects, sideProjects } = portfolio;

const NAV = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

function SectionTitle({ id, children, intro }: { id: string; children: React.ReactNode; intro?: string }) {
  return (
    <div className="mb-10 max-w-[60ch]">
      <h2
        id={id}
        className="font-display text-bone text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.02] font-semibold tracking-[-0.03em]"
      >
        {children}
      </h2>
      {intro && <p className="text-bone/70 mt-3 text-base [text-wrap:pretty]">{intro}</p>}
    </div>
  );
}

/**
 * The classic view: the whole portfolio as a fast, plain, accessible page.
 * It's server-rendered, so every word is real HTML for search engines, and it
 * ships no 3D code. The 3D app hides it while running but never removes it.
 */
export function ClassicView() {
  return (
    <div id="classic" className="bg-void text-bone relative min-h-dvh overflow-x-clip">
      <a
        href="#main"
        className="focus:bg-amber focus:text-void sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <a
          href="#main"
          translate="no"
          className="font-display text-sm font-semibold tracking-[0.08em] uppercase"
        >
          {profile.name}
        </a>
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="text-bone/70 flex gap-6 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="hover:text-bone transition-colors">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <LaunchButton />
      </header>

      <main id="main">
        {/* Hero: name, what I do, how to reach me, and the map of the 3D system. */}
        <section
          aria-labelledby="classic-title"
          className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-8 lg:pt-16"
        >
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <h1
                id="classic-title"
                translate="no"
                tabIndex={-1}
                className="font-display text-[clamp(2.75rem,8vw,6rem)] leading-[0.92] font-semibold tracking-[-0.035em] uppercase focus:outline-none"
              >
                {profile.name.split(" ").map((w) => (
                  <span key={w} className="block">
                    {w}
                  </span>
                ))}
              </h1>
              <p className="text-bone/85 mt-6 max-w-[34ch] text-lg leading-snug [text-wrap:balance] sm:text-xl">
                {profile.headline}
              </p>
              <p className="text-bone/60 mt-3 text-sm">
                {profile.role} · {profile.location}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ActionLink variant="primary" href="#work">
                  See the work
                </ActionLink>
                <ActionLink href={`mailto:${profile.email}`}>Email me</ActionLink>
                <ActionLink href={profile.resumeUrl} external>
                  Résumé
                </ActionLink>
              </div>
              <div className="mt-8 max-w-xl">
                <ReasonNotice />
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[520px]">
              <OrbitDiagram />
              <div className="absolute right-0 bottom-2 left-0 flex justify-center">
                <LaunchButton>Fly through it in 3D</LaunchButton>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="work" className="border-bone/10 border-t">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <SectionTitle
              id="work"
              intro="Shopify stores and custom websites built for real brands, from jewellery and fashion to manufacturing and a Mumbai NGO."
            >
              Selected work
            </SectionTitle>
            <ol className="space-y-20">
              {projects.map((project, i) => (
                <li key={project.slug} className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
                  <div className={i % 2 ? "lg:order-2" : undefined}>
                    <ProjectPlate project={project} />
                  </div>
                  <ProjectContent project={project} as="h3" plate={false} />
                </li>
              ))}
            </ol>

            <div className="mt-24">
              <h3 className="text-bone text-lg font-semibold">More work</h3>
              <ul className="border-bone/10 mt-6 grid gap-x-10 gap-y-8 border-t pt-8 sm:grid-cols-2 lg:grid-cols-3">
                {sideProjects.map((p) => (
                  <li key={p.name}>
                    <p className="text-bone font-medium">
                      {p.url ? (
                        <a href={p.url} className="link" target="_blank" rel="noopener noreferrer">
                          {p.name}
                        </a>
                      ) : (
                        p.name
                      )}
                    </p>
                    <p className="text-bone/55 mt-0.5 font-mono text-xs">
                      {p.kind} · {p.tech.join(", ")}
                    </p>
                    <p className="text-bone/75 mt-2 text-sm leading-relaxed">{p.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="about" className="border-bone/10 border-t">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.6fr]">
            <SectionTitle id="about">About</SectionTitle>
            <AboutContent as="h3" showName={false} />
          </div>
        </section>

        <section aria-labelledby="skills" className="border-bone/10 border-t">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.6fr]">
            <SectionTitle id="skills" intro="In the 3D view these are the asteroid belt.">
              Skills
            </SectionTitle>
            <SkillsContent as="h3" showTitle={false} />
          </div>
        </section>

        <section aria-labelledby="experience" className="border-bone/10 border-t">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.6fr]">
            <SectionTitle id="experience">Experience</SectionTitle>
            <ExperienceContent as="h3" showTitle={false} />
          </div>
        </section>

        <section
          aria-labelledby="contact"
          className="border-bone/10 border-t bg-[linear-gradient(180deg,transparent,rgb(20_26_74/0.35))]"
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.6fr]">
            <SectionTitle
              id="contact"
              intro="Building a store, fixing one that doesn’t convert, or hiring? I reply within a day or two."
            >
              Let’s build something that sells
            </SectionTitle>
            <ContactContent as="h3" showTitle={false} />
          </div>
        </section>
      </main>

      <footer className="border-bone/10 border-t">
        <div className="text-bone/55 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm sm:px-8">
          <p>© {profile.name}. Built by hand with Next.js and three.js, every planet procedural.</p>
          <LaunchButton>Launch the solar system</LaunchButton>
        </div>
      </footer>
    </div>
  );
}
