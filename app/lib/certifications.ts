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

// Ajoutez vos certificats ici : ils apparaîtront automatiquement dans la section.
export const certificates: Certificate[] = [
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
