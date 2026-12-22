"use client";

import Link from "next/link";
import { ArrowUpRight, Bot, CodeXml, Plug, Smartphone, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/app/lib/cn";
import { FadeIn, RevealLines } from "@/app/components/ui/Reveal";
import SectionLabel from "@/app/components/ui/SectionLabel";

type Domain = {
  id: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  desc: string;
  techs: { name: string; tag: string }[];
  highlights: string[];
};

export const domains: Domain[] = [
  {
    id: "web",
    icon: CodeXml,
    title: "Frontend Web Modern",
    subtitle: "Web Application & SSR High Performance",
    desc: "Conception de Web Apps sur-mesure ultra réactives, optimisées SEO, avec des temps de chargement éclair et une expérience utilisateur sans couture.",
    techs: [
      { name: "Next.js 16", tag: "App Router" },
      { name: "React 19", tag: "Server Components" },
      { name: "TypeScript", tag: "Type Safe" },
      { name: "Tailwind CSS v4", tag: "Styling" },
      { name: "JavaScript", tag: "ES6+" },
      { name: "Figma", tag: "UI Design" },
    ],
    highlights: [
      "Architecture Clean Code & composants réutilisables",
      "SSR / SSG pour un référencement Google maximal",
      "Animations fluides 60 FPS avec Framer Motion",
    ],
  },
  {
    id: "mobile",
    icon: Smartphone,
    title: "Développement Mobile Cross-Platform",
    subtitle: "Applications iOS & Android Natives",
    desc: "Création d'applications mobiles fluides avec intégration directe de passerelles de paiement locales (Mobile Money) et notifications push en temps réel.",
    techs: [
      { name: "Flutter", tag: "Cross-Platform" },
      { name: "Dart", tag: "Core Language" },
      { name: "Mobile Money", tag: "Airtel / MTN API" },
      { name: "Firebase", tag: "Auth & Firestore" },
      { name: "REST APIs", tag: "Sync Data" },
    ],
    highlights: [
      "Interface utilisateur native sur iOS et Android",
      "Paiements Mobile Money automatisés et sécurisés",
      "Mode offline-first avec synchronisation automatique",
    ],
  },
  {
    id: "backend",
    icon: Plug,
    title: "Backend & Architectures API",
    subtitle: "Microservices, REST & Datastores",
    desc: "Architectures serveurs robustes et scalables, capables de traiter des milliers de requêtes simultanées avec authentification sécurisée.",
    techs: [
      { name: "Node.js", tag: "Runtime" },
      { name: "Express.js", tag: "API Framework" },
      { name: "PHP", tag: "Backend Web" },
      { name: "MySQL", tag: "SQL Relational" },
      { name: "PostgreSQL", tag: "SQL Advanced" },
      { name: "Supabase", tag: "Auth & Database" },
      { name: "Docker", tag: "Containers" },
    ],
    highlights: [
      "Sécurité renforcée (JWT, CORS, Rate Limiting, Sanitization)",
      "Gestion optimisée des bases de données relationnelles",
      "Déploiement containerisé et CI/CD automatisé",
    ],
  },
  {
    id: "ai",
    icon: Bot,
    title: "IA, Prompting & Automation",
    subtitle: "Workflows Intelligents & Modèles Génératifs",
    desc: "Intégration de modèles de langage avancés (OpenAI / Claude) dans vos outils métier pour automatiser les tâches répétitives et booster la productivité.",
    techs: [
      { name: "OpenAI API", tag: "GPT-4o Integration" },
      { name: "Prompt IA", tag: "Engineering" },
      { name: "Automation", tag: "Scripts & Bots" },
      { name: "Claude", tag: "Anthropic" },
      { name: "Agentic AI", tag: "Autonomous Agents" },
      { name: "JSON Structured", tag: "Parsed Outputs" },
    ],
    highlights: [
      "Génération automatique de contenu et réponses intelligentes",
      "Fine-tuning des prompts pour des résultats ultra précis",
      "Pipelines d'automatisation d'actions répétitives",
    ],
  },
];

/** Logo colors, one per panel. */
const tones = ["bg-rust text-bone", "bg-ember text-ink", "bg-ink-3 text-bone", "bg-ink text-bone"];

export default function SkillsCircuit({ index = "02" }: { index?: string }) {
  const [active, setActive] = useState<string>(domains[0].id);

  return (
    <section className="relative mx-2 overflow-clip rounded-[2rem] bg-bone py-20 text-ink sm:mx-4 sm:rounded-[3rem] sm:py-28">
      <div className="container-x">
        <SectionLabel index={index} tone="light">
          Mes domaines
        </SectionLabel>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <RevealLines
            as="h2"
            className="text-[clamp(2.4rem,6vw,6rem)] font-bold leading-[0.9] tracking-[-0.05em]"
            lines={[
              "Domaines de",
              <span key="accent">
                <span className="pr-[0.14em] font-serif font-normal italic tracking-[-0.02em] text-rust">maîtrise</span> &amp; impact
              </span>,
            ]}
          />
          <Link href="/competences" className="group flex items-center gap-2 pb-2 text-lg font-semibold">
            <span className="link-underline pb-0.5">Voir tous mes outils</span>
            <ArrowUpRight className="h-5 w-5 transition-transform duration-500 group-hover:rotate-45" />
          </Link>
        </div>

        {/* Row of panels on desktop, stacked accordion on small screens. */}
        <FadeIn className="mt-12 flex flex-col gap-2 lg:h-[32rem] lg:flex-row lg:gap-3">
          {domains.map((domain, i) => (
            <DomainPanel
              key={domain.id}
              domain={domain}
              tone={tones[i % tones.length]}
              open={domain.id === active}
              onOpen={() => setActive(domain.id)}
            />
          ))}
        </FadeIn>
      </div>
    </section>
  );
}

type PanelProps = { domain: Domain; tone: string; open: boolean; onOpen: () => void };

function DomainPanel({ domain, tone, open, onOpen }: PanelProps) {
  const Icon = domain.icon;
  const contentId = `domaine-${domain.id}`;

  return (
    <article
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && window.matchMedia("(min-width: 1024px)").matches) onOpen();
      }}
      className={cn(
        "relative overflow-hidden rounded-[1.5rem] transition-[flex-grow] duration-700 ease-expo lg:min-w-0 lg:basis-0 lg:rounded-[2rem]",
        tone,
        open ? "lg:grow-[7]" : "lg:grow"
      )}
    >
      <h3 className="lg:absolute lg:inset-0">
        <button
          type="button"
          onClick={onOpen}
          onFocus={onOpen}
          aria-expanded={open}
          aria-controls={contentId}
          className="flex w-full items-center gap-4 p-5 text-left lg:h-full lg:flex-col lg:items-start lg:justify-between lg:p-8"
        >
          <Icon className="h-8 w-8 shrink-0 lg:h-10 lg:w-10" strokeWidth={1.4} aria-hidden="true" />
          <span
            className={cn(
              "font-display text-xl font-bold leading-tight tracking-[-0.035em] transition-opacity duration-300 lg:rotate-180 lg:whitespace-nowrap lg:text-2xl lg:[writing-mode:vertical-rl]",
              open && "lg:opacity-0"
            )}
          >
            {domain.title}
          </span>
        </button>
      </h3>

      {/* Fixed width on desktop so the text never reflows while the panel opens. */}
      <div
        id={contentId}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-expo lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[36rem] xl:w-[50rem]",
          open ? "grid-rows-[1fr] opacity-100 lg:delay-200" : "grid-rows-[0fr] opacity-0 lg:duration-150"
        )}
      >
        <div className="min-h-0 overflow-hidden lg:flex lg:flex-col lg:justify-end lg:p-8 lg:pt-24">
          <div className="px-5 pb-7 lg:p-0">
            <p
              aria-hidden="true"
              className="hidden font-display text-[clamp(3rem,4.9vw,5rem)] font-bold leading-[0.9] tracking-[-0.05em] lg:block"
            >
              {domain.title}
            </p>
            <p className="max-w-2xl text-lg leading-relaxed lg:mt-6">{domain.desc}</p>
            <p className="mt-6 border-t border-current/25 pt-5 font-semibold leading-relaxed">
              {domain.techs.map((tech) => tech.name).join(", ")}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
