import { ArrowUpRight, Check, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ADMIN_PATH } from "@/app/lib/adminPath";
import { requireAdmin } from "@/app/lib/adminSession";
import { cn } from "@/app/lib/cn";
import { getContent } from "@/app/lib/content";
import type { Docs, SiteImage } from "@/app/lib/content/schema";
import { formatDate } from "@/app/lib/formatDate";
import { getAllReviews } from "@/app/lib/reviews";
import { rubriques } from "../_ui/rubriques";

/** Ce qui manque ou mérite une vérification, avec le lien direct pour le corriger. */
function findTasks(docs: Docs, pending: number) {
  const tasks: { text: string; href: string }[] = [];
  if (pending) tasks.push({ text: pending > 1 ? `${pending} avis attendent votre validation` : "Un avis attend votre validation", href: "avis" });
  if (!docs.hero.photo) tasks.push({ text: "Ajoutez votre photo d'accueil", href: "accueil" });
  if (!docs.about.photo) tasks.push({ text: "Ajoutez votre portrait", href: "a-propos" });
  if (!docs.about.cv) tasks.push({ text: "Ajoutez votre CV", href: "a-propos" });
  for (const project of docs.projects.items) {
    if (project.visible && !project.image) tasks.push({ text: `Ajoutez une capture à « ${project.title} »`, href: `projets?ouvrir=${project.id}` });
  }
  if (!docs.credentials.items.some((item) => item.kind === "badge")) tasks.push({ text: "Ajoutez votre premier badge", href: "certificats?ouvrir=nouveau" });
  for (const item of docs.credentials.items) {
    if (item.visible && !item.url && !item.image) tasks.push({ text: `Ajoutez une image ou un lien à « ${item.title} »`, href: `certificats?ouvrir=${item.id}` });
  }
  return tasks;
}

const shortcuts = [
  ["projets", "Projet"],
  ["parcours", "Poste"],
  ["diplomes", "Diplôme"],
  ["certificats", "Certificat"],
  ["technologies", "Technologie"],
];

