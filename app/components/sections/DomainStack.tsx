"use client";

import { Check } from "lucide-react";
import { cn } from "@/app/lib/cn";
import { domains } from "@/app/components/sections/SkillsCircuit";
import { RevealLines } from "@/app/components/ui/Reveal";
import SectionLabel from "@/app/components/ui/SectionLabel";

/** One card per domain, each in a color of the logo. */
const tones = [
  { card: "bg-rust text-bone", soft: "text-bone/80", line: "border-bone/25" },
  { card: "bg-ember text-ink", soft: "text-ink/80", line: "border-ink/25" },
  { card: "bg-bone text-ink", soft: "text-stone", line: "border-ink/20" },
  { card: "bg-ink-3 text-bone", soft: "text-bone/75", line: "border-bone/20" },
];

export default function DomainStack({ index = "03" }: { index?: string }) {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionLabel index={index}>Ce que je construis</SectionLabel>
        <RevealLines
          as="h2"
          className="mt-8 text-[clamp(2.4rem,5vw,5.2rem)] font-bold leading-[0.92] tracking-[-0.05em]"
          lines={[
            "Quatre métiers,",
            <span key="accent" className="font-serif font-normal italic tracking-[-0.02em] text-ember">
              un seul interlocuteur.
            </span>,
          ]}
        />
      </div>

      {/* Desktop: each card sticks a little lower than the previous one, so they pile up while scrolling. */}
      <div className="mt-14 space-y-3 px-2 sm:px-4 lg:space-y-10">
        {domains.map((domain, i) => {
          const tone = tones[i % tones.length];
          const Icon = domain.icon;
          return (
            <article
              key={domain.id}
              style={{ top: `${5.5 + i * 1.5}rem` }}
              className={cn(
                "rounded-[2rem] p-7 sm:rounded-[3rem] sm:p-12 lg:sticky lg:grid lg:min-h-[33rem] lg:grid-cols-12 lg:gap-12 lg:p-14",
                tone.card
              )}
            >
              <div className="flex flex-col justify-between gap-10 lg:col-span-7">
                <Icon className="h-12 w-12 sm:h-16 sm:w-16" strokeWidth={1.25} aria-hidden="true" />
                <div>
                  <h3 className="text-[clamp(2.3rem,5vw,5.2rem)] font-bold leading-[0.92] tracking-[-0.05em]">
                    {domain.title}
                  </h3>
                  <p className={cn("mt-4 text-lg", tone.soft)}>{domain.subtitle}</p>
                </div>
              </div>

              <div className="mt-10 flex flex-col justify-between gap-8 lg:col-span-5 lg:mt-0">
                <p className="text-lg leading-relaxed">{domain.desc}</p>
                <ul className={cn("border-t", tone.line)}>
                  {domain.highlights.map((item) => (
                    <li key={item} className={cn("flex gap-3 border-b py-3.5", tone.line)}>
                      <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className={cn("font-medium leading-relaxed", tone.soft)}>
                  {domain.techs.map((tech) => tech.name).join(", ")}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
