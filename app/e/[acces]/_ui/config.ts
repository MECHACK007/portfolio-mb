import type { DocKey } from "@/app/lib/content/schema";
import { toolCategories } from "@/app/lib/content/tools";

export type Json = Record<string, unknown>;

export type Field = {
  /** Chemin dans la rubrique, par exemple « competences.title ». */
  name: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "title"
    | "accent"
    | "number"
    | "toggle"
    | "select"
    | "color"
    | "icon"
    | "tags"
    | "lines"
    | "image"
    | "file"
    | "rows"
    | "sections";
  hint?: string;
  placeholder?: string;
  rows?: number;
  /** Sur la moitié de la largeur. */
  half?: boolean;
  options?: [value: string, label: string][];
  suggest?: boolean;
  fields?: Field[];
  blank?: () => Json;
  max?: number;
  addLabel?: string;
};

export type Group = { title: string; description?: string; fields: Field[] };

export type ListConfig = {
  one: string;
  add: string;
  empty: string;
  blank: () => Json;
  title: (item: Json) => string;
  subtitle: (item: Json) => string;
  /** Nom du champ image, montré en vignette. */
  image?: string;
  /** Marque courte à droite de la ligne. */
  mark?: (item: Json) => string;
};

export type RubriqueConfig = { groups: Group[]; list?: ListConfig };

const s = (value: unknown) => String(value ?? "");
const id = () => crypto.randomUUID();
const ACCENT_HINT = "Une ligne par ligne. Sélectionnez un mot puis « Accent » pour le mettre en italique coloré.";

const visible: Field = { name: "visible", label: "Visible sur le site", type: "toggle" };

