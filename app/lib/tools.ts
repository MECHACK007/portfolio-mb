import { projects, type Project } from "@/app/lib/projects";

export type ToolCategory = "web" | "mobile" | "backend" | "ia";

export const toolCategories: { id: ToolCategory; name: string }[] = [
  { id: "web", name: "Web" },
  { id: "mobile", name: "Mobile" },
  { id: "backend", name: "Backend & données" },
  { id: "ia", name: "IA & outils" },
];

type ToolSource = {
  name: string;
  category: ToolCategory;
  use: string;
  /** Names of this tool in the projects' techStack (defaults to its own name). */
  aliases?: string[];
  /** Used to build this very site. */
  thisSite?: boolean;
};

export type Tool = Omit<ToolSource, "aliases"> & { projects: Project[]; weight: number };

const sources: ToolSource[] = [
  { name: "React", category: "web", use: "Construire des interfaces en composants réutilisables.", thisSite: true },
  { name: "Next.js", category: "web", use: "Livrer des sites rapides et bien référencés.", thisSite: true },
  { name: "Flutter", category: "mobile", use: "Une seule base de code pour Android et iOS.", aliases: ["Flutter", "Dart"] },
  { name: "Node.js", category: "backend", use: "Faire tourner la logique serveur en JavaScript.", aliases: ["Node", "Node.js"] },
  { name: "TypeScript", category: "web", use: "Repérer les erreurs avant la mise en ligne.", thisSite: true },
  { name: "MySQL", category: "backend", use: "Stocker et relier les données métier." },
  // Laravel is a PHP framework: projects built with it count as PHP.
  { name: "PHP", category: "backend", use: "Construire la partie serveur de mes applications web.", aliases: ["PHP", "Laravel"] },
  { name: "Claude", category: "ia", use: "Brancher un modèle de langage sur des outils métier." },
  { name: "Tailwind CSS", category: "web", use: "Garder un design cohérent d'un écran à l'autre.", thisSite: true },
  { name: "Express", category: "backend", use: "Exposer des API REST légères." },
  { name: "MongoDB", category: "backend", use: "Gérer des données souples, sans schéma figé." },
  { name: "JavaScript", category: "web", use: "La base de tout ce qui bouge dans le navigateur.", thisSite: true },
  { name: "Mobile Money", category: "mobile", use: "Encaisser avec les moyens de paiement locaux.", aliases: ["Mobile Money API"] },
  { name: "Framer Motion", category: "web", use: "Donner du rythme et du mouvement aux interfaces.", thisSite: true },
  { name: "Java", category: "backend", use: "Développer des applications de bureau." },
  { name: "Git & GitHub", category: "ia", use: "Suivre chaque changement et travailler à plusieurs.", aliases: ["Git"], thisSite: true },
  { name: "Agentic AI", category: "ia", use: "Créer des agents qui enchaînent seuls plusieurs tâches." },
  { name: "Figma", category: "ia", use: "Dessiner les écrans avant de les coder." },
  { name: "Supabase", category: "backend", use: "Base de données et authentification prêtes à l'emploi." },
  { name: "OpenAI API", category: "ia", use: "Ajouter des assistants et de l'automatisation." },
  { name: "PostgreSQL", category: "backend", use: "Une base relationnelle pour les besoins avancés." },
  { name: "Firebase", category: "mobile", use: "Authentification et données en temps réel." },
  { name: "Docker", category: "backend", use: "Retrouver le même environnement partout." },
  { name: "Vercel", category: "ia", use: "Mettre en ligne à chaque mise à jour du code." },
  { name: "Postman", category: "ia", use: "Tester les API avant de les brancher." },
];

/** Projects are matched from their own techStack, so adding a project updates the wall by itself. */
export const tools: Tool[] = sources.map(({ aliases, ...tool }) => {
  const names = aliases ?? [tool.name];
  const matching = projects.filter((project) => project.specs.techStack.some((tech) => names.includes(tech)));
  return { ...tool, projects: matching, weight: matching.length + (tool.thisSite ? 1 : 0) };
});
