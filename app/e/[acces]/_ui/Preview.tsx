"use client";

import { BadgeCheck, Award, Check, ImageOff, MapPin } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { domainIcons } from "@/app/components/ui/domainIcons";
import type { About, Credential, Diploma, Docs, Domain, DocKey, Experience, Hero, Project, Settings, SiteImage, Technology } from "@/app/lib/content/schema";
import { ACCENT, accented, titleLines } from "@/app/lib/text";
import type { Json } from "./config";

/** Aperçu fidèle aux couleurs et aux polices du site, mis à jour à chaque frappe. */
export default function Preview({ docKey, value }: { docKey: DocKey; value: Json }) {
  const content = render(docKey, value);
  return content && <div className="overflow-hidden rounded-[1.75rem] bg-ink [overflow-wrap:anywhere]">{content}</div>;
}

export const hasPreview = (key: DocKey) => key !== "home" && key !== "pages";

function render(key: DocKey, value: Json): ReactNode {
  switch (key) {
    case "hero":
      return <HeroPreview {...(value as Hero)} />;
    case "about":
      return <AboutPreview {...(value as About)} />;
    case "experiences":
      return <ExperiencePreview {...(value as Experience)} />;
    case "diplomas":
      return <DiplomaPreview {...(value as Diploma)} />;
    case "credentials":
      return <CredentialPreview {...(value as Credential)} />;
    case "projects":
      return <ProjectPreview {...(value as Project)} />;
    case "technologies":
      return <TechnologyPreview {...(value as Technology)} />;
    case "domains":
      return <DomainPreview {...(value as Domain)} />;
    case "settings":
      return <SettingsPreview {...(value as Settings)} />;
    default:
      return null;
  }
}

function Photo({ image, className, children }: { image: SiteImage | null; className: string; children?: ReactNode }) {
  return (
    <div className={`relative overflow-hidden bg-ink-3 ${className}`}>
      {image ? (
        <Image src={image.src} fill alt="" sizes="420px" style={{ objectPosition: `${image.x}% ${image.y}%` }} className="object-cover" />
      ) : (
        <ImageOff aria-hidden="true" className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-smoke" />
      )}
      {children}
    </div>
  );
}

const Lines = ({ text, className }: { text: string; className?: string }) =>
  titleLines(text, className).map((line, index) => (
    <span key={index} className="block">
      {line}
    </span>
  ));

const Chips = ({ items }: { items: Docs["home"]["services"] }) => (
  <ul className="flex flex-wrap gap-1.5">
    {items.filter(Boolean).map((item, index) => (
      <li key={index} className="rounded-full border border-bone/15 px-2.5 py-1 text-xs text-bone/80">
        {item}
      </li>
    ))}
  </ul>
);

