import type { Docs } from "./schema";

// Contenu de départ. Dès qu'une rubrique est publiée depuis l'espace admin, c'est la base qui fait foi.

export const experiences = [
  {
    id: "freelance-et-academique",
    visible: true,
    period: "décembre-mai 2026",
    role: "Développeur Fullstack Web & Mobile",
    company: "Freelance et Académique",
    location: "Présentiel",
    desc: "Conception complète d'applications web React, développement backend Laravel et intégration de bases MongoDB.",
    tags: [
      "React",
      "Flutter",
      "MongoDB",
      "Express",
      "Git",
      "Tailwind CSS",
      "Node.js"
    ]
  },
  {
    id: "met-tech",
    visible: true,
    period: "janvier-juin 2026",
    role: "Développeur Front-End React et backend Laravel",
    company: "Met-Tech",
    location: "Présentiel",
    desc: "Conception d'interfaces React performantes et développement backend Laravel pour des applications web robustes.",
    tags: [
      "React",
      "JavaScript",
      "Tailwind CSS",
      "Laravel",
      "Git"
    ]
  }
] satisfies Docs["experiences"]["items"];

export const diplomas = [
  {
    id: "licence-professionnelle-en-genie-logiciel",
    visible: true,
    title: "Licence professionnelle en Génie Logiciel",
    issuer: "Ecole supérieure de gestion d'administration des entreprises (ESGAE)",
    date: "2025 — 2026",
    description: "Formation approfondie en ingénierie logicielle avec une forte orientation vers le développement web, la conception d'applications et la gestion des projets informatiques."
  },
  {
    id: "bts-en-analyse-et-programmation",
    visible: true,
    title: "BTS en Analyse et Programmation",
    issuer: "Ecole supérieure de gestion d'administration des entreprises (ESGAE)",
    date: "2024 — 2025",
    description: "Bases de l'analyse, de la programmation et de la conception de logiciels."
  },
  {
    id: "baccalaureat-general-d",
    visible: true,
    title: "Baccalauréat Général D",
    issuer: "Lycée de Massengo",
    date: "2022 — 2023",
    description: "Obtention du Baccalauréat Général avec une base solide en culture générale, sciences et communication, préparant une transition réussie vers les études supérieures en informatique."
  }
] satisfies Docs["diplomas"]["items"];

export const credentials = [
  {
    id: "certification-a1-en-anglais",
    visible: true,
    title: "Certification A1 en anglais",
    issuer: "FLTC",
    date: "2021 — 2022",
    description: "Certification de niveau A1 attestant d’une compréhension et d’une communication basique en anglais, acquise dans un contexte d’apprentissage structuré.",
    kind: "certificat",
    inFormation: true,
    image: null,
    skills: [],
    duration: "",
    credentialId: "",
    url: ""
  }
] satisfies Docs["credentials"]["items"];

