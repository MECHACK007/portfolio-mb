import CertificationsBadges from "@/app/components/sections/CertificationsBadges";
import DomainStack from "@/app/components/sections/DomainStack";
import FinalCTA from "@/app/components/sections/FinalCTA";
import ToolWall from "@/app/components/sections/ToolWall";
import PageHero from "@/app/components/ui/PageHero";
import { getSite } from "@/app/lib/content";
import { buildTools } from "@/app/lib/content/tools";
import { titleLines } from "@/app/lib/text";

export const metadata = {
  title: "Compétences & Stack — Rosca",
  description: "Découvrez les technologies, frameworks et approches d'architecture utilisées par Rosca.",
};

export default async function CompetencesPage() {
  const { pages, home, technologies, projects, domains, credentials } = await getSite();
  const content = pages.competences;
  const heading = home.sections.find((section) => section.id === "credentials")!;

  return (
    <>
      <PageHero
        index="01"
        eyebrow="Stack & Technologies"
        crumb="Compétences"
        lines={titleLines(content.title)}
        description={content.description}
      />
      {technologies.length > 0 && (
        <ToolWall index="02" title={content.toolsTitle} tools={buildTools(technologies, projects)} />
      )}
      {domains.length > 0 && <DomainStack index="03" title={content.domainsTitle} domains={domains} />}
      <CertificationsBadges index="04" label={heading.label} title={heading.title} items={credentials} />
      <div className="h-10 sm:h-16" />
      <FinalCTA />
    </>
  );
}
