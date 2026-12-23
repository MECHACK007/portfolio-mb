import CredentialsList from "@/app/components/sections/CredentialsList";
import FinalCTA from "@/app/components/sections/FinalCTA";
import PageHero from "@/app/components/ui/PageHero";

export const metadata = {
  title: "Certificats & Badges — Rosca",
  description: "Diplômes, certificats et badges de Rosca, développeur fullstack web et mobile.",
};

export default function CertificatsPage() {
  return (
    <>
      <PageHero
        index="01"
        eyebrow="Parcours"
        crumb="Certificats & Badges"
        lines={[
          "Diplômes, certificats",
          <span key="accent">
            et <span className="font-serif font-normal italic tracking-[-0.02em] text-ember">badges.</span>
          </span>,
        ]}
        description="Mes études en génie logiciel et les certifications que j'ai obtenues."
      />

      <CredentialsList />
      <FinalCTA />
    </>
  );
}
