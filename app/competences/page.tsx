import CertificationsBadges from "@/app/components/sections/CertificationsBadges";
import DomainStack from "@/app/components/sections/DomainStack";
import FinalCTA from "@/app/components/sections/FinalCTA";
import ToolWall from "@/app/components/sections/ToolWall";
import PageHero from "@/app/components/ui/PageHero";

export const metadata = {
  title: "Compétences & Stack — Rosca",
  description: "Découvrez les technologies, frameworks et approches d'architecture utilisées par Rosca.",
};

export default function CompetencesPage() {
  return (
    <>
      <PageHero
        index="01"
        eyebrow="Stack & Technologies"
        crumb="Compétences"
        lines={[
          "Un écosystème",
          "polyvalent pour",
          <span key="accent">
            <span className="font-serif font-normal italic tracking-[-0.02em] text-ember">concrétiser</span> vos projets.
          </span>,
        ]}
        description="De l'interface utilisateur à la logique serveur, j'utilise les meilleurs standards du développement moderne pour garantir vitesse, sécurité et évolutivité."
      />
      <ToolWall index="02" />
      <DomainStack index="03" />
      <CertificationsBadges index="04" />
      <div className="h-10 sm:h-16" />
      <FinalCTA />
    </>
  );
}
