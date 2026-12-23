import CertificationsBadges from "@/app/components/sections/CertificationsBadges";
import FinalCTA from "@/app/components/sections/FinalCTA";
import PageHero from "@/app/components/ui/PageHero";

export const metadata = {
  title: "Certificats & Badges — Rosca",
  description: "Les certifications et badges qui attestent des compétences de Rosca en développement web et mobile.",
};

export default function CertificatsPage() {
  return (
    <>
      <PageHero
        index="01"
        eyebrow="Reconnaissances"
        crumb="Certificats & Badges"
        lines={[
          "Des compétences",
          <span key="accent">
            <span className="font-serif font-normal italic tracking-[-0.02em] text-ember">certifiées</span> et vérifiables.
          </span>,
        ]}
        description="Chaque certificat et badge obtenu atteste d'un savoir-faire validé par des organismes reconnus."
      />

      <CertificationsBadges index="02" />
      <div className="h-20 sm:h-28" />
      <FinalCTA />
    </>
  );
}