export const projects = [
  {
    id: "tango-na-ngai",
    visible: true,
    featured: true,
    slug: "tango-na-ngai",
    title: "Tango Na Ngai",
    subtitle: "Application Web PWA de gestion de temps",
    image: {
      src: "/images/projects/Tango.webp",
      width: 1865,
      height: 929,
      blur: "data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAADwAQCdASoMAAYAA4BaJbAC7H8AE64QqAAA/vbgbVofdMMZxB/ayWbAOwGbQ3+Yr4df+uGRoMAAAA==",
      x: 50,
      y: 0
    },
    color: "#2f7a5c",
    description: "Application Web PWA de gestion du temps qui permet de planifier en deux ou trois clics et de rester productif partout.",
    longDescription: "Tango Na Ngai est une solution complète de gestion du temps conçue sous forme de Progressive Web App (PWA) et d'application mobile. Elle offre une planification ultra-rapide, une organisation par priorités, un suivi en temps réel du temps consacré aux tâches et des statistiques d'analyse de productivité. Son architecture garantit un fonctionnement fluide même en l'absence de réseau internet avec synchronisation automatique dès le retour de la connexion.",
    challenge: "Offrir une expérience fluide et instantanée sur tous les écrans tout en assurant la persistance et la synchronisation des données hors-ligne.",
    solution: "Mise en place d'un Service Worker PWA sur mesure avec gestion intelligente du cache, couplé à un backend Laravel et une base de données MySQL.",
    domain: "Gestion de temps",
    url: "",
    githubUrl: "",
    tags: [
      "React",
      "Laravel",
      "MySQL"
    ],
    category: "Productivité & Organisation",
    year: "2026",
    version: "1.0.0",
    author: "Rosca MB",
    isHosted: false,
    statusText: "Développement finalisé / Version PWA",
    features: [
      "Planification d'activités en 2-3 clics",
      "Mode offline PWA avec synchronisation automatique",
      "Statistiques visuelles de productivité",
      "Interface multi-plateforme (Web & Flutter Mobile)",
      "Notifications push et rappels intelligents"
    ],
    techStack: [
      "React",
      "Laravel",
      "MySQL"
    ]
  },
  {
    id: "e-commerce-boutique",
    visible: true,
    featured: true,
    slug: "e-commerce-boutique",
    title: "Boutique E-Commerce Premium",
    subtitle: "Catalogue interactif & tunnel de paiement fluide",
    image: null,
    color: "#e39a3b",
    description: "Expérience d'achat ultra rapide avec panier persistant, paiement Mobile Money (Orange, Wave, MTN) et console d'administration sur mesure.",
    longDescription: "Plateforme e-commerce haute performance développée sous Next.js avec Server Components pour des temps de chargement ultra-rapides. Le projet intègre un catalogue dynamique réactif, la recherche et le filtrage instantanés, un panier d'achat persistant et une passerelle de paiement unifiée supportant les opérateurs Mobile Money locaux (Orange Money, Wave, MTN) ainsi que Stripe pour les cartes bancaires.",
    challenge: "Offrir un tunnel de commande sans friction adapté aux modes de paiement africains tout en maintenant un score Google Web Vitals optimal.",
    solution: "Architecture Next.js App Router ultra-optimisée avec rendu côté serveur, mise en cache granulaire et intégration sécurisée des APIs de paiement via Webhooks.",
    domain: "shop.rosca.dev",
    url: "https://shop-demo.rosca.dev",
    githubUrl: "",
    tags: [
      "React",
      "Next.js",
      "Mobile Money API",
      "Stripe"
    ],
    category: "E-Commerce & FinTech",
    year: "2024",
    version: "v2.1.0",
    author: "Rosca MB",
    isHosted: true,
    statusText: "Hébergé & En ligne",
    features: [
      "Paiement Mobile Money (Orange, Wave, MTN) + Stripe",
      "Catalogue dynamique avec filtres multi-critères instantanés",
      "Panier d'achat persistant et checkout en 1 étape",
      "Console d'administration sur-mesure pour la gestion des stocks",
      "Score SEO et performances Google Web Vitals > 95"
    ],
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Mobile Money API",
      "Stripe"
    ]
  },
  {
    id: "ndako-na-ngai",
    visible: true,
    featured: true,
    slug: "ndako-na-ngai",
    title: "Ndako na Ngai mobile",
    subtitle: "Application de gestion immobilière Ndako Na ngai",
    image: {
      src: "/images/projects/mobile_Ndako.webp",
      width: 1086,
      height: 1448,
      blur: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoJAAwAA4BaJYwCdAELY0+VL9FQAP7J/GOhFLlgOea9niQNGxVDvQ89QPM10VaiUhy5ilMM+7AMYIMHwBsNwAAA",
      x: 50,
      y: 0
    },
    color: "#b39a7c",
    description: "Application de gestion immobilière Ndako Na ngai - Flutter, Dart et MongoDB, Node.",
    longDescription: "Ndako na Ngai est une plateforme de PropTech conçue pour simplifier la mise en relation entre propriétaires, agences et locataires/acheteurs. L'application propose la recherche géolocalisée de logements, l'exploration de galeries photos enrichies, la réservation de visites et la gestion en ligne des dossiers locatifs.",
    challenge: "Créer une synergie parfaite entre la plateforme web administrative et l'application mobile grand public sans duplication de code métier.",
    solution: "Conception d'une API REST centrale sous Node.js/Express assurant l'authentification sécurisée, la validation des données Zod et la distribution vers le Web (React) et le Mobile (Flutter).",
    domain: "Gestion immobilière",
    url: "",
    githubUrl: "",
    tags: [
      "Flutter",
      "Dart",
      "MongoDB",
      "Node"
    ],
    category: "PropTech & Immobilier",
    year: "2026",
    version: "v1.0.0",
    author: "Rosca MB",
    isHosted: false,
    statusText: "Projet v1.0 / Version Démo",
    features: [
      "Gestion complète des annonces et biens immobiliers",
      "Filtres de recherche avancés par budget, quartier et commodités",
      "Prise de rendez-vous et messagerie directe",
      "Espace bailleur pour le suivi des loyers et des contrats",
      "Applications natives iOS / Android via Flutter"
    ],
    techStack: [
      "React",
      "Node.js",
      "Express",
      "MongoDB",
      "Flutter",
      "Dart"
    ]
  },
  {
    id: "ndako-na-ngai-web",
    visible: true,
    featured: true,
    slug: "ndako-na-ngai-web",
    title: "Ndako Na Ngai",
    subtitle: "Application web de gestion immobilière",
    image: {
      src: "/images/projects/Ndako.webp",
      width: 1482,
      height: 741,
      blur: "data:image/webp;base64,UklGRngAAABXRUJQVlA4WAoAAAAQAAAACwAABQAAQUxQSBcAAAABF3D//4iIgSDbZmiTGNqVzxDR/wB/DQBWUDggOgAAAJABAJ0BKgwABgADgFolAABLP5PJAAD+3HIpsRmjZGSE9hOYvYabeZUgcWC+CMV7GTcde3XuVGUaAAA=",
      x: 50,
      y: 0
    },
    color: "#14917f",
    description: "Application web de gestion immobilière Ndako Na Ngai.",
    longDescription: "Ndako Na Ngai Web est une plateforme immobilière complète développée avec la stack MERN pour offrir une gestion fluide des annonces, des utilisateurs et des transactions. Le site permet aux propriétaires de publier leurs biens, aux locataires de rechercher facilement des logements et aux agents de suivre les demandes en temps réel.",
    challenge: "Unifier l'expérience d'administration et de recherche immobilière en ligne tout en conservant une navigation réactive et une gestion sécurisée des données.",
    solution: "Développement d'une application web moderne avec React pour le front-end, Express/Node pour l'API backend et MongoDB pour la persistance des données.",
    domain: "Gestion immobilière",
    url: "",
    githubUrl: "",
    tags: [
      "MongoDB",
      "Express",
      "React",
      "Node"
    ],
    category: "PropTech & Immobilier",
    year: "2026",
    version: "v1.0.0",
    author: "Rosca MB",
    isHosted: false,
    statusText: "Application web / Version Démo",
    features: [
      "Publication et gestion d'annonces immobilières",
      "Recherche avancée par localisation, prix et caractéristiques",
      "Gestion sécurisée des profils utilisateurs",
      "Dashboard web pour agents et propriétaires",
      "Flux de demandes et messagerie intégrée"
    ],
    techStack: [
      "MongoDB",
      "Express",
      "React",
      "Node"
    ]
  },
  {
    id: "gestion-dette",
    visible: true,
    featured: true,
    slug: "gestion-dette",
    title: "Gestion Dette",
    subtitle: "Application desktop de suivi des dettes",
    image: {
      src: "/images/projects/Gestion_Dette.webp",
      width: 1905,
      height: 911,
      blur: "data:image/webp;base64,UklGRjwAAABXRUJQVlA4IDAAAACwAQCdASoMAAYAA4BaJYwCdAEPSXeYAP5tO2M6PdgMkuKLsluF8nKsqXfT32wsQAA=",
      x: 50,
      y: 0
    },
    color: "#2458c9",
    description: "Application desktop de gestion et de suivi des dettes clients et fournisseurs, avec un tableau de bord clair pour le recouvrement et le paiement.",
    longDescription: "Solution logicielle desktop robuste dédiée aux PME et commerçants pour la tenue et le suivi des créances et dettes financières. L'application offre un tableau de bord centralisé des créances en souffrance, des échéanciers interactifs, des alertes de relance et l'impression automatique de factures, de reçus et d'états financiers.",
    challenge: "Garantir un haut niveau de sécurité et de performances hors-ligne sur ordinateur avec une base de données locale résiliente.",
    solution: "Développement d'une application Java desktop native avec gestion des transactions MySQL, validation stricte des bilans et génération de rapports PDF personnalisés.",
    domain: "Application Desktop",
    url: "",
    githubUrl: "",
    tags: [
      "Java",
      "git",
      "MySQL"
    ],
    category: "FinTech & Desktop Software",
    year: "2026",
    version: "1.0.0",
    author: "Rosca MB",
    isHosted: false,
    statusText: "Application Desktop Native (Local)",
    features: [
      "Suivi précis des créances clients & dettes fournisseurs",
      "Alerte automatique des impayés et échéances",
      "Génération et impression de reçus & bilans au format PDF",
      "Gestion multi-utilisateurs et niveaux d'accès",
      "Base de données relationnelle sécurisée avec sauvegarde"
    ],
    techStack: [
      "Java",
      "MySQL",
      "Git",
      "Swing/JavaFX"
    ]
  }
] satisfies Docs["projects"]["items"];

