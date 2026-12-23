"use client";

import { AnimatePresence, motion, useInView, type Variants } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/app/lib/cn";
import type { Review } from "@/app/lib/reviews";
import Magnetic from "@/app/components/ui/Magnetic";
import RollText from "@/app/components/ui/RollText";
import { EASE_EXPO, RevealLines } from "@/app/components/ui/Reveal";
import SectionLabel from "@/app/components/ui/SectionLabel";

const AUTOPLAY_MS = 9000;
const MAX_LENGTH = 280;

/** L'accueil montre un extrait ; le texte entier est sur /temoignage. */
function excerpt(quote: string) {
  if (quote.length <= MAX_LENGTH) return quote;
  return `${quote.slice(0, MAX_LENGTH).replace(/\s+\S*$/, "")}…`;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0]?.toUpperCase())
    .join("");

const pad = (n: number) => String(n).padStart(2, "0");

const wordVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE_EXPO, delay: i * 0.018 },
  }),
  exit: { opacity: 0, y: -10, transition: { duration: 0.25 } },
};

export default function TestimonialsBook({ index = "06", items: list }: { index?: string; items: Review[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef);

  // Autoplay, only while the section is on screen
  const autoplay = inView && !paused;
  useEffect(() => {
    if (!autoplay || list.length < 2) return;
    const id = window.setTimeout(() => setCurrentIndex((prev) => (prev + 1) % list.length), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [currentIndex, autoplay, list.length]);

  const atStart = currentIndex <= 0;
  const atEnd = currentIndex >= list.length - 1;
  const nextTestimonial = () => setCurrentIndex((prev) => Math.min(prev + 1, list.length - 1));
  const prevTestimonial = () => setCurrentIndex((prev) => Math.max(prev - 1, 0));

  const current = list[currentIndex] ?? list[0];

  return (
    <section ref={sectionRef} className="relative overflow-clip py-24 sm:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 h-[32rem] w-[32rem] rounded-full bg-ember/10 blur-[140px]" />

      <div className="container-x relative">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <SectionLabel index={index}>Avis &amp; Témoignages</SectionLabel>
            <RevealLines
              as="h2"
              className="mt-8 text-[clamp(2.4rem,5.6vw,5.6rem)] font-bold leading-[0.92] tracking-[-0.05em]"
              lines={[
                "Ce que mes",
                <span key="accent" className="font-serif font-normal italic tracking-[-0.02em] text-ember">
                  clients expriment.
                </span>,
              ]}
            />
          </div>
        </div>

        {!current && (
          <p className="mt-12 max-w-xl text-lg text-bone/80">
            Nous avons travaillé ensemble ? Soyez le premier à partager votre expérience.
          </p>
        )}

        {current && (
        <>
        <div
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          className="mt-16 grid gap-8 border-t border-bone/10 pt-12 lg:grid-cols-12"
        >
          <div className="flex items-start justify-between lg:col-span-2 lg:flex-col lg:justify-start">
            <span aria-hidden="true" className="font-serif text-[9rem] leading-[0.7] text-ember sm:text-[12rem]">
              &ldquo;
            </span>
            <p className="font-mono text-sm text-smoke lg:mt-6">
              <span className="text-bone">{pad(currentIndex + 1)}</span> / {pad(list.length)}
            </p>
          </div>

          <div className="lg:col-span-10" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.figure key={current.id} initial="hidden" animate="show" exit="exit">
                <blockquote className="font-serif text-[clamp(1.9rem,3.7vw,3.6rem)] leading-[1.12] text-bone">
                  {excerpt(current.quote).split(/\s+/).map((word, i) => (
                    <motion.span key={i} custom={i} variants={wordVariants} className="mr-[0.24em] inline-block max-w-full break-words">
                      {word}
                    </motion.span>
                  ))}
                </blockquote>

                <motion.figcaption
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_EXPO, delay: 0.35 } },
                    exit: { opacity: 0, transition: { duration: 0.2 } },
                  }}
                  className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-bone/10 pt-6"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-14 w-14 items-center justify-center shrink-0 rounded-full bg-ink-3 font-display font-semibold text-ember" aria-hidden="true">
                      {initials(current.name)}
                    </span>
                    <div>
                      <p className="font-display text-xl font-semibold tracking-tight">{current.name}</p>
                      {current.role && <p className="text-sm text-smoke">{current.role}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex gap-1" role="img" aria-label={`${current.rating} étoiles sur 5`}>
                      {Array.from({ length: current.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-ember text-ember" />
                      ))}
                    </div>
                    <span className="rounded-full border border-bone/15 px-3 py-1 text-xs text-bone/80">
                      {current.project}
                    </span>
                  </div>
                </motion.figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-10 flex items-center gap-6">
          <div className="flex shrink-0 items-center gap-3">
            {[
              { label: "Témoignage précédent", onClick: prevTestimonial, disabled: atStart, Icon: ChevronLeft },
              { label: "Témoignage suivant", onClick: nextTestimonial, disabled: atEnd, Icon: ChevronRight },
            ].map(({ label, onClick, disabled, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                disabled={disabled}
                aria-label={label}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-bone/20 transition-colors duration-300 hover:border-ember hover:bg-ember hover:text-ink disabled:pointer-events-none disabled:border-bone/10 disabled:text-bone/20 sm:h-14 sm:w-14"
              >
                <Icon className="h-5 w-5" />
              </button>
            ))}
          </div>
          <div className="flex flex-1 gap-2">
          {list.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Témoignage ${idx + 1}`}
              aria-current={currentIndex === idx}
              className="relative h-8 max-w-32 flex-1"
            >
              <span className="absolute inset-x-0 top-1/2 block h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-bone/15">
                {idx < currentIndex && <span className="absolute inset-0 bg-bone/50" />}
                {idx === currentIndex && (
                  <span
                    key={`${currentIndex}-${autoplay}`}
                    className={cn("absolute inset-0 origin-left bg-ember", autoplay && "animate-progress")}
                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                  />
                )}
              </span>
            </button>
          ))}
          </div>
        </div>
        </>
        )}

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Magnetic strength={0.2}>
            <Link
              href="/temoignage#laisser-un-avis"
              className="group flex items-center gap-3 rounded-full bg-ember py-2 pl-6 pr-2 font-semibold text-ink transition-colors duration-500 hover:bg-bone"
            >
              <RollText>Laisser un avis</RollText>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-bone transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </Magnetic>

          {current && (
          <Link
            href="/temoignage"
            className="group flex items-center rounded-full border border-bone/20 px-6 py-3.5 font-semibold transition-colors duration-300 hover:border-ember hover:text-ember"
          >
            <RollText>Tous les avis</RollText>
          </Link>
          )}
        </div>
      </div>
    </section>
  );
}