export const configs: Record<DocKey, RubriqueConfig> = {
  hero: {
    groups: [
      { title: "Photo", fields: [{ name: "photo", label: "Photo d'accueil", type: "image", hint: "Portrait vertical conseillé." }] },
      {
        title: "Accroche",
        fields: [
          { name: "title", label: "Grand titre", type: "title", rows: 3, hint: ACCENT_HINT },
          { name: "role", label: "Métier", type: "text", half: true },
          { name: "caption", label: "Légende de la photo", type: "text", half: true },
          { name: "intro", label: "Présentation", type: "accent", rows: 4 },
          { name: "highlights", label: "Points forts", type: "tags", hint: "6 au maximum." },
        ],
      },
      {
        title: "Disponibilité",
        fields: [
          { name: "available", label: "Je suis disponible", type: "toggle", hint: "Pastille verte si oui, orange sinon." },
          { name: "availability", label: "Texte", type: "text", half: true },
          { name: "availabilityNote", label: "Précision", type: "text", half: true },
        ],
      },
      {
        title: "Chiffres clés",
        description: "Affichés dans la section « Impact & résultats ».",
        fields: [
          {
            name: "stats",
            label: "Chiffres",
            type: "rows",
            max: 3,
            addLabel: "Ajouter un chiffre",
            blank: () => ({ id: id(), label: "", value: 0, suffix: "", sublabel: "" }),
            fields: [
              { name: "value", label: "Nombre", type: "number", half: true },
              { name: "suffix", label: "Suffixe", type: "text", half: true, placeholder: "+ ou %" },
              { name: "label", label: "Nom", type: "text", half: true },
              { name: "sublabel", label: "Explication", type: "text", half: true },
            ],
          },
        ],
      },
    ],
  },
  about: {
    groups: [
      {
        title: "Portrait",
        fields: [
          { name: "photo", label: "Photo « À propos »", type: "image" },
          { name: "badge", label: "Étiquette sur la photo", type: "text", half: true },
          { name: "tagline", label: "Phrase sous le nom", type: "text", half: true },
        ],
      },
      {
        title: "Présentation",
        fields: [
          { name: "title", label: "Titre", type: "title", rows: 3, hint: ACCENT_HINT },
          { name: "text", label: "Texte", type: "accent", rows: 6, hint: "Les mots accentués passent en orange." },
          { name: "skills", label: "Points clés", type: "lines", rows: 4, hint: "Un point par ligne, 8 au maximum." },
        ],
      },
      { title: "CV", fields: [{ name: "cv", label: "CV à télécharger", type: "file", hint: "PDF de 4 Mo au maximum. Vérifiez qu'il ne contient pas votre adresse postale." }] },
    ],
  },
  experiences: {
    list: {
      one: "poste",
      add: "Ajouter un poste",
      empty: "Ajoutez votre premier poste : il apparaîtra dans « Parcours professionnel ».",
      blank: () => ({ id: id(), visible: true, period: "", role: "", company: "", location: "", desc: "", tags: [] }),
      title: (item) => s(item.role),
      subtitle: (item) => [item.company, item.period].filter(Boolean).join(", "),
    },
    groups: [
      {
        title: "Poste",
        fields: [
          { name: "role", label: "Intitulé", type: "text" },
          { name: "company", label: "Entreprise ou client", type: "text", half: true },
          { name: "location", label: "Lieu ou mode", type: "text", half: true, placeholder: "Présentiel, Remote…" },
          { name: "period", label: "Période", type: "text", placeholder: "janvier-juin 2026" },
          { name: "desc", label: "Missions", type: "textarea", rows: 5 },
          { name: "tags", label: "Technologies utilisées", type: "tags", suggest: true },
          visible,
        ],
      },
    ],
  },
  diplomas: {
    list: {
      one: "diplôme",
      add: "Ajouter un diplôme",
      empty: "Ajoutez votre premier diplôme ou formation.",
      blank: () => ({ id: id(), visible: true, title: "", issuer: "", date: "", description: "" }),
      title: (item) => s(item.title),
      subtitle: (item) => s(item.issuer),
      mark: (item) => s(item.date),
    },
    groups: [
      {
        title: "Diplôme",
        fields: [
          { name: "title", label: "Intitulé", type: "text" },
          { name: "issuer", label: "Établissement", type: "text" },
          { name: "date", label: "Années", type: "text", placeholder: "2025 — 2026" },
          { name: "description", label: "Description", type: "textarea", rows: 4 },
          visible,
        ],
      },
    ],
  },
  credentials: {
    list: {
      one: "certificat",
      add: "Ajouter un certificat ou un badge",
      empty: "Ajoutez votre premier certificat ou badge.",
      blank: () => ({
        id: id(),
        visible: true,
        kind: "certificat",
        title: "",
        issuer: "",
        date: "",
        image: null,
        description: "",
        skills: [],
        duration: "",
        credentialId: "",
        url: "",
        inFormation: false,
      }),
      title: (item) => s(item.title),
      subtitle: (item) => [item.issuer, item.date].filter(Boolean).join(", "),
      image: "image",
      mark: (item) => (item.kind === "badge" ? "Badge" : "Certificat"),
    },
    groups: [
      {
        title: "Certificat ou badge",
        fields: [
          { name: "kind", label: "Type", type: "select", options: [["certificat", "Certificat"], ["badge", "Badge"]] },
          { name: "title", label: "Intitulé", type: "text" },
          { name: "issuer", label: "Délivré par", type: "text", half: true },
          { name: "date", label: "Date", type: "text", half: true, placeholder: "Mars 2026" },
          { name: "image", label: "Image", type: "image", hint: "Photo du certificat ou visuel du badge. Facultatif." },
          { name: "description", label: "Description", type: "textarea", rows: 4 },
          { name: "skills", label: "Compétences validées", type: "tags", suggest: true },
        ],
      },
      {
        title: "Vérification",
        fields: [
          { name: "url", label: "Lien de vérification", type: "text", placeholder: "https://…" },
          { name: "credentialId", label: "Identifiant", type: "text", half: true },
          { name: "duration", label: "Durée", type: "text", half: true, placeholder: "40 heures" },
        ],
      },
      {
        title: "Affichage",
        fields: [visible, { name: "inFormation", label: "Montrer aussi dans « Diplômes & formations » de l'accueil", type: "toggle" }],
      },
    ],
  },
  projects: {
    list: {
      one: "projet",
      add: "Ajouter un projet",
      empty: "Ajoutez votre premier projet : sa page sera créée automatiquement.",
      blank: () => ({
        id: id(),
        visible: true,
        featured: true,
        slug: "",
        title: "",
        subtitle: "",
        image: null,
        color: "#227788",
        description: "",
        longDescription: "",
        challenge: "",
        solution: "",
        domain: "",
        url: "",
        githubUrl: "",
        tags: [],
        category: "",
        year: String(new Date().getFullYear()),
        version: "",
        author: "Rosca MB",
        isHosted: false,
        statusText: "",
        features: [],
        techStack: [],
      }),
      title: (item) => s(item.title),
      subtitle: (item) => s(item.subtitle),
      image: "image",
      mark: (item) => (item.featured ? "Sur l'accueil" : ""),
    },
    groups: [
      {
        title: "L'essentiel",
        fields: [
          { name: "title", label: "Nom du projet", type: "text" },
          { name: "subtitle", label: "Sous-titre", type: "text" },
          { name: "image", label: "Capture d'écran", type: "image", hint: "Format paysage conseillé." },
          { name: "description", label: "Résumé", type: "textarea", rows: 3 },
          { name: "tags", label: "Étiquettes", type: "tags", hint: "Les 3 premières sont montrées sur la carte.", suggest: true },
          { name: "category", label: "Catégorie", type: "text", half: true },
          { name: "year", label: "Année", type: "text", half: true },
        ],
      },
      {
        title: "Page du projet",
        fields: [
          { name: "longDescription", label: "Présentation détaillée", type: "textarea", rows: 7 },
          { name: "challenge", label: "Le défi", type: "textarea", rows: 4 },
          { name: "solution", label: "La solution", type: "textarea", rows: 4 },
          { name: "features", label: "Fonctionnalités", type: "lines", rows: 6, hint: "Une par ligne, 12 au maximum." },
          { name: "techStack", label: "Technologies", type: "tags", suggest: true, hint: "Le mur d'outils s'en sert pour relier vos projets." },
        ],
      },
      {
        title: "Liens et statut",
        fields: [
          { name: "isHosted", label: "Le projet est en ligne", type: "toggle" },
          { name: "url", label: "Adresse du site", type: "text", placeholder: "https://…" },
          { name: "githubUrl", label: "Code source", type: "text", placeholder: "https://github.com/…" },
          { name: "statusText", label: "Statut", type: "text", half: true },
          { name: "version", label: "Version", type: "text", half: true },
          { name: "domain", label: "Secteur", type: "text", half: true },
          { name: "author", label: "Auteur", type: "text", half: true },
        ],
      },
      {
        title: "Affichage",
        fields: [
          visible,
          { name: "featured", label: "Montrer dans « Projets récents » de l'accueil", type: "toggle" },
          { name: "color", label: "Couleur d'ambiance", type: "color", half: true },
          { name: "slug", label: "Adresse de la page", type: "text", half: true, hint: "La changer casse les anciens liens vers ce projet." },
        ],
      },
    ],
  },
  technologies: {
    list: {
      one: "technologie",
      add: "Ajouter une technologie",
      empty: "Ajoutez votre première technologie.",
      blank: () => ({ id: id(), visible: true, name: "", category: "web", use: "", aliases: [], thisSite: false, marquee: false }),
      title: (item) => s(item.name),
      subtitle: (item) => s(item.use),
      mark: (item) => toolCategories.find(({ id }) => id === item.category)?.name ?? "",
    },
    groups: [
      {
        title: "Technologie",
        fields: [
          { name: "name", label: "Nom", type: "text", half: true },
          { name: "category", label: "Catégorie", type: "select", half: true, options: toolCategories.map(({ id, name }) => [id, name]) },
          { name: "use", label: "À quoi elle vous sert", type: "text" },
          { name: "aliases", label: "Autres noms", type: "tags", hint: "Un projet « Laravel » compte pour PHP si vous ajoutez Laravel ici." },
        ],
      },
      {
        title: "Affichage",
        fields: [
          visible,
          { name: "marquee", label: "Montrer dans la bande défilante", type: "toggle" },
          { name: "thisSite", label: "Utilisée pour ce portfolio", type: "toggle" },
        ],
      },
    ],
  },
  domains: {
    list: {
      one: "domaine",
      add: "Ajouter un domaine",
      empty: "Ajoutez votre premier domaine.",
      blank: () => ({ id: id(), visible: true, icon: "code", title: "", subtitle: "", desc: "", techs: [], highlights: [] }),
      title: (item) => s(item.title),
      subtitle: (item) => s(item.subtitle),
    },
    groups: [
      {
        title: "Domaine",
        fields: [
          { name: "icon", label: "Icône", type: "icon" },
          { name: "title", label: "Nom", type: "text" },
          { name: "subtitle", label: "Sous-titre", type: "text" },
          { name: "desc", label: "Description", type: "textarea", rows: 4 },
          { name: "highlights", label: "Points forts", type: "lines", rows: 4, hint: "Un par ligne, 6 au maximum." },
          { name: "techs", label: "Technologies", type: "tags", suggest: true },
          visible,
        ],
      },
    ],
  },
  home: {
    groups: [
      {
        title: "Sections",
        description: "Glissez pour changer l'ordre. Une section vide n'apparaît jamais.",
        fields: [{ name: "sections", label: "Sections", type: "sections" }],
      },
      { title: "Bande défilante", fields: [{ name: "services", label: "Services", type: "tags", hint: "La deuxième bande reprend vos technologies." }] },
      {
        title: "Appel à l'action",
        description: "Le grand bloc orange en bas de chaque page.",
        fields: [
          { name: "ctaTitle", label: "Titre", type: "title", rows: 2, hint: ACCENT_HINT },
          { name: "ctaText", label: "Texte", type: "textarea", rows: 3 },
        ],
      },
    ],
  },
  pages: {
    groups: (
      [
        ["competences", "Compétences"],
        ["portfolio", "Réalisations"],
        ["certificats", "Certificats & badges"],
        ["temoignage", "Témoignages"],
        ["contact", "Contact"],
      ] as const
    ).map(([key, title]): Group => ({
      title,
      fields: [
        { name: `${key}.title`, label: "Titre", type: "title", rows: 3, hint: ACCENT_HINT },
        { name: `${key}.description`, label: "Introduction", type: "textarea", rows: 3 },
        ...(key === "portfolio" || key === "contact"
          ? [{ name: `${key}.highlights`, label: "Points forts", type: "lines", rows: 3, hint: "Un par ligne, 5 au maximum." } as Field]
          : []),
        ...(key === "competences"
          ? ([
              { name: `${key}.toolsTitle`, label: "Titre du mur d'outils", type: "title", rows: 2 },
              { name: `${key}.domainsTitle`, label: "Titre des domaines", type: "title", rows: 2 },
            ] as Field[])
          : []),
      ],
    })),
  },
  settings: {
    groups: [
      {
        title: "Coordonnées",
        fields: [
          { name: "email", label: "Email affiché", type: "text", half: true, hint: "Les messages du formulaire arrivent, eux, à l'adresse CONTACT_EMAIL_TO de l'hébergeur." },
          { name: "whatsapp", label: "WhatsApp", type: "text", half: true, hint: "Avec l'indicatif du pays, par exemple 242…" },
          { name: "city", label: "Ville", type: "text", half: true },
          { name: "country", label: "Pays", type: "text", half: true },
          { name: "workMode", label: "Mode de travail", type: "text" },
        ],
      },
      {
        title: "Réseaux",
        fields: [
          {
            name: "socials",
            label: "Liens",
            type: "rows",
            max: 8,
            addLabel: "Ajouter un réseau",
            blank: () => ({ id: id(), label: "", url: "" }),
            fields: [
              { name: "label", label: "Nom", type: "text", half: true },
              { name: "url", label: "Lien", type: "text", half: true, placeholder: "https://…" },
            ],
          },
        ],
      },
      {
        title: "Pied de page",
        fields: [
          { name: "footerTitle", label: "Titre", type: "title", rows: 2, hint: ACCENT_HINT },
          { name: "footerText", label: "Texte", type: "textarea", rows: 3 },
        ],
      },
      {
        title: "Référencement",
        description: "Ce que Google et les réseaux affichent pour votre site.",
        fields: [
          { name: "seoTitle", label: "Titre", type: "text" },
          { name: "seoDescription", label: "Description", type: "textarea", rows: 3 },
        ],
      },
    ],
  },
};

export function getIn(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, key) => (node as Json | undefined)?.[key], source);
}

export function setIn<T>(source: T, path: string, value: unknown): T {
  const [key, ...rest] = path.split(".");
  const next = rest.length ? setIn((source as Json)[key], rest.join("."), value) : value;
  if (Array.isArray(source)) return source.map((item, index) => (index === Number(key) ? next : item)) as T;
  return { ...source, [key]: next };
}

/** Retire les lignes vides laissées par la saisie dans les listes de textes. */
export function clean(value: unknown): unknown {
  if (Array.isArray(value)) return value.filter((item) => typeof item !== "string" || item.trim()).map(clean);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v)]));
  return value;
}

export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