export const technologies = [
  {
    id: "react",
    visible: true,
    name: "React",
    category: "web",
    use: "Construire des interfaces en composants réutilisables.",
    aliases: [],
    thisSite: true,
    marquee: true
  },
  {
    id: "next-js",
    visible: true,
    name: "Next.js",
    category: "web",
    use: "Livrer des sites rapides et bien référencés.",
    aliases: [],
    thisSite: true,
    marquee: true
  },
  {
    id: "flutter",
    visible: true,
    name: "Flutter",
    category: "mobile",
    use: "Une seule base de code pour Android et iOS.",
    aliases: [
      "Dart"
    ],
    thisSite: false,
    marquee: true
  },
  {
    id: "node-js",
    visible: true,
    name: "Node.js",
    category: "backend",
    use: "Faire tourner la logique serveur en JavaScript.",
    aliases: [
      "Node"
    ],
    thisSite: false,
    marquee: true
  },
  {
    id: "typescript",
    visible: true,
    name: "TypeScript",
    category: "web",
    use: "Repérer les erreurs avant la mise en ligne.",
    aliases: [],
    thisSite: true,
    marquee: true
  },
  {
    id: "mysql",
    visible: true,
    name: "MySQL",
    category: "backend",
    use: "Stocker et relier les données métier.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "php",
    visible: true,
    name: "PHP",
    category: "backend",
    use: "Construire la partie serveur de mes applications web.",
    aliases: [
      "Laravel"
    ],
    thisSite: false,
    marquee: true
  },
  {
    id: "claude",
    visible: true,
    name: "Claude",
    category: "ia",
    use: "Brancher un modèle de langage sur des outils métier.",
    aliases: [],
    thisSite: false,
    marquee: true
  },
  {
    id: "tailwind-css",
    visible: true,
    name: "Tailwind CSS",
    category: "web",
    use: "Garder un design cohérent d'un écran à l'autre.",
    aliases: [],
    thisSite: true,
    marquee: false
  },
  {
    id: "express",
    visible: true,
    name: "Express",
    category: "backend",
    use: "Exposer des API REST légères.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "mongodb",
    visible: true,
    name: "MongoDB",
    category: "backend",
    use: "Gérer des données souples, sans schéma figé.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "apis-rest",
    visible: true,
    name: "APIs REST",
    category: "backend",
    use: "Faire communiquer le site, le mobile et les services externes.",
    aliases: [],
    thisSite: false,
    marquee: true
  },
  {
    id: "javascript",
    visible: true,
    name: "JavaScript",
    category: "web",
    use: "La base de tout ce qui bouge dans le navigateur.",
    aliases: [],
    thisSite: true,
    marquee: false
  },
  {
    id: "mobile-money",
    visible: true,
    name: "Mobile Money",
    category: "mobile",
    use: "Encaisser avec les moyens de paiement locaux.",
    aliases: [
      "Mobile Money API"
    ],
    thisSite: false,
    marquee: false
  },
  {
    id: "framer-motion",
    visible: true,
    name: "Framer Motion",
    category: "web",
    use: "Donner du rythme et du mouvement aux interfaces.",
    aliases: [],
    thisSite: true,
    marquee: false
  },
  {
    id: "java",
    visible: true,
    name: "Java",
    category: "backend",
    use: "Développer des applications de bureau.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "git-github",
    visible: true,
    name: "Git & GitHub",
    category: "ia",
    use: "Suivre chaque changement et travailler à plusieurs.",
    aliases: [
      "Git"
    ],
    thisSite: true,
    marquee: false
  },
  {
    id: "agentic-ai",
    visible: true,
    name: "Agentic AI",
    category: "ia",
    use: "Créer des agents qui enchaînent seuls plusieurs tâches.",
    aliases: [],
    thisSite: false,
    marquee: true
  },
  {
    id: "figma",
    visible: true,
    name: "Figma",
    category: "ia",
    use: "Dessiner les écrans avant de les coder.",
    aliases: [],
    thisSite: false,
    marquee: true
  },
  {
    id: "supabase",
    visible: true,
    name: "Supabase",
    category: "backend",
    use: "Base de données et authentification prêtes à l'emploi.",
    aliases: [],
    thisSite: false,
    marquee: true
  },
  {
    id: "openai-api",
    visible: true,
    name: "OpenAI API",
    category: "ia",
    use: "Ajouter des assistants et de l'automatisation.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "postgresql",
    visible: true,
    name: "PostgreSQL",
    category: "backend",
    use: "Une base relationnelle pour les besoins avancés.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "firebase",
    visible: true,
    name: "Firebase",
    category: "mobile",
    use: "Authentification et données en temps réel.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "docker",
    visible: true,
    name: "Docker",
    category: "backend",
    use: "Retrouver le même environnement partout.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "vercel",
    visible: true,
    name: "Vercel",
    category: "ia",
    use: "Mettre en ligne à chaque mise à jour du code.",
    aliases: [],
    thisSite: false,
    marquee: false
  },
  {
    id: "postman",
    visible: true,
    name: "Postman",
    category: "ia",
    use: "Tester les API avant de les brancher.",
    aliases: [],
    thisSite: false,
    marquee: false
  }
] satisfies Docs["technologies"]["items"];

