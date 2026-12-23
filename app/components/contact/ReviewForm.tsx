"use client";

import { ArrowUpRight, Star } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { cn } from "@/app/lib/cn";
import { useSite } from "@/app/components/SiteContext";
import { whatsappUrl } from "@/app/lib/contact";
import { submitReview } from "@/app/temoignage/actions";

const fieldClass =
  "border-0 border-b-2 border-ink/20 bg-transparent font-serif italic tracking-[-0.01em] text-rust placeholder:text-stone/70 transition-colors focus:border-rust focus:outline-none focus-visible:outline-none";

/** L'avis part en base « en attente » : il n'est publié qu'après validation. */
export default function ReviewForm() {
  const { whatsapp } = useSite();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [project, setProject] = useState("");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");

  const [state, formAction, pending] = useActionState(submitReview, { status: "idle" });
  const sentRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state.status === "sent") sentRef.current?.focus();
  }, [state]);

  // Envoi à la main : l'attribut `action` viderait les champs, même après une erreur.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  };

  const whatsappHref = whatsappUrl(
    whatsapp,
    [
      `Bonjour Rosca, c'est ${name.trim()}. Voici mon avis sur notre collaboration.`,
      `Projet : ${project.trim()}\nNote : ${rating}/5`,
      quote.trim(),
    ].join("\n\n")
  );

  return (
    <div className="relative grid overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] lg:grid-cols-12">
      <div className="flex flex-col justify-between gap-8 bg-rust p-6 text-bone sm:p-12 lg:col-span-4 lg:p-10">
        <h2 className="text-[clamp(2.2rem,3.4vw,3.4rem)] font-bold leading-[0.95] tracking-[-0.045em]">
          Nous avons travaillé{" "}
          <span className="font-serif font-normal italic tracking-[-0.02em] text-ember-soft">ensemble ?</span>
        </h2>
        <p className="leading-relaxed text-bone/85">
          Votre avis paraîtra sur cette page après ma relecture.
        </p>
      </div>

      {state.status === "sent" ? (
        <div className="flex flex-col justify-center bg-bone p-6 text-ink sm:p-12 lg:col-span-8 lg:p-16">
          <h3
            ref={sentRef}
            tabIndex={-1}
            className="text-[clamp(1.8rem,3vw,2.75rem)] font-semibold leading-tight tracking-[-0.035em] focus:outline-none"
          >
            Merci, votre avis est bien reçu.
          </h3>
          <p className="mt-4 text-lg text-ink/75">Il sera publié sur cette page dès que je l&apos;aurai relu.</p>
        </div>
      ) : (
      <form
        onSubmit={handleSubmit}
        className="bg-bone p-6 font-display text-[clamp(1.5rem,2.5vw,2.25rem)] font-semibold leading-[1.25] tracking-[-0.035em] text-ink sm:p-12 lg:col-span-8 lg:p-16"
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <label htmlFor="review-name">Je m&apos;appelle</label>
          <input
            id="review-name"
            name="name"
            type="text"
            required
            pattern=".*\S.*"
            title="Indiquez votre nom"
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="votre nom"
            className={cn(fieldClass, "w-full min-w-0 flex-1 basis-56")}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <label htmlFor="review-email">Mon email&nbsp;:</label>
          <input
            id="review-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jamais publié"
            className={cn(fieldClass, "w-full min-w-0 flex-1 basis-56")}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <label htmlFor="review-role">Ma fonction&nbsp;:</label>
          <input
            id="review-role"
            name="role"
            type="text"
            autoComplete="organization-title"
            maxLength={120}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="et entreprise (facultatif)"
            className={cn(fieldClass, "w-full min-w-0 flex-1 basis-56")}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <label htmlFor="review-project">Notre projet&nbsp;:</label>
          <input
            id="review-project"
            name="project"
            type="text"
            required
            pattern=".*\S.*"
            title="Indiquez le projet réalisé"
            maxLength={120}
            value={project}
            onChange={(e) => setProject(e.target.value)}
            placeholder="site, application…"
            className={cn(fieldClass, "w-full min-w-0 flex-1 basis-56")}
          />
        </div>

        <fieldset className="mt-8">
          <legend className="float-left mr-4 leading-[3rem]">Ma note&nbsp;:</legend>
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <label key={star} className="relative flex h-12 w-11 cursor-pointer items-center justify-center">
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={rating === star}
                  onChange={() => setRating(star)}
                  aria-label={`${star} sur 5`}
                  className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <Star
                  aria-hidden="true"
                  className={cn(
                    "h-8 w-8 rounded-md transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-rust",
                    star <= rating ? "fill-ember-deep text-ember-deep" : "text-ink/35"
                  )}
                />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-8">
          <label htmlFor="review-quote">Mon avis&nbsp;:</label>
          <textarea
            id="review-quote"
            name="quote"
            required
            rows={3}
            maxLength={1000}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="ce qui a bien marché, ce que le projet a changé…"
            className={cn(fieldClass, "mt-2 block w-full resize-none py-2")}
          />
        </div>

        {/* Piège à robots, hors de vue et hors du parcours clavier */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <p className="mt-10 max-w-xl font-sans text-sm font-normal leading-relaxed tracking-normal text-ink/75">
          En envoyant cet avis, vous acceptez sa publication avec votre nom et les{" "}
          <Link href="/cgu" className="underline underline-offset-4 hover:text-rust">
            conditions d&apos;utilisation
          </Link>
          . Votre email sert seulement à vérifier l&apos;avis.
        </p>

        {state.status === "error" && (
          <p role="alert" className="mt-6 font-sans text-base font-semibold leading-relaxed tracking-normal text-rust">
            {state.message}{" "}
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              Envoyer par WhatsApp
            </a>
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="group mt-6 flex w-full items-center justify-between gap-6 rounded-full bg-ink py-2.5 pl-7 pr-2.5 font-sans text-base font-semibold leading-normal tracking-normal text-bone transition-colors duration-500 hover:bg-rust disabled:opacity-60 sm:w-auto sm:text-lg"
        >
          {pending ? "Envoi en cours…" : "Envoyer mon avis"}
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ember text-ink transition-transform duration-500 group-hover:rotate-45">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </button>
      </form>
      )}
    </div>
  );
}
