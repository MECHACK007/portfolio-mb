import { z } from "zod";

/** Forme de chaque rubrique du site modifiable depuis l'espace admin. Tout ce qui entre en base passe par ici. */

const text = (max: number) => z.string().trim().max(max, `${max} caractères au maximum.`);
const required = (max: number) => text(max).min(1, "Ce champ est obligatoire.");
const tags = (max = 30, length = 80) => z.array(required(length)).max(max, `${max} éléments au maximum.`);
const id = z.string().regex(/^[\w-]{1,80}$/);
// http(s) uniquement : un lien « javascript: » exécuterait du code chez le visiteur.
const link = text(500).refine((value) => value === "" || /^https?:\/\/[^\s]+$/i.test(value), "Le lien doit commencer par https://");

const image = z
  .object({
    src: z.string().regex(/^\/(images|media)\/[\w-]+(\/[\w-]+)*(\.[a-z]+)?$/),
    width: z.number().int().positive().max(20_000),
    height: z.number().int().positive().max(20_000),
    blur: z.string().max(3000).regex(/^data:image\/webp;base64,[\w+/=]+$/),
    /** Point important de la photo, en %, gardé visible quand elle est recadrée. */
    x: z.number().min(0).max(100),
    y: z.number().min(0).max(100),
  })
  .nullable();

const file = z
  .object({ src: z.string().regex(/^\/(media\/[\w-]+|[\w-]+\.pdf)$/), name: required(120) })
  .nullable();

const list = <T extends z.ZodType>(item: T, max: number) =>
  z.object({ items: z.array(item).max(max, `${max} éléments au maximum.`) });

export const HOME_SECTIONS = [
  "marquee",
  "stats",
  "domains",
  "about",
  "projects",
  "technologies",
  "credentials",
  "reviews",
] as const;
export const DOMAIN_ICONS = ["code", "mobile", "plug", "bot", "server", "shield", "palette", "chart"] as const;
export const TOOL_CATEGORIES = ["web", "mobile", "backend", "ia"] as const;

const page = z.object({ title: required(160), description: required(600) });