export const domains = [
  {
    id: "web",
    visible: true,
    icon: "code",
    title: "Frontend Web Modern",
    subtitle: "Web Application & SSR High Performance",
    desc: "Conception de Web Apps sur-mesure ultra réactives, optimisées SEO, avec des temps de chargement éclair et une expérience utilisateur sans couture.",
    techs: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "JavaScript",
      "Figma"
    ],
    highlights: [
      "Architecture Clean Code & composants réutilisables",
      "SSR / SSG pour un référencement Google maximal",
      "Animations fluides 60 FPS avec Framer Motion"
    ]
  },
  {
    id: "mobile",
    visible: true,
    icon: "mobile",
    title: "Développement Mobile Cross-Platform",
    subtitle: "Applications iOS & Android Natives",
    desc: "Création d'applications mobiles fluides avec intégration directe de passerelles de paiement locales (Mobile Money) et notifications push en temps réel.",
    techs: [
      "Flutter",
      "Dart",
      "Mobile Money",
      "Firebase",
      "REST APIs"
    ],
    highlights: [
      "Interface utilisateur native sur iOS et Android",
      "Paiements Mobile Money automatisés et sécurisés",
      "Mode offline-first avec synchronisation automatique"
    ]
  },
  {
    id: "backend",
    visible: true,
    icon: "plug",
    title: "Backend & Architectures API",
    subtitle: "Microservices, REST & Datastores",
    desc: "Architectures serveurs robustes et scalables, capables de traiter des milliers de requêtes simultanées avec authentification sécurisée.",
    techs: [
      "Node.js",
      "Express.js",
      "PHP",
      "MySQL",
      "PostgreSQL",
      "Supabase",
      "Docker"
    ],
    highlights: [
      "Sécurité renforcée (JWT, CORS, Rate Limiting, Sanitization)",
      "Gestion optimisée des bases de données relationnelles",
      "Déploiement containerisé et CI/CD automatisé"
    ]
  },
  {
    id: "ai",
    visible: true,
    icon: "bot",
    title: "IA, Prompting & Automation",
    subtitle: "Workflows Intelligents & Modèles Génératifs",
    desc: "Intégration de modèles de langage avancés (OpenAI / Claude) dans vos outils métier pour automatiser les tâches répétitives et booster la productivité.",
    techs: [
      "OpenAI API",
      "Prompt IA",
      "Automation",
      "Claude",
      "Agentic AI",
      "JSON Structured"
    ],
    highlights: [
      "Génération automatique de contenu et réponses intelligentes",
      "Fine-tuning des prompts pour des résultats ultra précis",
      "Pipelines d'automatisation d'actions répétitives"
    ]
  }
] satisfies Docs["domains"]["items"];
