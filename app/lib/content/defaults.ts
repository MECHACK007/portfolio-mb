import { CONTACT_EMAIL, WHATSAPP_NUMBER } from "@/app/lib/contact";
import { credentials, diplomas, domains, experiences, projects, technologies } from "./defaultLists";
import type { Docs } from "./schema";

/** Dans les titres : une ligne par ligne, et *mot* pour l'accent en italique. */
export const defaults: Docs = {
  hero: {
    photo: {
      src: "/images/About_Rosca.webp",
      width: 1086,
      height: 1448,
      blur: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoJAAwAA4BaJaQAAp3TsrYtZIAA/vYT8MQanENFyS9unU/9lCFGSDMcHFD63GZcpzjIVXcF357urjm0nxgVIIAA",
      x: 50,
      y: 0,
    },
    available: true,
    availability: "Disponible",
    availabilityNote: "Pour de nouveaux projets",
    role: "Développeur Fullstack Web & Mobile",
    title: "Je conçois,\nje développe,\n*je concrétise.*",
    intro:
      "Développeur *Fullstack Web & Mobile* — Je façonne des applications performantes, élégantes et sur-mesure pour transformer vos idées en réalité.",
    highlights: ["React et JavaScript", "Flutter et Dart", "APIs & Intégration IA"],
    caption: "Web · Mobile · IA",
    stats: [
      { id: "experience", label: "Expérience", value: 2, suffix: "+", sublabel: "Années de pratique web & mobile" },
      { id: "projets", label: "Projets livrés", value: 3, suffix: "+", sublabel: "Applications & sites déployés" },
      { id: "satisfaction", label: "Satisfaction client", value: 90, suffix: "%", sublabel: "Engagement & qualité garantis" },
    ],
  },
  about: {
    photo: {
      src: "/images/Hero_Rosca.webp",
      width: 1086,
      height: 1448,
      blur: "data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAADQAQCdASoJAAwAA4BaJZwAAlbf65kSwAD+9mtzRX2k/R6n4IQI4ETmq1jcVuzDmo/2MaCPOwZqyGvFuLURPPoBPMcpe+Pn9L91kGXSwJUcRT5PwL4oUAWxubLUAAAA",
      x: 50,
      y: 50,
    },
    badge: "Rosca • Dev Fullstack",
    tagline: "Passionné par le code & l'innovation",
    skills: [
      "Next.js 16, React et Tailwind CSS",
      "Applications mobiles Flutter avec intégration Paiement Mobile",
      "Conception d’APIs REST et solutions IA automatisées",
    ],
    title: "Créer des produits\ndigitaux\n*qui ont de l'impact.*",
    text: "Développeur Web & Mobile avec *2+ ans d'expérience*, je combine adaptabilité, rigueur technique et compréhension des enjeux métier. J'interviens sur l'ensemble du cycle d'un projet : du design d'architecture à la mise en production.",
    cv: { src: "/cv-rosca.pdf", name: "CV_Rosca_Dev.pdf" },
  },
  experiences: { items: experiences },
  diplomas: { items: diplomas },
  credentials: { items: credentials },
  projects: { items: projects },
  technologies: { items: technologies },
  domains: { items: domains },
  home: {
    sections: [
      { id: "marquee", visible: true, label: "", title: "" },
      { id: "stats", visible: true, label: "Impact & Résultats", title: "Les chiffres qui\n*témoignent.*" },
      { id: "domains", visible: true, label: "Mes domaines", title: "Domaines de\n*maîtrise* & impact" },
      { id: "about", visible: true, label: "À propos de moi", title: "" },
      { id: "projects", visible: true, label: "Réalisations & Portfolio", title: "Aperçu de mes\n*projets récents.*" },
      { id: "technologies", visible: true, label: "Stack & Outils", title: "Terminal &\n*technologies.*" },
      { id: "credentials", visible: true, label: "Certificats & Badges", title: "Preuves de\n*savoir-faire.*" },
      { id: "reviews", visible: true, label: "Avis & Témoignages", title: "Ce que mes\n*clients expriment.*" },
    ],
    services: ["Conception", "Développement", "Mobile", "Intégration IA", "Déploiement"],
    ctaTitle: "Un projet en tête ?\nConcrétisons-le *ensemble.*",
    ctaText:
      "Un besoin web, mobile ou une intégration sur-mesure ? Je réponds rapidement avec une analyse claire et une proposition adaptée à vos objectifs.",
  },
  pages: {
    competences: {
      title: "Un écosystème\npolyvalent pour\n*concrétiser* vos projets.",
      description:
        "De l'interface utilisateur à la logique serveur, j'utilise les meilleurs standards du développement moderne pour garantir vitesse, sécurité et évolutivité.",
      toolsTitle: "Des outils,\n*et des preuves.*",
      domainsTitle: "Quatre métiers,\n*un seul interlocuteur.*",
    },
    portfolio: {
      title: "Des réalisations\npensées pour l'impact,\nla clarté & la *performance.*",
      description:
        "Chaque projet est conçu sur-mesure pour répondre à des besoins précis : transmettre un message fort, offrir une expérience utilisateur remarquable et accélérer votre présence numérique.",
      highlights: ["Applications Web Sur-mesure", "Apps Mobiles iOS & Android", "Intégration d'APIs"],
    },
    certificats: {
      title: "Diplômes, certificats\net *badges.*",
      description: "Mes études en génie logiciel et les certifications que j'ai obtenues.",
    },
    temoignage: {
      title: "La meilleure preuve :\nla *satisfaction* client.",
      description:
        "Des collaborations fluides, transparentes et axées sur la valeur concrète apportée à votre entreprise.",
    },
    contact: {
      title: "Parlons de votre\n*prochain projet.*",
      description:
        "Complétez le message ci-dessous, avec un cahier des charges précis ou juste une idée. Je vous réponds en moins de 24 heures.",
      highlights: ["Temps de réponse : < 24h", "Disponible en Remote & Hybride"],
    },
  },
  settings: {
    email: CONTACT_EMAIL,
    whatsapp: WHATSAPP_NUMBER,
    city: "Brazzaville",
    country: "Congo",
    workMode: "Remote & Hybride",
    socials: [
      { id: "github", label: "GitHub", url: "https://github.com/MECHACK007" },
      {
        id: "linkedin",
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/mechack-rosca-bangoulou-nzaou-a68021328",
      },
    ],
    footerTitle: "Construisons des produits *utiles, élégants* et performants.",
    footerText:
      "Développeur Fullstack en Next.js, React, APIs REST et Flutter mobile. Disponible pour des missions freelance et des collaborations en consultance.",
    seoTitle: "Rosca — Développeur Fullstack",
    seoDescription:
      "Portfolio de Rosca MB, développeur fullstack web & mobile : applications React, Next.js, Flutter, APIs et intégrations IA sur-mesure.",
  },
};
