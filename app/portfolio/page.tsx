import FinalCTA from "@/app/components/sections/FinalCTA";
import ProjectStage from "@/app/components/sections/ProjectStage";
import PageHero from "@/app/components/ui/PageHero";
import { getSite } from "@/app/lib/content";
import { titleLines } from "@/app/lib/text";

export const metadata = {
  title: "Réalisations & Portfolio — Rosca",
  description: "Découvrez l'ensemble des projets web, applications mobiles et intégrations sur-mesure réalisées par Rosca.",
};

export default async function PortfolioPage() {
  const { pages, projects } = await getSite();
  const content = pages.portfolio;

  return (
    <>
      <PageHero
        index="01"
        eyebrow="Portfolio & Projets"
        crumb="Réalisations"
        lines={titleLines(content.title)}
        description={content.description}
        highlights={content.highlights}
      />

      <ProjectStage
        projects={projects.map(({ slug, title, description, image, color, tags }) => ({
          slug,
          title,
          description,
          image,
          color,
          tags,
        }))}
      />

      <FinalCTA />
    </>
  );
}
