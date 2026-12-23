"use client";

import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useRef, useState } from "react";
import { FadeIn } from "@/app/components/ui/Reveal";
import { useLenis } from "@/app/components/ui/SmoothScroll";
import { cn } from "@/app/lib/cn";
import type { Review } from "@/app/lib/reviews";

const PER_PAGE = 10;

const arrowClass =
  "flex h-12 w-12 items-center justify-center rounded-full border border-bone/15 transition-colors duration-300 hover:border-ember hover:bg-ember hover:text-ink disabled:pointer-events-none disabled:opacity-30";

/** Numéros affichés : première, dernière et voisines de la page courante ; null = « … ». */
function pageItems(page: number, count: number) {
  const items: (number | null)[] = [];
  for (let n = 1; n <= count; n++) {
    if (n === 1 || n === count || Math.abs(n - page) <= 1) items.push(n);
    else if (items[items.length - 1] !== null) items.push(null);
  }
  return items;
}

/** Tous les avis, 10 par page (l'accueil garde le carrousel). */
export default function TestimonialsList({ items }: { items: Review[] }) {
  const [page, setPage] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lenisRef = useLenis();

  const pageCount = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const visible = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const goTo = (next: number) => {
    if (next === page) return;
    setPage(next);
    // Retour au premier avis, pour la vue comme pour le clavier et les lecteurs d'écran.
    headingRef.current?.focus({ preventScroll: true });
    const section = sectionRef.current;
    if (!section) return;
    if (lenisRef?.current) lenisRef.current.scrollTo(section, { offset: -96, immediate: true });
    else window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY - 96 });
  };

  return (
    <section ref={sectionRef} aria-labelledby="avis-clients" className="container-x pb-24 sm:pb-36">
      <h2 id="avis-clients" ref={headingRef} tabIndex={-1} className="sr-only">
        Avis des clients{pageCount > 1 && `, page ${page} sur ${pageCount}`}
      </h2>

      {items.length === 0 && (
        <p className="border-y border-bone/10 py-16 text-center text-lg text-bone/80">
          Aucun avis publié pour le moment.{" "}
          <a href="#laisser-un-avis" className="text-ember underline underline-offset-4">
            Laissez le premier
          </a>
          .
        </p>
      )}

      <ul>
        {visible.map((t) => (
          <li key={t.id} className="border-t border-bone/10 py-12 last:border-b sm:py-16">
            <FadeIn>
              <figure className="grid gap-8 lg:grid-cols-12">
                <blockquote
                  className={cn(
                    "min-w-0 font-serif text-bone lg:order-2 lg:col-span-8",
                    t.quote.length > 320 ? "text-xl leading-relaxed sm:text-2xl" : "text-[clamp(1.65rem,2.7vw,2.6rem)] leading-[1.2]"
                  )}
                >
                  <p className="whitespace-pre-line text-pretty break-words">«&nbsp;{t.quote}&nbsp;»</p>
                </blockquote>

                <figcaption className="min-w-0 break-words lg:order-1 lg:col-span-4 lg:pr-8">
                  <p className="font-display text-2xl font-semibold tracking-tight">{t.name}</p>
                  {t.role && <p className="mt-1 text-smoke">{t.role}</p>}
                  <div role="img" aria-label={`Note : ${t.rating} sur 5`} className="mt-5 flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        aria-hidden="true"
                        className={star <= t.rating ? "h-4 w-4 fill-ember text-ember" : "h-4 w-4 text-bone/25"}
                      />
                    ))}
                  </div>
                  <p className="mt-5 text-sm text-bone/80">{t.project}</p>
                </figcaption>
              </figure>
            </FadeIn>
          </li>
        ))}
      </ul>

      {pageCount > 1 && (
        <nav aria-label="Pages des témoignages" className="mt-12 flex items-center justify-between gap-2 sm:justify-center">
          <button
            type="button"
            onClick={() => goTo(page - 1)}
            disabled={page === 1}
            aria-label="Page précédente"
            className={arrowClass}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Sur mobile, un simple compteur : les numéros ne tiendraient pas. */}
          <p className="text-bone sm:hidden">
            Page {page} sur {pageCount}
          </p>
          <ul className="hidden items-center gap-1 sm:flex">
            {pageItems(page, pageCount).map((n, i) => (
              <li key={n ?? `gap-${i}`}>
                {n === null ? (
                  <span className="flex w-8 justify-center text-smoke">…</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => goTo(n)}
                    aria-label={`Page ${n}`}
                    aria-current={n === page ? "page" : undefined}
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-full font-semibold transition-colors duration-300",
                      n === page ? "bg-ember text-ink" : "text-bone hover:bg-ink-3"
                    )}
                  >
                    {n}
                  </button>
                )}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => goTo(page + 1)}
            disabled={page === pageCount}
            aria-label="Page suivante"
            className={arrowClass}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </nav>
      )}
    </section>
  );
}
