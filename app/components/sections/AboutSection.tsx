"use client";

import Image from "next/image";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { Check, Download } from "lucide-react";
import { useRef } from "react";
import Magnetic from "@/app/components/ui/Magnetic";
import RollText from "@/app/components/ui/RollText";
import { RevealLines, ScrollText } from "@/app/components/ui/Reveal";
import SectionLabel from "@/app/components/ui/SectionLabel";
import ExperienceTimeline from "./ExperienceTimeline";
import Formation from "./Formation";
import type { About, Diploma, Experience } from "@/app/lib/content/schema";
import { titleLines } from "@/app/lib/text";

type Props = {
  index: string;
  label: string;
  content: About;
  experiences: Experience[];
  formations: Omit<Diploma, "visible">[];
};

export default function AboutSection({ index, label, content, experiences, formations }: Props) {
  const { photo, cv } = content;
  const photoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: photoRef, offset: ["start end", "center center"] });
  const inset = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const clipPath = useMotionTemplate`inset(${inset}% ${inset}% ${inset}% ${inset}% round 2rem)`;
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.35, 1]);

  return (
    <section id="a-propos" className="relative overflow-clip py-24 sm:py-36">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <SectionLabel index={index}>{label}</SectionLabel>

            <motion.div
              ref={photoRef}
              style={{ clipPath }}
              className="relative mt-8 aspect-[4/5] overflow-hidden bg-ink-3 lg:aspect-[6/5]"
            >
              <motion.div style={{ scale: imageScale }} className="absolute inset-0">
                {photo && (
                  <Image
                    src={photo.src}
                    alt="Portrait de Rosca"
                    fill
                    placeholder="blur"
                    blurDataURL={photo.blur}
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    style={{ objectPosition: `${photo.x}% ${photo.y}%` }}
                    className="object-cover"
                  />
                )}
              </motion.div>
              <div className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/10 to-transparent" />
              <span className="absolute left-5 top-5 rounded-full border border-bone/20 bg-ink/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] backdrop-blur-md">
                {content.badge}
              </span>
              <div className="absolute inset-x-6 bottom-6">
                <p className="font-display text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
                  Rosca<span className="text-ember">.</span>
                </p>
                <p className="mt-1 font-serif text-lg italic text-bone/80">{content.tagline}</p>
              </div>
            </motion.div>

            <ul className="mt-6 divide-y divide-bone/10 border-y border-bone/10">
              {content.skills.map((skill) => (
                <li key={skill} className="flex items-center gap-3 py-2.5 text-sm text-bone/85">
                  <Check className="h-4 w-4 shrink-0 text-ember" />
                  {skill}
                </li>
              ))}
            </ul>

            {cv && (
              <Magnetic strength={0.12} className="mt-6 w-full">
                <a
                  href={cv.src}
                  download={cv.name}
                  className="group flex w-full items-center justify-between gap-4 rounded-full bg-ember py-2 pl-6 pr-2 font-semibold text-ink transition-colors duration-500 hover:bg-bone"
                >
                  <RollText>Télécharger mon CV (PDF)</RollText>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-bone transition-transform duration-500 group-hover:translate-y-0.5">
                    <Download className="h-4 w-4" />
                  </span>
                </a>
              </Magnetic>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 lg:pl-8">
          <RevealLines
            as="h2"
            className="text-[clamp(2.4rem,5.4vw,5.4rem)] font-bold leading-[0.92] tracking-[-0.05em]"
            lines={titleLines(content.title)}
          />

          <ScrollText
            className="mt-12 font-display text-[clamp(1.45rem,2.5vw,2.25rem)] font-medium leading-[1.25] tracking-[-0.025em]"
            text={content.text}
          />

          <div className="mt-24 space-y-24">
            {experiences.length > 0 && <ExperienceTimeline items={experiences} compact />}
            {formations.length > 0 && <Formation items={formations} />}
          </div>
        </div>
      </div>
    </section>
  );
}
