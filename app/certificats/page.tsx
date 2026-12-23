import CredentialsList from "@/app/components/sections/CredentialsList";
import FinalCTA from "@/app/components/sections/FinalCTA";
import PageHero from "@/app/components/ui/PageHero";
import { getSite } from "@/app/lib/content";
import { titleLines } from "@/app/lib/text";

export const metadata = {
  title: "Certificats & Badges — Rosca",
  description: "Diplômes, certificats et badges de Rosca, développeur fullstack web et mobile.",
};

export default async function CertificatsPage() {
  const { pages, diplomas, credentials } = await getSite();
  const content = pages.certificats;

  return (
    <>
      <PageHero
        index="01"
        eyebrow="Parcours"
        crumb="Certificats & Badges"
        lines={titleLines(content.title)}
        description={content.description}
      />

      <CredentialsList diplomas={diplomas} credentials={credentials} />
      <FinalCTA />
    </>
  );
}
