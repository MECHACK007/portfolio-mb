export type Credential = {
  title: string;
  issuer: string;
  date: string; // ex: "Mars 2026"
  description?: string; // texte affiché dans « Voir plus »
  skills?: string[]; // compétences validées
  credentialId?: string;
  duration?: string; // ex: "40 heures"
  url?: string; // lien de vérification
};

export type Certificate = Credential;
export type Badge = Credential;

export const diplomas: Credential[] = [
  {
    date: "2025 — 2026",
    title: "Licence professionnelle en Génie Logiciel",
    issuer: "Ecole supérieure de gestion d'administration des entreprises (ESGAE)",
    description:
      "Formation approfondie en ingénierie logicielle avec une forte orientation vers le développement web, la conception d'applications et la gestion des projets informatiques.",
  },
  {
    date: "2024 — 2025",
    title: "BTS en Génie Logiciel",
    issuer: "Ecole supérieure de gestion d'administration des entreprises (ESGAE)",
    description: "Bases de l'analyse, de la programmation et de la conception de logiciels.",
  },
  {
    date: "2022 — 2023",
    title: "Baccalauréat Général D",
    issuer: "Lycée de Massengo",
    description:
      "Obtention du Baccalauréat Général avec une base solide en culture générale, sciences et communication, préparant une transition réussie vers les études supérieures en informatique.",
  },
];

const englishA1: Certificate = {
  date: "2021 — 2022",
  title: "Certification A1 en anglais",
  issuer: "FLTC",
  description:
    "Certification de niveau A1 attestant d’une compréhension et d’une communication basique en anglais, acquise dans un contexte d’apprentissage structuré.",
};

/** Section « Diplômes & formations » de l'accueil. */
export const formations: Credential[] = [...diplomas, englishA1];

// Ajoutez vos certificats ici : ils apparaîtront sur la page Certificats & Badges et dans la section.
export const certificates: Certificate[] = [
  englishA1,
  // {
  //   title: "Meta Front-End Developer",
  //   issuer: "Coursera",
  //   date: "Mars 2026",
  //   description: "Parcours complet sur React, les tests et l'accessibilité.",
  //   skills: ["React", "JavaScript", "UX"],
  //   credentialId: "ABC123",
  //   duration: "120 heures",
  //   url: "https://...",
  // },
];

// Ajoutez vos badges ici.
export const badges: Badge[] = [
  // { title: "GitHub Foundations", issuer: "GitHub", date: "Avril 2026", skills: ["Git"], url: "https://..." },
];
