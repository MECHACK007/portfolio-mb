import LegalPage from "@/app/components/ui/LegalPage";
import { CONTACT_EMAIL } from "@/app/lib/contact";

export const metadata = {
  title: "Politique de confidentialité — Rosca",
  description: "Quelles données ce site utilise, pourquoi, et comment exercer vos droits.",
};

export default function ConfidentialitePage() {
  return (
    <LegalPage
      crumb="Confidentialité"
      lines={[
        "Politique de",
        <span key="accent" className="font-serif font-normal italic tracking-[-0.02em] text-ember">
          confidentialité.
        </span>,
      ]}
      description="Ce site ne dépose aucun cookie publicitaire et ne mesure pas votre navigation."
      sections={[
        {
          title: "Responsable",
          content: (
            <p>
              Bangoulou Nzaou Mechack Rosca (Rosca MB), à Brazzaville (République du Congo), est responsable des données décrites ici. Contact :{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          ),
        },
        {
          title: "Données utilisées",
          content: (
            <ul>
              <li>
                <strong>Avis déposé sur le site :</strong>{" "}
                votre nom, votre email, votre fonction si vous l&apos;indiquez, le projet, la note et le texte. Ils
                sont enregistrés dans une base de données. L&apos;email n&apos;est jamais publié : il sert à vérifier
                l&apos;avis et à vous répondre.
              </li>
              <li>
                <strong>Message de contact envoyé par WhatsApp :</strong>{" "}
                le texte est préparé dans votre
                navigateur, puis WhatsApp s&apos;ouvre. Je ne reçois rien tant que vous ne l&apos;envoyez pas
                vous-même. Je vois alors votre numéro et le contenu du message.
              </li>
              <li>
                <strong>Emails :</strong>{" "}
                votre adresse et le contenu de votre message.
              </li>
              <li>
                <strong>Données techniques :</strong>{" "}
                l&apos;hébergeur peut enregistrer votre adresse IP, votre
                navigateur et les pages demandées pour faire fonctionner et sécuriser le site.
              </li>
            </ul>
          ),
        },
        {
          title: "Pourquoi",
          content: (
            <p>
              Ces données servent à vous répondre, à préparer un éventuel projet, à présenter les avis des clients et à
              assurer la sécurité du site. Elles ne sont ni vendues, ni utilisées pour de la publicité.
            </p>
          ),
        },
        {
          title: "Services tiers",
          content: (
            <p>
              Le site est hébergé par Vercel, aux États-Unis. Les avis sont conservés par un hébergeur de base de données et
              me sont signalés par email grâce au service Resend. Les échanges WhatsApp passent par le service de Meta. Ces
              entreprises peuvent traiter des données hors de votre pays, selon leurs propres politiques de
              confidentialité.
            </p>
          ),
        },
        {
          title: "Durée de conservation",
          content: (
            <p>
              Les échanges sont conservés le temps de traiter votre demande et, si nous travaillons ensemble, le temps
              du projet et des obligations qui en découlent. Un avis publié reste en ligne jusqu&apos;à ce que vous
              demandiez son retrait. Un avis refusé n&apos;est jamais publié et peut être supprimé à votre demande.
            </p>
          ),
        },
        {
          title: "Cookies et stockage",
          content: (
            <p>
              Le site n&apos;utilise pas de cookies. Il garde seulement une information dans le stockage de session de
              votre navigateur, pour ne pas rejouer l&apos;animation d&apos;introduction. Elle s&apos;efface à la
              fermeture de l&apos;onglet.
            </p>
          ),
        },
        {
          title: "Vos droits",
          content: (
            <p>
              Vous pouvez demander à consulter, corriger ou supprimer vos données, ou vous opposer à leur utilisation,
              en écrivant à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Vous pouvez aussi saisir
              l&apos;autorité de protection des données compétente dans votre pays.
            </p>
          ),
        },
      ]}
    />
  );
}
