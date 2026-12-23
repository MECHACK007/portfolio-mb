import { Fragment, type ReactNode } from "react";
import AboutSection from "@/app/components/sections/AboutSection";
import CertificationsBadges from "@/app/components/sections/CertificationsBadges";
import FinalCTA from "@/app/components/sections/FinalCTA";
import Hero from "@/app/components/sections/Hero";
import MarqueeBand from "@/app/components/sections/MarqueeBand";
import ProjectsCarousel from "@/app/components/sections/ProjectsCarousel";
import SkillsCircuit from "@/app/components/sections/SkillsCircuit";
import StatsCounter from "@/app/components/sections/StatsCounter";
import TechStackTerminal from "@/app/components/sections/TechStackTerminal";
import TestimonialsBook from "@/app/components/sections/TestimonialsBook";
import { getSite } from "@/app/lib/content";
import type { HomeSection } from "@/app/lib/content/schema";
import { getPublishedReviews } from "@/app/lib/reviews";
import type { SectionProps } from "@/app/lib/text";

export const revalidate = 3600;

export default async function Home() {
  const [site, reviews] = await Promise.all([getSite(), getPublishedReviews(6)]);
  const { hero, about, home, experiences, domains, projects, technologies, credentials } = site;

  const names = technologies.filter((item) => item.marquee).map((item) => item.name);
  const formations = [...site.diplomas, ...credentials.filter((item) => item.inFormation)].map(
    ({ id, title, issuer, date, description }) => ({ id, title, issuer, date, description })
  );
  const featured = projects
    .filter((project) => project.featured)
    .map(({ slug, title, subtitle, description, image, tags, category, year, url }) => ({
      slug,
      title,
      subtitle,
      description,
      image,
      tags,
      category,
      year,
      url,
    }));

  // Une section sans contenu disparaît, comme une section masquée.
  const sections: Record<HomeSection["id"], ((heading: SectionProps) => ReactNode) | false> = {
    marquee: names.length > 0 && home.services.length > 0 && (() => <MarqueeBand technologies={names} services={home.services} />),
    stats: hero.stats.length > 0 && ((heading) => <StatsCounter {...heading} stats={hero.stats} />),
    domains: domains.length > 0 && ((heading) => <SkillsCircuit {...heading} domains={domains} />),
    about: ({ index, label }) => (
      <AboutSection index={index} label={label} content={about} experiences={experiences} formations={formations} />
    ),
    projects: featured.length > 0 && ((heading) => <ProjectsCarousel {...heading} projects={featured} />),
    technologies:
      technologies.length > 0 &&
      ((heading) => (
        <TechStackTerminal {...heading} technologies={technologies.map(({ name, category }) => ({ name, category }))} />
      )),
    credentials: (heading) => <CertificationsBadges {...heading} items={credentials} />,
    reviews: (heading) => <TestimonialsBook {...heading} items={reviews} />,
  };
  const visible = home.sections.filter(({ id, visible }) => visible && sections[id]);
  const numbered = visible.filter(({ id }) => id !== "marquee");

  return (
    <>
      <Hero content={hero} />
      {visible.map((section) => {
        const render = sections[section.id];
        const index = String(numbered.indexOf(section) + 1).padStart(2, "0");
        return (
          <Fragment key={section.id}>
            {render && render({ index, label: section.label, title: section.title })}
          </Fragment>
        );
      })}
      <FinalCTA />
    </>
  );
}
