import ContactForm from "@/app/components/contact/ContactForm";
import PageHero from "@/app/components/ui/PageHero";
import { FadeIn } from "@/app/components/ui/Reveal";

export const metadata = {
  title: "Contact — Rosca",
  description: "Prêt à démarrer votre prochain projet ? Contactez Rosca pour un échange direct et réactif.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        index="01"
        eyebrow="Contact Direct"
        crumb="Contact"
        lines={[
          "Parlons de votre",
          <span key="accent" className="font-serif font-normal italic tracking-[-0.02em] text-ember">
            prochain projet.
          </span>,
        ]}
        description="Complétez le message ci-dessous, avec un cahier des charges précis ou juste une idée. Je vous réponds en moins de 24 heures."
        highlights={["Temps de réponse : < 24h", "Disponible en Remote & Hybride"]}
      />

      <section className="container-x pb-24 sm:pb-36">
        <FadeIn>
          <ContactForm />
        </FadeIn>
      </section>
    </>
  );
}
