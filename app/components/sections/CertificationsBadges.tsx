"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Award, BadgeCheck, Hash, Lock, ShieldCheck, Timer, X } from "lucide-react";
import { useEffect, useState } from "react";
import { FadeIn, RevealLines, EASE_EXPO } from "@/app/components/ui/Reveal";
import SectionLabel from "@/app/components/ui/SectionLabel";
import { useScrollLock } from "@/app/components/ui/SmoothScroll";
import { badges, certificates, type Credential } from "@/app/lib/certifications";

const HEX = "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)";
const GHOST_CERTS = 3;
const GHOST_BADGES = 5;

type Selected = { kind: "Certificat" | "Badge"; item: Credential } | null;

function MoreButton({ onClick, label, className }: { onClick: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`group/more inline-flex items-center gap-2 rounded-full border border-current/30 py-1.5 pl-4 pr-1.5 text-xs font-semibold transition-colors duration-300 hover:border-current ${className ?? ""}`}
    >
      Voir plus
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-current/15 transition-transform duration-500 group-hover/more:rotate-45">
        <ArrowUpRight className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}

export default function CertificationsBadges({ index = "04" }: { index?: string }) {
  const certCount = certificates.length;
  const badgeCount = badges.length;
  const [selected, setSelected] = useState<Selected>(null);

  useScrollLock(selected !== null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section
      id="certificats"
      className="relative mx-2 scroll-mt-24 overflow-clip rounded-[2rem] bg-ink-2 py-24 text-bone sm:mx-4 sm:rounded-[3rem] sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-ember/10 blur-[120px]"
      />
      <div className="container-x relative">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionLabel index={index}>Certificats &amp; Badges</SectionLabel>
            <RevealLines
              as="h2"
              className="mt-8 text-[clamp(2.4rem,5vw,5rem)] font-bold leading-[0.9] tracking-[-0.05em]"
              lines={[
                "Preuves de",
                <span key="accent" className="font-serif font-normal italic tracking-[-0.02em] text-ember">
                  savoir-faire.
                </span>,
              ]}
            />
          </div>
          <div className="grid grid-cols-2 border-y border-bone/10 lg:col-span-4">
            <div className="border-r border-bone/10 py-5 pr-4">
              <p className="font-display text-5xl font-bold tracking-[-0.06em]">{String(certCount).padStart(2, "0")}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-smoke">Certificats</p>
            </div>
            <div className="py-5 pl-5">
              <p className="font-display text-5xl font-bold tracking-[-0.06em]">{String(badgeCount).padStart(2, "0")}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-smoke">Badges</p>
            </div>
          </div>
        </div>

        {/* Certificats */}
        <div className="mt-16 flex items-center justify-between border-b border-bone/10 pb-4">
          <h3 className="flex items-center gap-3 text-2xl font-bold tracking-[-0.04em] sm:text-3xl">
            <Award className="h-6 w-6 text-ember" /> Certificats
          </h3>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-smoke">
            {certCount > 0 ? `${String(certCount).padStart(2, "0")} obtenus` : "Bientôt"}
          </span>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {certCount > 0
            ? certificates.map((cert, i) => (
                <FadeIn key={cert.title} delay={i * 0.08} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-bone/10 bg-ink p-7">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-bottom scale-y-0 bg-ember transition-transform duration-700 ease-expo group-hover:scale-y-100"
                    />
                    <div className="relative flex items-start justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ember text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-ember">
                        <Award className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-smoke transition-colors duration-500 group-hover:text-ink/60">
                        {cert.date}
                      </span>
                    </div>
                    <h4 className="relative mt-14 text-2xl font-bold leading-tight tracking-[-0.03em] transition-colors duration-500 group-hover:text-ink">
                      {cert.title}
                    </h4>
                    <p className="relative mt-1 text-sm text-smoke transition-colors duration-500 group-hover:text-ink/70">
                      {cert.issuer}
                    </p>
                    <div className="relative mt-8 flex items-center justify-between gap-3 border-t border-bone/10 pt-4 text-smoke transition-colors duration-500 group-hover:border-ink/20 group-hover:text-ink">
                      <span className="font-mono text-[11px]">
                        {cert.credentialId ? `ID · ${cert.credentialId}` : "Certifié"}
                      </span>
                      <MoreButton
                        onClick={() => setSelected({ kind: "Certificat", item: cert })}
                        label={`Voir plus sur ${cert.title}`}
                      />
                    </div>
                  </article>
                </FadeIn>
              ))
            : Array.from({ length: GHOST_CERTS }).map((_, i) => (
                <FadeIn key={i} delay={i * 0.1} className="h-full">
                  <div className="relative flex h-full min-h-[15rem] flex-col justify-between overflow-hidden rounded-[1.5rem] border border-dashed border-bone/20 p-7">
                    <div className="flex items-start justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-bone/25 text-smoke">
                        <Lock className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[11px] text-smoke">0{i + 1}</span>
                    </div>
                    <div>
                      <div className="h-3 w-3/4 rounded-full bg-bone/10" />
                      <div className="mt-3 h-2.5 w-1/2 rounded-full bg-bone/5" />
                      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-ember">
                        Emplacement réservé
                      </p>
                    </div>
                  </div>
                </FadeIn>
              ))}
        </div>

        {/* Badges */}
        <div className="mt-20 flex items-center justify-between border-b border-bone/10 pb-4">
          <h3 className="flex items-center gap-3 text-2xl font-bold tracking-[-0.04em] sm:text-3xl">
            <ShieldCheck className="h-6 w-6 text-ember" /> Badges
          </h3>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-smoke">
            {badgeCount > 0 ? `${String(badgeCount).padStart(2, "0")} débloqués` : "À débloquer"}
          </span>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {badgeCount > 0
            ? badges.map((badge, i) => (
                <FadeIn key={badge.title} delay={i * 0.06}>
                  <div className="group flex flex-col items-center">
                    <div
                      className="relative flex h-32 w-32 items-center justify-center bg-linear-to-br from-ember to-ember-deep transition-transform duration-700 ease-expo group-hover:-translate-y-2 group-hover:rotate-6 sm:h-36 sm:w-36"
                      style={{ clipPath: HEX }}
                    >
                      <BadgeCheck className="h-10 w-10 text-ink" />
                    </div>
                    <p className="mt-5 text-center text-sm font-semibold">{badge.title}</p>
                    <p className="mt-0.5 text-center font-mono text-[11px] text-smoke">
                      {badge.issuer} · {badge.date}
                    </p>
                    <MoreButton
                      onClick={() => setSelected({ kind: "Badge", item: badge })}
                      label={`Voir plus sur ${badge.title}`}
                      className="mt-4 text-bone/80 hover:text-ember"
                    />
                  </div>
                </FadeIn>
              ))
            : Array.from({ length: GHOST_BADGES }).map((_, i) => (
                <FadeIn key={i} delay={i * 0.07}>
                  <div className="flex flex-col items-center">
                    <div className="relative h-32 w-32 sm:h-36 sm:w-36">
                      <div className="absolute inset-0 bg-bone/20" style={{ clipPath: HEX }} />
                      <div
                        className="absolute inset-[1.5px] flex items-center justify-center bg-ink-2 text-smoke"
                        style={{ clipPath: HEX }}
                      >
                        <Lock className="h-7 w-7" />
                      </div>
                    </div>
                    <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-smoke">Verrouillé</p>
                  </div>
                </FadeIn>
              ))}
        </div>

        {certCount === 0 && badgeCount === 0 && (
          <p className="mt-14 max-w-xl font-mono text-xs leading-relaxed text-smoke">
            <span className="text-ember">$</span> Aucun certificat ni badge pour le moment — cette section se remplira
            au fil de mes prochaines certifications.
          </p>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="credential-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[180] flex items-end justify-center bg-ink/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          >
            <motion.div
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE_EXPO }}
              className="relative max-h-[92svh] w-full max-w-xl overflow-y-auto rounded-[2rem] border border-bone/10 bg-ink-2 p-6 text-bone sm:p-10"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fermer"
                className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-bone/10 transition-colors hover:bg-ember hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-4 pr-12">
                {selected.kind === "Badge" ? (
                  <div
                    className="flex h-20 w-20 shrink-0 items-center justify-center bg-linear-to-br from-ember to-ember-deep"
                    style={{ clipPath: HEX }}
                  >
                    <BadgeCheck className="h-8 w-8 text-ink" />
                  </div>
                ) : (
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-ember text-ink">
                    <Award className="h-7 w-7" />
                  </span>
                )}
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ember">{selected.kind}</p>
              </div>

              <h3 id="credential-title" className="mt-6 text-3xl font-bold leading-tight tracking-[-0.04em] sm:text-4xl">
                {selected.item.title}
              </h3>
              <p className="mt-2 text-smoke">
                Délivré par <span className="text-bone">{selected.item.issuer}</span> · {selected.item.date}
              </p>

              {selected.item.description && (
                <p className="mt-6 leading-relaxed text-bone/80">{selected.item.description}</p>
              )}

              {(selected.item.duration || selected.item.credentialId) && (
                <dl className="mt-6 grid grid-cols-2 border-y border-bone/10 font-mono text-xs">
                  {selected.item.duration && (
                    <div className="border-r border-bone/10 py-4 pr-4">
                      <dt className="flex items-center gap-1.5 uppercase tracking-[0.18em] text-smoke">
                        <Timer className="h-3.5 w-3.5" /> Durée
                      </dt>
                      <dd className="mt-1.5 text-sm text-bone">{selected.item.duration}</dd>
                    </div>
                  )}
                  {selected.item.credentialId && (
                    <div className="py-4 pl-4">
                      <dt className="flex items-center gap-1.5 uppercase tracking-[0.18em] text-smoke">
                        <Hash className="h-3.5 w-3.5" /> Identifiant
                      </dt>
                      <dd className="mt-1.5 break-all text-sm text-bone">{selected.item.credentialId}</dd>
                    </div>
                  )}
                </dl>
              )}

              {selected.item.skills && selected.item.skills.length > 0 && (
                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-smoke">Compétences validées</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {selected.item.skills.map((skill) => (
                      <li key={skill} className="rounded-full border border-bone/15 px-3 py-1 text-xs text-bone/85">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selected.item.url && (
                <a
                  href={selected.item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-8 flex w-full items-center justify-between rounded-full bg-ember py-2 pl-6 pr-2 font-semibold text-ink transition-colors duration-500 hover:bg-bone"
                >
                  <span>Vérifier l&apos;authenticité</span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-bone transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </a>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