export default async function DashboardPage() {
  await requireAdmin();
  const [{ docs, meta }, reviews] = await Promise.all([getContent(), getAllReviews()]);
  const pending = reviews.filter((review) => review.status === "pending").length;
  const tasks = findTasks(docs, pending);
  const projects = docs.projects.items.filter((item) => item.visible);
  const recent = rubriques
    .flatMap(({ slug, key, label }) => {
      const { updatedAt } = meta[key];
      return updatedAt ? [{ slug, label, updatedAt }] : [];
    })
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5);

  const shown = (list: { items: { visible: boolean }[] }) => list.items.filter((item) => item.visible).length;
  const counts = [
    { slug: "parcours", label: "Postes", count: shown(docs.experiences) },
    { slug: "diplomes", label: "Diplômes", count: shown(docs.diplomas) },
    { slug: "certificats", label: "Certificats & badges", count: shown(docs.credentials) },
    { slug: "technologies", label: "Technologies", count: shown(docs.technologies) },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-4xl font-bold tracking-[-0.045em] sm:text-6xl">
          Bonjour <span className="font-serif font-normal italic tracking-[-0.02em] text-ember">Rosca.</span>
        </h1>
        <ul aria-label="Ajouter" className="flex flex-wrap gap-2">
          {shortcuts.map(([slug, label]) => (
            <li key={slug}>
              <Link href={`${ADMIN_PATH}/${slug}?ouvrir=nouveau`} prefetch={false} className="flex items-center gap-1.5 rounded-full border border-bone/20 px-4 py-2 text-sm font-semibold transition-colors hover:border-ember hover:bg-ember hover:text-ink">
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="sr-only">Ajouter : </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-6 xl:grid-cols-12">
        <PhotoTile href="accueil" image={docs.hero.photo} label="Accueil" className="min-h-96 md:col-span-3 xl:col-span-4 xl:row-span-2">
          <span className="flex items-center gap-2 text-sm">
            <span className={cn("h-2.5 w-2.5 rounded-full", docs.hero.available ? "bg-emerald-400" : "bg-amber-400")} />
            {docs.hero.availability}
          </span>
        </PhotoTile>

        <section className="flex flex-col rounded-[1.75rem] bg-bone p-6 text-ink sm:p-8 md:col-span-3 xl:col-span-8">
          <h2 className="text-2xl font-bold tracking-[-0.035em]">{tasks.length ? "À faire" : "Tout est complet"}</h2>
          {tasks.length ? (
            <ul className="mt-4 grid gap-x-8 xl:grid-cols-2">
              {tasks.slice(0, 6).map((task) => (
                <li key={task.href + task.text} className="border-t border-ink/15">
                  <Link href={`${ADMIN_PATH}/${task.href}`} prefetch={false} className="group flex items-center justify-between gap-4 py-3.5 font-medium transition-colors hover:text-rust">
                    <span className="min-w-0">{task.text}</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:rotate-45" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 flex items-center gap-2 text-stone">
              <Check className="h-5 w-5 text-rust" /> Photos, CV, projets et certificats sont en place.
            </p>
          )}
        </section>

        <TileLink href="projets" className="bg-ink-2 hover:bg-ink-3 md:col-span-6 xl:col-span-8">
          <Heading count={projects.length} label={projects.length > 1 ? "projets en ligne" : "projet en ligne"} />
          <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {projects.slice(0, 5).map((project, index) => (
              <span key={project.id} style={{ background: project.color }} className={cn("relative block aspect-[4/3] overflow-hidden rounded-xl", index > 2 && "max-sm:hidden")}>
                {project.image ? (
                  <Image src={project.image.src} fill alt="" sizes="180px" style={{ objectPosition: `${project.image.x}% ${project.image.y}%` }} className="object-cover" />
                ) : (
                  <span className="absolute inset-0 flex items-end bg-ink/70 p-3 text-sm font-medium leading-tight">Capture à ajouter</span>
                )}
              </span>
            ))}
          </div>
        </TileLink>

        {counts.map(({ slug, label, count }) => (
          <TileLink key={slug} href={slug} className="bg-ink-2 hover:bg-ink-3 md:col-span-3">
            <Heading count={count} label={label} />
          </TileLink>
        ))}

        <PhotoTile href="a-propos" image={docs.about.photo} label="À propos" className="min-h-64 md:col-span-3 xl:col-span-4">
          <span className="text-sm">{docs.about.cv ? "CV en ligne" : "Pas de CV"}</span>
        </PhotoTile>

        <section className="rounded-[1.75rem] bg-ink-2 p-6 sm:p-8 md:col-span-3 xl:col-span-8">
          <h2 className="text-2xl font-bold tracking-[-0.035em]">Dernières publications</h2>
          {recent.length ? (
            <ul className="mt-4">
              {recent.map(({ slug, label, updatedAt }) => (
                <li key={slug} className="border-t border-bone/10">
                  <Link href={`${ADMIN_PATH}/${slug}`} prefetch={false} className="flex flex-wrap justify-between gap-x-4 py-3 transition-colors hover:text-ember">
                    <span className="font-medium">{label}</span>
                    <span className="text-sm text-smoke">{formatDate(updatedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 max-w-[50ch] text-smoke">
              Rien pour l&apos;instant : le site montre son contenu de départ. Ouvrez une rubrique, modifiez, puis publiez.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function TileLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={`${ADMIN_PATH}/${href}`} prefetch={false} className={cn("group block rounded-[1.75rem] p-6 transition-colors duration-300 sm:p-7", className)}>
      {children}
    </Link>
  );
}

function Heading({ count, label }: { count: number; label: string }) {
  return (
    <span className="flex items-start justify-between gap-3">
      <span>
        <span className="block font-display text-5xl font-bold leading-none tracking-[-0.06em]">{count}</span>
        <span className="mt-2 block text-smoke">{label}</span>
      </span>
      <ArrowUpRight aria-hidden="true" className="h-5 w-5 text-smoke transition duration-300 group-hover:rotate-45 group-hover:text-ember" />
    </span>
  );
}

function PhotoTile({ href, image, label, className, children }: { href: string; image: SiteImage | null; label: string; className?: string; children: ReactNode }) {
  return (
    <TileLink href={href} className={cn("relative flex flex-col justify-end overflow-hidden bg-ink-3", className)}>
      {image && (
        <Image
          src={image.src}
          fill
          alt=""
          loading="eager"
          sizes="(min-width: 1280px) 420px, 90vw"
          placeholder="blur"
          blurDataURL={image.blur}
          style={{ objectPosition: `${image.x}% ${image.y}%` }}
          className="object-cover transition-transform duration-1000 ease-expo group-hover:scale-105"
        />
      )}
      <span aria-hidden="true" className="absolute -inset-px bg-linear-to-t from-ink via-ink/10 to-transparent" />
      <span className="relative flex items-end justify-between gap-4">
        <span>
          <span className="block font-display text-3xl font-bold tracking-[-0.045em]">{label}</span>
          <span className="mt-1 block">{children}</span>
        </span>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ember text-ink transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight aria-hidden="true" className="h-5 w-5" />
        </span>
      </span>
    </TileLink>
  );
}
