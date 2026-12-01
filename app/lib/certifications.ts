export type Certificate = {
  title: string;
  issuer: string;
  date: string; // ex: "Mars 2026"
  credentialId?: string;
  url?: string; // lien de vérification
};

export type Badge = {
  title: string;
  issuer: string;
  date: string;
  url?: string;
};

// Ajoutez vos certificats ici : ils apparaîtront automatiquement dans la section.
export const certificates: Certificate[] = [
  // { title: "Meta Front-End Developer", issuer: "Coursera", date: "Mars 2026", credentialId: "ABC123", url: "https://..." },
];

// Ajoutez vos badges ici.
export const badges: Badge[] = [
  // { title: "GitHub Foundations", issuer: "GitHub", date: "Avril 2026", url: "https://..." },
];
