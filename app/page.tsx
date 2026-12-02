import { SiteHeader } from "@/components/glass/site-header";
import { Hero } from "@/components/glass/hero";
import { About } from "@/components/glass/about";
import { Skills } from "@/components/glass/skills";
import { ProjectsCoverflow } from "@/components/glass/projects-coverflow";
import { Timeline } from "@/components/glass/timeline";
import { Objective } from "@/components/glass/objective";
import { Contact } from "@/components/glass/contact";
import { BackToTop } from "@/components/glass/back-to-top";
import { GlassFooter } from "@/components/glass/footer";
import { Dock } from "@/components/glass/dock";
import { ScrollVars } from "@/components/glass/scroll-vars";
import { TechMarquee } from "@/components/glass/tech-marquee";
import { getCvInfo } from "@/lib/cv-file";
import { site } from "@/lib/site";
import { projects } from "@/lib/projects";
import { skillDomains } from "@/lib/skills";

/**
 * The home page, in the order a recruiter needs it: who (hero, profil), what
 * (domaines), the proof (projects, parcours), and how to get in touch.
 *
 * A server component: it reads the CV's size from disk at build time and
 * hands it to the sections that offer the download. The sections themselves
 * are client components only where they animate or hold state.
 */
export default function Home() {
  const cv = getCvInfo();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: site.url,
    inLanguage: "fr",
    mainEntity: {
      "@type": "Person",
      name: site.name,
      alternateName: site.shortName,
      url: site.url,
      image: `${site.url}/images/asaph-photo.webp`,
      email: `mailto:${site.email}`,
      jobTitle: "Étudiant en cybersécurité et intelligence artificielle",
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: `${site.school.name} (${site.school.short})`,
        address: { "@type": "PostalAddress", addressLocality: site.school.city, addressCountry: "CI" },
      },
      address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: "CI" },
      sameAs: [site.links.github, site.links.linkedin],
      knowsAbout: skillDomains.map((d) => d.title),
      subjectOf: projects.map((p) => ({
        "@type": "CreativeWork",
        name: p.title,
        url: `${site.url}/projets/${p.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Static data built from lib/site.ts; nothing user-supplied.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader cv={cv} />

      <main id="contenu" tabIndex={-1} className="relative isolate overflow-x-clip outline-none">
        <Hero />
        <TechMarquee />
        <About />
        <ProjectsCoverflow />
        <Skills />
        <Timeline />
        <Objective />
        <Contact cv={cv} />
      </main>

      <GlassFooter />
      <Dock />
      <BackToTop />
      <ScrollVars />
    </>
  );
}
