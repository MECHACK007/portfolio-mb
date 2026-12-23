import Link from "next/link";
import LegalPage from "@/app/components/ui/LegalPage";
import { getSite } from "@/app/lib/content";

export const metadata = {
  title: "Conditions générales d'utilisation — Rosca",
  description: "Les règles d'utilisation du portfolio de Rosca MB.",
};

export default async function CguPage() {
  const { settings } = await getSite();

  return (
    <LegalPage
      crumb="CGU"
      lines={[
        "Conditions",
        <span key="accent" className="font-serif font-normal italic tracking-[-0.02em] text-ember">
          d&apos;utilisation.
        </span>,
      ]}
      description="Les règles qui s'appliquent quand vous consultez ce site ou y laissez un avis."
      sections={[
        {
          title: "Objet",
          content: (
            <p>
              Ces conditions générales d&apos;utilisation encadrent l&apos;accès au portfolio de Rosca MB. Le site
              présente des compétences et des réalisations, et permet de prendre contact. En le consultant, vous
              acceptez ces conditions.
            </p>
          ),
        },
        {
          title: "Accès au site",
          content: (
            <p>
              Le site est gratuit et accessible sans compte. Il peut être modifié ou interrompu à tout moment, notamment
              pour une mise à jour.
            </p>
          ),
        },
        {
          title: "Demandes et devis",
          content: (
            <p>
              Les informations du site ne constituent pas une offre commerciale ferme. Un message envoyé depuis le site
              n&apos;engage aucune des parties : chaque projet fait l&apos;objet d&apos;un accord séparé.
            </p>
          ),
        },
        {
          title: "Avis des clients",
          content: (
            <>
              <p>
                En laissant un avis, vous confirmez qu&apos;il est sincère, qu&apos;il repose sur une vraie
                collaboration et que vous acceptez sa publication avec le nom indiqué.
              </p>
              <p>
                Un avis faux, injurieux ou contraire à la loi peut être refusé ou retiré. Vous pouvez demander le retrait
                du vôtre à tout moment.
              </p>
            </>
          ),
        },
        {
          title: "Contenus et liens",
          content: (
            <p>
              Les contenus du site sont protégés, comme l&apos;indiquent les{" "}
              <Link href="/mentions-legales">mentions légales</Link>. Les liens vers d&apos;autres sites sont fournis à
              titre pratique ; leur contenu relève de leurs éditeurs.
            </p>
          ),
        },
        {
          title: "Responsabilité",
          content: (
            <p>
              Les informations sont publiées avec soin, sans garantie qu&apos;elles soient toujours complètes ou à jour.
              Dans les limites prévues par la loi, Rosca MB ne peut être tenu responsable d&apos;une interruption du
              site ou de l&apos;usage fait de ces informations.
            </p>
          ),
        },
        {
          title: "Droit applicable",
          content: (
            <p>
              Ces conditions sont soumises au droit de la République du Congo, sans priver les consommateurs des
              protections obligatoires de leur pays. En cas de désaccord, écrivez d&apos;abord à{" "}
              <a href={`mailto:${settings.email}`}>{settings.email}</a> pour chercher une solution amiable.
            </p>
          ),
        },
        {
          title: "Modifications",
          content: <p>Ces conditions peuvent évoluer. La version affichée sur cette page est celle qui s&apos;applique.</p>,
        },
      ]}
    />
  );
}
