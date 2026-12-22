import FinalCTA from "@/app/components/sections/FinalCTA";
import ProjectStage from "@/app/components/sections/ProjectStage";
import PageHero from "@/app/components/ui/PageHero";

export const metadata = {
  title: "Réalisations & Portfolio — Rosca",
  description: "Découvrez l'ensemble des projets web, applications mobiles et intégrations sur-mesure réalisées par Rosca.",
};

export default function PortfolioPage() {
  return (
    <>
      <PageHero
        index="01"
        eyebrow="Portfolio & Projets"
        crumb="Réalisations"
        lines={[
          "Des réalisations",
          "pensées pour l'impact,",
          <span key="accent">
            la clarté &amp; la{" "}
            <span className="font-serif font-normal italic tracking-[-0.02em] text-ember">performance.</span>
          </span>,
        ]}
        description="Chaque projet est conçu sur-mesure pour répondre à des besoins précis : transmettre un message fort, offrir une expérience utilisateur remarquable et accélérer votre présence numérique."
        highlights={["Applications Web Sur-mesure", "Apps Mobiles iOS & Android", "Intégration d'APIs"]}
      />

      <ProjectStage />

      <FinalCTA />
    </>
  );
}