function HeroPreview({ photo, title, intro, available, availability, highlights, caption, stats }: Hero) {
  return (
    <div className="p-6">
      <p className="flex items-center gap-2 text-xs">
        <span className={`h-2 w-2 rounded-full ${available ? "bg-emerald-400" : "bg-amber-400"}`} /> {availability}
      </p>
      <Photo image={photo} className="mx-auto mt-5 aspect-[5/6] w-3/5 rounded-b-2xl rounded-t-full">
        <span className="absolute inset-0 bg-linear-to-t from-ink/75 via-transparent to-transparent" />
        <span className="absolute inset-x-3 bottom-3 text-center text-[10px] text-bone/85">{caption}</span>
      </Photo>
      <p className="mt-6 font-display text-[2.6rem] font-bold leading-[0.88] tracking-[-0.05em]">
        <Lines text={title} />
      </p>
      <p className="mt-5 text-sm text-smoke">{accented(intro, "font-medium text-bone")}</p>
      <div className="mt-4">
        <Chips items={highlights} />
      </div>
      {stats.length > 0 && (
        <div className="mt-6 flex justify-between gap-4 border-t border-bone/10 pt-5">
          {stats.map((stat) => (
            <div key={stat.id} className="min-w-0">
              <p className="font-display text-3xl font-bold tracking-[-0.05em]">
                {stat.value}
                <span className="text-ember">{stat.suffix}</span>
              </p>
              <p className="text-xs text-smoke">{stat.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AboutPreview({ photo, badge, tagline, title, text, skills }: About) {
  return (
    <>
      <Photo image={photo} className="aspect-[6/5]">
        <div className="absolute inset-0 bg-linear-to-t from-ink via-transparent to-transparent" />
        {badge && <span className="absolute left-4 top-4 rounded-full bg-ink/60 px-3 py-1 text-xs">{badge}</span>}
        <div className="absolute bottom-3 left-6">
          <p className="font-display text-3xl font-bold tracking-[-0.05em]">
            Rosca<span className="text-ember">.</span>
          </p>
          <p className="font-serif italic text-bone/80">{tagline}</p>
        </div>
      </Photo>
      <div className="p-6">
        <p className="font-display text-3xl font-bold leading-[0.95] tracking-[-0.045em]">
          <Lines text={title} />
        </p>
        <p className="mt-4 font-display font-medium leading-snug">{accented(text, "text-ember")}</p>
        <ul className="mt-5 divide-y divide-bone/10 border-y border-bone/10">
          {skills.filter(Boolean).map((skill, index) => (
            <li key={index} className="flex items-center gap-2 py-2 text-sm text-bone/85">
              <Check className="h-4 w-4 shrink-0 text-ember" /> {skill}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function ExperiencePreview({ period, role, company, location, desc, tags }: Experience) {
  return (
    <div className="p-6">
      <p className="text-sm text-ember">{period || "Période"}</p>
      <p className="mt-2 font-display text-2xl font-bold leading-tight tracking-[-0.035em]">{role || "Intitulé du poste"}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 text-sm">
        {company || "Entreprise"}
        {location && (
          <span className="flex items-center gap-1 text-smoke">
            <MapPin className="h-3.5 w-3.5 text-ember" /> {location}
          </span>
        )}
      </p>
      <p className="my-4 whitespace-pre-line text-sm leading-relaxed text-bone/75">{desc}</p>
      <Chips items={tags} />
    </div>
  );
}

function DiplomaPreview({ date, title, issuer, description }: Diploma) {
  return (
    <div className="border-l-[3px] border-ember p-6">
      <p className="text-sm text-ember">{date || "Années"}</p>
      <p className="mt-2 font-display text-2xl font-bold leading-tight tracking-[-0.03em]">{title || "Intitulé du diplôme"}</p>
      <p className="mt-1 text-sm text-bone/70">{issuer || "Établissement"}</p>
      <p className="mt-3 text-sm leading-relaxed text-smoke">{description}</p>
    </div>
  );
}

function CredentialPreview({ kind, title, issuer, date, image, description, skills }: Credential) {
  const Icon = kind === "badge" ? BadgeCheck : Award;
  return (
    <div className="p-6">
      <div className="flex items-start justify-between gap-4">
        {image ? (
          <Image src={image.src} width={image.width} height={image.height} alt="" sizes="240px" className="h-28 w-auto max-w-[70%] rounded-xl object-contain object-left" />
        ) : (
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ember text-ink">
            <Icon className="h-6 w-6" />
          </span>
        )}
        <span className="text-sm text-smoke">{date}</span>
      </div>
      <p className="mt-10 text-sm font-semibold text-ember">{kind === "badge" ? "Badge" : "Certificat"}</p>
      <p className="mt-1 font-display text-2xl font-bold leading-tight tracking-[-0.03em]">{title || "Intitulé"}</p>
      <p className="mt-1 text-smoke">{issuer || "Organisme"}</p>
      <p className="my-4 text-sm leading-relaxed text-bone/75">{description}</p>
      <Chips items={skills} />
    </div>
  );
}

function ProjectPreview({ image, title, subtitle, description, tags, category, year, color }: Project) {
  return (
    <div style={{ background: `radial-gradient(90% 60% at 70% 20%, ${color}66, transparent 75%)` }} className="p-4">
      <Photo image={image} className="aspect-[4/3] rounded-2xl">
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full bg-ink/70 px-2.5 py-1 text-[11px]">
              {tag}
            </span>
          ))}
        </div>
      </Photo>
      <div className="p-3 pt-5">
        <p className="text-sm text-smoke">{[category, year].filter(Boolean).join(", ")}</p>
        <p className="mt-1 font-display text-3xl font-bold leading-none tracking-[-0.045em]">{title || "Nom du projet"}</p>
        <p className="mt-2 font-serif text-lg italic leading-snug text-ember">{subtitle}</p>
        <p className="mt-3 text-sm leading-relaxed text-bone/80">{description}</p>
      </div>
    </div>
  );
}

function TechnologyPreview({ name, use, marquee }: Technology) {
  return (
    <>
      <div className="bg-bone p-6 text-ink">
        <p className="font-display text-4xl font-bold tracking-[-0.045em]">{name || "Nom"}</p>
        <p className="mt-2 text-stone">{use || "À quoi elle vous sert"}</p>
      </div>
      {marquee && (
        <p className="overflow-hidden whitespace-nowrap bg-ember px-6 py-3 font-display text-4xl font-bold uppercase leading-none tracking-[-0.04em] text-ink">
          {`${name} ✦ ${name} ✦ ${name}`}
        </p>
      )}
    </>
  );
}

function DomainPreview({ icon, title, subtitle, desc, highlights, techs }: Domain) {
  const Icon = domainIcons[icon];
  return (
    <div className="bg-rust p-6">
      <Icon className="h-10 w-10" strokeWidth={1.25} />
      <p className="mt-10 font-display text-3xl font-bold leading-[0.95] tracking-[-0.045em]">{title || "Nom du domaine"}</p>
      <p className="mt-2 text-bone/80">{subtitle}</p>
      <p className="mt-5 text-sm leading-relaxed">{desc}</p>
      <ul className="mt-4 border-t border-bone/25 text-sm">
        {highlights.filter(Boolean).map((item, index) => (
          <li key={index} className="flex gap-2 border-b border-bone/25 py-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0" /> {item}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm font-medium text-bone/80">{techs.join(", ")}</p>
    </div>
  );
}

function SettingsPreview({ seoTitle, seoDescription, footerTitle, footerText, email, city, country, socials }: Settings) {
  return (
    <>
      <div className="bg-bone p-6 text-ink">
        <p className="text-sm text-stone">Dans Google</p>
        <p className="mt-2 text-xl leading-tight text-rust">{seoTitle}</p>
        <p className="mt-1 line-clamp-3 text-sm text-stone">{seoDescription}</p>
      </div>
      <div className="p-6">
        <p className="font-display text-2xl font-bold leading-none tracking-[-0.04em]">{accented(footerTitle, `${ACCENT} text-ember`)}</p>
        <p className="mt-3 text-sm text-smoke">{footerText}</p>
        <p className="mt-5 font-display font-semibold">{email}</p>
        <p className="mt-3 text-sm text-bone/80">
          {city}, {country}
        </p>
        <p className="mt-1 text-sm text-bone/80">{[...socials.map((social) => social.label), "WhatsApp"].filter(Boolean).join(", ")}</p>
      </div>
    </>
  );
}
