import ContactForm from "@/app/components/contact/ContactForm";
import PageHero from "@/app/components/ui/PageHero";
import { getSite } from "@/app/lib/content";
import { titleLines } from "@/app/lib/text";
import { FadeIn } from "@/app/components/ui/Reveal";

export const metadata = {
  title: "Contact — Rosca",
  description: "Prêt à démarrer votre prochain projet ? Contactez Rosca pour un échange direct et réactif.",
};

export default async function ContactPage() {
  const content = (await getSite()).pages.contact;

  return (
    <>
      <PageHero
        index="01"
        eyebrow="Contact Direct"
        crumb="Contact"
        lines={titleLines(content.title)}
        description={content.description}
        highlights={content.highlights}
      />

      <section className="container-x pb-24 sm:pb-36">
        <FadeIn>
          <ContactForm />
        </FadeIn>
      </section>
    </>
  );
}
