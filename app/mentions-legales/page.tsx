import Link from "next/link";
import LegalPage from "@/app/components/ui/LegalPage";
import { CONTACT_EMAIL, whatsappUrl } from "@/app/lib/contact";

export const metadata = {
  title: "Mentions légales — Rosca",
  description: "Éditeur, hébergeur et propriété intellectuelle du portfolio de Rosca MB.",
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage
      crumb="Mentions légales"
      lines={[
        "Mentions",
        <span key="accent" className="font-serif font-normal italic tracking-[-0.02em] text-ember">
          légales.
        </span>,
      ]}
      description="Qui édite ce site, qui l'héberge et à qui appartiennent ses contenus."
      sections={[
        {
          title: "Éditeur du site",
          content: (
            <>
              <p>
                Ce site est édité par <strong>Bangoulou Nzaou Mechack Rosca</strong> (Rosca MB), développeur fullstack à Brazzaville, République du
                Congo, qui est aussi responsable de la publication.
              </p>
              <p>
                Email : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                <br />
                Téléphone :{" "}
                <a href={whatsappUrl("Bonjour Rosca,")} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </p>
            </>
          ),
        },
        {
          title: "Hébergeur",
          content: (
            <p>
              Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis.{" "}
              <a href="https://vercel.com" target="_blank" rel="noopener noreferrer">
                vercel.com
              </a>
            </p>
          ),
        },
        {
          title: "Propriété intellectuelle",
          content: (
            <p>
              Le logo, les textes, le design et le code de ce site appartiennent à Rosca MB, sauf indication contraire.
              Leur reproduction nécessite un accord écrit préalable. Les noms, marques et images de tiers restent la
              propriété de leurs titulaires.
            </p>
          ),
        },
        {
          title: "Données personnelles",
          content: (
            <p>
              L&apos;usage de vos données est décrit dans la{" "}
              <Link href="/confidentialite">politique de confidentialité</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
