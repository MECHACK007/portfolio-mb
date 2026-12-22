"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/app/lib/cn";
import { toolCategories, tools, type Tool, type ToolCategory } from "@/app/lib/tools";
import { FadeIn, RevealLines } from "@/app/components/ui/Reveal";
import SectionLabel from "@/app/components/ui/SectionLabel";

function sizeFor(weight: number) {
  if (weight >= 4) return "text-[clamp(4.2rem,11vw,10.5rem)]";
  if (weight >= 2) return "text-[clamp(2.5rem,5.6vw,5.4rem)]";
  if (weight === 1) return "text-[clamp(1.9rem,3.9vw,3.7rem)]";
  return "text-[clamp(1.4rem,2.5vw,2.3rem)]";
}

export default function ToolWall({ index = "02" }: { index?: string }) {
  const [category, setCategory] = useState<ToolCategory | null>(null);
  const [active, setActive] = useState<Tool>(tools[0]);

  const selectCategory = (id: ToolCategory | null) => {
    setCategory(id);
    if (id && active.category !== id) setActive(tools.find((tool) => tool.category === id) ?? active);
  };

  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionLabel index={index}>Mes outils</SectionLabel>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <RevealLines
            as="h2"
            className="text-[clamp(2.4rem,5vw,5.2rem)] font-bold leading-[0.92] tracking-[-0.05em]"
            lines={[
              "Des outils,",
              <span key="accent" className="font-serif font-normal italic tracking-[-0.02em] text-ember">
                et des preuves.
              </span>,
            ]}
          />
          <p className="max-w-sm text-smoke">
            Plus un nom est grand, plus je m&apos;en suis servi dans les projets de ce portfolio. Choisissez-en un pour
            voir où.
          </p>
        </div>

        <div role="group" aria-label="Filtrer les outils" className="mt-10 flex flex-wrap gap-2">
          {[{ id: null, name: "Tout" }, ...toolCategories].map((item) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => selectCategory(item.id)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-300",
                category === item.id ? "border-bone bg-bone text-ink" : "border-bone/20 text-bone hover:border-bone"
              )}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="mt-12 lg:grid lg:grid-cols-12 lg:gap-12">
          <FadeIn className="lg:col-span-8">
            <ul className="flex flex-wrap items-baseline gap-x-[0.9rem] gap-y-2 sm:gap-x-7 sm:gap-y-3">
              {tools.map((tool) => {
                const selected = tool.name === active.name;
                const dimmed = category !== null && tool.category !== category;
                return (
                  <li key={tool.name}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActive(tool)}
                      onFocus={() => setActive(tool)}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse" && !dimmed) setActive(tool);
                      }}
                      className={cn(
                        "whitespace-nowrap py-1 font-display font-bold tracking-[-0.05em] transition-[color,opacity] duration-300",
                        sizeFor(tool.weight),
                        "leading-[0.95]", // after the size: tailwind-merge drops an earlier leading
                        selected ? "text-ember" : "text-bone",
                        dimmed && "opacity-15"
                      )}
                    >
                      {tool.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </FadeIn>

          {/* Follows the reader: beside the wall on desktop, docked at the bottom on small screens. */}
          <aside
            aria-live="polite"
            className="sticky bottom-3 z-10 mt-10 rounded-3xl bg-bone p-5 pr-24 text-ink lg:bottom-auto lg:top-28 lg:col-span-4 lg:mt-0 lg:min-h-[27rem] lg:self-start lg:p-8"
          >
            <p className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-rust lg:block">
              {toolCategories.find((item) => item.id === active.category)?.name}
            </p>
            <p className="font-display text-2xl font-bold tracking-[-0.045em] lg:mt-4 lg:text-5xl">{active.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-stone lg:mt-4 lg:text-lg">{active.use}</p>

            {active.weight > 0 && (
              <div className="mt-3 lg:mt-8">
                <p className="hidden text-sm font-semibold lg:block">Utilisé dans</p>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 lg:mt-2 lg:block lg:divide-y lg:divide-ink/15 lg:border-y lg:border-ink/15">
                  {active.projects.map((project) => (
                    <li key={project.slug}>
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="group flex items-center justify-between gap-2 text-sm font-semibold text-rust transition-colors hover:text-ink lg:py-3 lg:text-base"
                      >
                        {project.title}
                        <ArrowUpRight className="hidden h-4 w-4 shrink-0 lg:block transition-transform duration-300 group-hover:rotate-45" />
                      </Link>
                    </li>
                  ))}
                  {active.thisSite && <li className="text-sm font-semibold lg:py-3 lg:text-base">Ce portfolio</li>}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
