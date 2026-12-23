import type { DocKey } from "@/app/lib/content/schema";

type Rubrique = { slug: string; key: DocKey; label: string; description: string; group: "Contenu" | "Site"; seenAt: string };

/** Menu de l'espace admin : une rubrique = une page = une ligne en base. */
export const rubriques: Rubrique[] = [
  { slug: "accueil", key: "hero", label: "Accueil", group: "Contenu", seenAt: "/", description: "Votre photo, votre accroche et vos chiffres, en haut de la page d'accueil." },
  { slug: "a-propos", key: "about", label: "À propos", group: "Contenu", seenAt: "/#a-propos", description: "Votre portrait, votre présentation et votre CV." },
  { slug: "parcours", key: "experiences", label: "Parcours pro", group: "Contenu", seenAt: "/#a-propos", description: "Vos postes et missions, du premier au dernier de la liste." },
  { slug: "diplomes", key: "diplomas", label: "Diplômes", group: "Contenu", seenAt: "/certificats", description: "Vos diplômes et formations." },
  { slug: "certificats", key: "credentials", label: "Certificats & badges", group: "Contenu", seenAt: "/certificats", description: "Vos preuves de savoir-faire, avec leur image et leur lien de vérification." },
  { slug: "projets", key: "projects", label: "Projets", group: "Contenu", seenAt: "/portfolio", description: "Vos réalisations. Chaque projet a sa propre page." },
  { slug: "technologies", key: "technologies", label: "Technologies", group: "Contenu", seenAt: "/competences", description: "Vos outils : bande défilante, terminal et mur d'outils." },
  { slug: "domaines", key: "domains", label: "Domaines", group: "Contenu", seenAt: "/competences", description: "Vos métiers, présentés en grandes cartes." },
  { slug: "sections", key: "home", label: "Sections de l'accueil", group: "Site", seenAt: "/", description: "Ordre, titres et visibilité des sections de la page d'accueil." },
  { slug: "pages", key: "pages", label: "Textes des pages", group: "Site", seenAt: "/competences", description: "Le titre et l'introduction de chaque page." },
  { slug: "reglages", key: "settings", label: "Coordonnées", group: "Site", seenAt: "/contact", description: "Email, WhatsApp, réseaux, pied de page et référencement." },
];