export const schemas = {
  hero: z.object({
    photo: image,
    available: z.boolean(),
    availability: required(40),
    availabilityNote: text(80),
    role: required(80),
    title: required(160),
    intro: required(400),
    highlights: tags(6),
    caption: text(60),
    stats: z
      .array(
        z.object({
          id,
          label: required(40),
          value: z.number({ error: "Indiquez un nombre." }).int("Nombre entier uniquement.").min(0).max(999_999),
          suffix: text(4),
          sublabel: text(80),
        })
      )
      .max(3, "3 chiffres au maximum."),
  }),
  about: z.object({
    photo: image,
    badge: text(60),
    tagline: text(80),
    skills: tags(8, 120),
    title: required(160),
    text: required(1200),
    cv: file,
  }),
  experiences: list(
    z.object({
      id,
      visible: z.boolean(),
      period: required(60),
      role: required(120),
      company: required(120),
      location: text(80),
      desc: text(1200),
      tags: tags(),
    }),
    30
  ),
  diplomas: list(
    z.object({
      id,
      visible: z.boolean(),
      title: required(160),
      issuer: required(160),
      date: required(60),
      description: text(1200),
    }),
    30
  ),
  credentials: list(
    z.object({
      id,
      visible: z.boolean(),
      kind: z.enum(["certificat", "badge"]),
      title: required(160),
      issuer: required(160),
      date: required(60),
      image,
      description: text(1200),
      skills: tags(),
      duration: text(40),
      credentialId: text(120),
      url: link,
      /** Aussi montré dans « Diplômes & formations » sur l'accueil. */
      inFormation: z.boolean(),
    }),
    100
  ),
  projects: list(
    z.object({
      id,
      visible: z.boolean(),
      featured: z.boolean(),
      slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Minuscules, chiffres et tirets uniquement.").max(80),
      title: required(80),
      subtitle: required(160),
      image,
      color: z.string().regex(/^#[0-9a-f]{6}$/i),
      description: required(400),
      longDescription: required(3000),
      challenge: text(1200),
      solution: text(1200),
      domain: text(80),
      url: link,
      githubUrl: link,
      tags: tags(8),
      category: required(60),
      year: required(20),
      version: text(20),
      author: text(80),
      isHosted: z.boolean(),
      statusText: text(80),
      features: tags(12, 200),
      techStack: tags(),
    }),
    60
  ).superRefine(({ items }, ctx) => {
    items.forEach((item, index) => {
      if (items.findIndex((other) => other.slug === item.slug) !== index) {
        ctx.addIssue({ code: "custom", path: ["items", index, "slug"], message: "Un autre projet a déjà cette adresse." });
      }
    });
  }),
  technologies: list(
    z.object({
      id,
      visible: z.boolean(),
      name: required(40),
      category: z.enum(TOOL_CATEGORIES),
      use: required(160),
      aliases: tags(10),
      thisSite: z.boolean(),
      marquee: z.boolean(),
    }),
    80
  ).superRefine(({ items }, ctx) => {
    items.forEach((item, index) => {
      if (items.findIndex((other) => other.name === item.name) !== index) {
        ctx.addIssue({ code: "custom", path: ["items", index, "name"], message: "Cette technologie existe déjà." });
      }
    });
  }),
  domains: list(
    z.object({
      id,
      visible: z.boolean(),
      icon: z.enum(DOMAIN_ICONS),
      title: required(80),
      subtitle: text(120),
      desc: required(600),
      techs: tags(12),
      highlights: tags(6, 160),
    }),
    6
  ),
  home: z.object({
    sections: z
      .array(z.object({ id: z.enum(HOME_SECTIONS), visible: z.boolean(), label: text(60), title: text(160) }))
      .length(HOME_SECTIONS.length)
      .refine((items) => new Set(items.map((item) => item.id)).size === items.length, "Section en double."),
    services: tags(12),
    ctaTitle: required(160),
    ctaText: required(400),
  }),
  pages: z.object({
    competences: page.extend({ toolsTitle: required(160), domainsTitle: required(160) }),
    portfolio: page.extend({ highlights: tags(5) }),
    certificats: page,
    temoignage: page,
    contact: page.extend({ highlights: tags(5) }),
  }),
  settings: z.object({
    email: z.string().trim().max(200).pipe(z.email("Adresse email invalide.")),
    whatsapp: z
      .string()
      .transform((value) => value.replace(/[\s+().-]/g, ""))
      .pipe(z.string().regex(/^\d{8,15}$/, "Numéro au format international, par exemple 242 06 123 45 67.")),
    city: required(40),
    country: required(40),
    workMode: text(60),
    socials: z.array(z.object({ id, label: required(30), url: link.pipe(z.string().min(1, "Ce champ est obligatoire.")) })).max(8),
    footerTitle: required(160),
    footerText: required(400),
    seoTitle: required(70),
    seoDescription: required(200),
  }),
};

export type DocKey = keyof typeof schemas;
export type Docs = { [K in DocKey]: z.output<(typeof schemas)[K]> };
export const DOC_KEYS = Object.keys(schemas) as DocKey[];

export type SiteImage = NonNullable<z.output<typeof image>>;
export type SiteFile = NonNullable<z.output<typeof file>>;
export type Hero = Docs["hero"];
export type About = Docs["about"];
export type Experience = Docs["experiences"]["items"][number];
export type Diploma = Docs["diplomas"]["items"][number];
export type Credential = Docs["credentials"]["items"][number];
export type Project = Docs["projects"]["items"][number];
export type Technology = Docs["technologies"]["items"][number];
export type Domain = Docs["domains"]["items"][number];
export type HomeSection = Docs["home"]["sections"][number];
export type Settings = Docs["settings"];
