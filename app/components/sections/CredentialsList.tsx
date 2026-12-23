"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Award, BadgeCheck, GraduationCap, RotateCw } from "lucide-react";
import Image from "next/image";
import { useState, type PointerEvent } from "react";
import { EASE_EXPO } from "@/app/components/ui/Reveal";
import { cn } from "@/app/lib/cn";
import type { Credential, Diploma } from "@/app/lib/content/schema";

const kinds = {
  diplome: { label: "Diplôme", plural: "Diplômes", Icon: GraduationCap },
  certificat: { label: "Certificat", plural: "Certificats", Icon: Award },
  badge: { label: "Badge", plural: "Badges", Icon: BadgeCheck },
} as const;

type Kind = keyof typeof kinds;
type Filter = Kind | "tous";
type Entry = Omit<Diploma, "visible"> & Partial<Omit<Credential, "kind">> & { kind: Kind };

const TILT = { stiffness: 220, damping: 22 };

/** Page Certificats & Badges : cartes filtrables qui se retournent pour montrer le détail. */
export default function CredentialsList({ diplomas, credentials }: { diplomas: Diploma[]; credentials: Credential[] }) {
  const entries: Entry[] = [
    ...diplomas.map((item) => ({ ...item, kind: "diplome" as const })),
    ...credentials.filter((item) => item.kind === "certificat"),
    ...credentials.filter((item) => item.kind === "badge"),
  ];
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "tous", label: "Tous", count: entries.length },
    ...(Object.keys(kinds) as Kind[]).map((id) => ({
      id,
      label: kinds[id].plural,
      count: entries.filter((entry) => entry.kind === id).length,
    })),
  ];
  const [filter, setFilter] = useState<Filter>("tous");
  const visible = entries.filter((entry) => filter === "tous" || entry.kind === filter);

  return (
    <section
      aria-labelledby="titres"
      className="mx-2 mb-16 overflow-clip rounded-[2rem] bg-ink-2 py-12 sm:mx-4 sm:mb-24 sm:rounded-[3rem] sm:py-20"
    >
      <div className="container-x">
        <h2 id="titres" className="sr-only">
          Mes diplômes, certificats et badges
        </h2>

        <div role="group" aria-label="Filtrer par type" className="flex flex-wrap gap-2">
          {filters.map(({ id, label, count }) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
              className={cn(
                "relative rounded-full border px-5 py-2.5 font-semibold transition-colors duration-300",
                filter === id ? "border-transparent text-ink" : "border-bone/15 text-bone hover:border-ember"
              )}
            >
              {filter === id && (
                <motion.span
                  layoutId="credential-filter"
                  transition={{ duration: 0.5, ease: EASE_EXPO }}
                  className="absolute -inset-px rounded-full bg-ember"
                />
              )}
              <span className="relative">
                {label} <span className={filter === id ? "text-ink/70" : "text-smoke"}>{count}</span>
              </span>
            </button>
          ))}
        </div>

        <ul className="relative mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((item) => (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.5, ease: EASE_EXPO }}
              >
                <CredentialCard item={item} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {visible.length === 0 && (
          <p className="max-w-[60ch] pb-6 text-lg leading-relaxed text-smoke">
            Rien ici pour le moment. Les prochains obtenus s&apos;ajouteront avec leur lien de vérification.
          </p>
        )}
      </div>
    </section>
  );
}

function CredentialCard({ item }: { item: Entry }) {
  const [flipped, setFlipped] = useState(false);
  const reducedMotion = useReducedMotion();
  const { label, Icon } = kinds[item.kind];

  // Position du pointeur dans la carte, de 0 à 1.
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(y, [0, 1], [7, -7]), TILT);
  const rotateY = useSpring(useTransform(x, [0, 1], [-7, 7]), TILT);
  const glareX = useTransform(x, (v) => `${v * 100}%`);
  const glareY = useTransform(y, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(22rem circle at ${glareX} ${glareY}, rgb(227 154 59 / 0.22), transparent 70%)`;

  const handleMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width);
    y.set((event.clientY - rect.top) / rect.height);
  };
  const handleLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  // Les deux faces partagent la même case : la carte prend la hauteur de la plus longue.
  const faceClass =
    "col-start-1 row-start-1 flex flex-col overflow-hidden rounded-[1.5rem] p-7 [backface-visibility:hidden] sm:p-8";

  return (
    <article
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="group relative h-full [perspective:1200px]"
    >
      <motion.div style={{ rotateX, rotateY }} className="h-full [transform-style:preserve-3d]">
        <motion.div
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.8, ease: EASE_EXPO }}
          className="grid h-full min-h-[23rem] [transform-style:preserve-3d]"
        >
          <div aria-hidden={flipped} className={cn(faceClass, "relative border border-bone/10 bg-ink")}>
            <motion.span
              aria-hidden="true"
              style={{ background: glare }}
              className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
            <div className="relative flex items-start justify-between gap-4">
              {item.image ? (
                <Image
                  src={item.image.src}
                  width={item.image.width}
                  height={item.image.height}
                  alt=""
                  sizes="200px"
                  className="h-28 w-auto max-w-[70%] rounded-xl object-contain object-left"
                />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ember text-ink">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </span>
              )}
              <span className="text-sm text-smoke">{item.date}</span>
            </div>
            <div className="relative mt-auto pt-12">
              <p className="text-sm font-semibold text-ember">{label}</p>
              <h3 className="mt-2 text-[1.75rem] font-bold leading-tight tracking-[-0.03em]">{item.title}</h3>
              <p className="mt-2 text-smoke">{item.issuer}</p>
            </div>
            <p aria-hidden="true" className="relative mt-6 flex items-center gap-2 font-semibold text-bone">
              Voir le détail
              <RotateCw className="h-4 w-4 text-ember transition-transform duration-700 group-hover:rotate-180" />
            </p>
          </div>

          <div aria-hidden={!flipped} className={cn(faceClass, "bg-ember text-ink [transform:rotateY(180deg)]")}>
            <p className="text-xl font-bold leading-tight tracking-[-0.02em]">{item.title}</p>
            {item.description && <p className="mt-4 leading-relaxed">{item.description}</p>}
            {item.duration && <p className="mt-3 text-sm">Durée : {item.duration}</p>}
            {item.credentialId && <p className="mt-1 break-all text-sm">Identifiant : {item.credentialId}</p>}
            {item.skills && item.skills.length > 0 && (
              <ul aria-label="Compétences validées" className="mt-4 flex flex-wrap gap-2">
                {item.skills.map((skill) => (
                  <li key={skill} className="rounded-full border border-ink/40 px-3 py-1 text-sm font-medium">
                    {skill}
                  </li>
                ))}
              </ul>
            )}
            <p aria-hidden="true" className="mt-auto flex h-[4.5rem] items-end gap-2 font-semibold">
              <span className="flex h-11 items-center gap-2">
                <RotateCw className="h-4 w-4" /> Retourner
              </span>
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Un seul bouton, hors de la rotation : le focus reste en place quand la carte se retourne. */}
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-expanded={flipped}
        aria-label={`Détail : ${item.title}`}
        className="absolute inset-0 rounded-[1.5rem]"
      />
      {item.url && flipped && (
        <motion.a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Vérifier : ${item.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.3 }}
          className="absolute bottom-7 right-7 flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-semibold text-bone transition-colors hover:bg-rust sm:bottom-8 sm:right-8"
        >
          Vérifier <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </motion.a>
      )}
    </article>
  );
}
