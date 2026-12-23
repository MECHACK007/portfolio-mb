import ReviewForm from "@/app/components/contact/ReviewForm";
import TestimonialsList from "@/app/components/sections/TestimonialsList";
import FinalCTA from "@/app/components/sections/FinalCTA";
import PageHero from "@/app/components/ui/PageHero";
import { FadeIn } from "@/app/components/ui/Reveal";
import { getPublishedReviews } from "@/app/lib/reviews";

// La modération rafraîchit la page aussitôt ; ce délai couvre une modification faite directement en base.
export const revalidate = 3600;

export const metadata = {
  title: "Témoignages & Avis — Rosca",
  description: "Découvrez les avis et retours des clients et collaborateurs qui font confiance à Rosca pour leurs projets web & mobiles.",
};

export default async function TestimonialPage() {
  const reviews = await getPublishedReviews();

  return (
    <>
      <PageHero
        index="01"
        eyebrow="Retours d'expérience"
        crumb="Témoignages"
        lines={[
          "La meilleure preuve :",
          <span key="accent">
            la <span className="font-serif font-normal italic tracking-[-0.02em] text-ember">satisfaction</span> client.
          </span>,
        ]}
        description="Des collaborations fluides, transparentes et axées sur la valeur concrète apportée à votre entreprise."
      />

      <TestimonialsList items={reviews} />

      <section id="laisser-un-avis" className="container-x scroll-mt-28 pb-24 sm:pb-36">
        <FadeIn>
          <ReviewForm />
        </FadeIn>
      </section>

      <FinalCTA />
    </>
  );
}
