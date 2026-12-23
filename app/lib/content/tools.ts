import type { Project, Technology } from "./schema";

export type ToolCategory = Technology["category"];

export const toolCategories: { id: ToolCategory; name: string }[] = [
  { id: "web", name: "Web" },
  { id: "mobile", name: "Mobile" },
  { id: "backend", name: "Backend & données" },
  { id: "ia", name: "IA & outils" },
];

export type Tool = Pick<Technology, "id" | "name" | "category" | "use" | "thisSite"> & {
  projects: Pick<Project, "slug" | "title">[];
  /** Plus il est grand, plus le nom est affiché en grand. */
  weight: number;
};

/** Les projets sont retrouvés par leurs technologies : en ajouter un met le mur d'outils à jour tout seul. */
export function buildTools(technologies: Technology[], projects: Project[]): Tool[] {
  return technologies.map(({ id, name, category, use, thisSite, aliases }) => {
    const names = [name, ...aliases].map((value) => value.toLowerCase());
    const used = projects.filter((project) => project.techStack.some((tech) => names.includes(tech.toLowerCase())));
    return {
      id,
      name,
      category,
      use,
      thisSite,
      projects: used.map(({ slug, title }) => ({ slug, title })),
      weight: used.length + (thisSite ? 1 : 0),
    };
  });
}
