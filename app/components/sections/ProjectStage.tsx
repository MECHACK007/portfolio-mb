"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/app/lib/cn";
import type { Project as FullProject } from "@/app/lib/content/schema";
import ProjectImage from "@/app/components/ui/ProjectImage";
import { EASE_EXPO, FadeIn } from "@/app/components/ui/Reveal";
import RollText from "@/app/components/ui/RollText";
import { useLenis } from "@/app/components/ui/SmoothScroll";

type Project = Pick<FullProject, "slug" | "title" | "description" | "image" | "color" | "tags">;
type ListProps = { projects: Project[] };

export default function ProjectStage({ projects: all }: ListProps) {
  // Projects still waiting for a screenshot come last.
  const projects = [...all.filter((project) => project.image), ...all.filter((project) => !project.image)];
  if (!projects.length) return null;

  return (
    <>
      <PinnedStage projects={projects} />
      <ProjectList projects={projects} />
    </>
  );
}

/** Desktop: the stage stays put while each screenshot wipes over the previous one. */
function PinnedStage({ projects }: ListProps) {
  const steps = Math.max(1, projects.length - 1);
  const ref = useRef<HTMLElement>(null);
  const lenisRef = useLenis();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const current = projects[active];

  useMotionValueEvent(scrollYProgress, "change", (value) => setActive(Math.round(value * steps)));

  const goTo = (index: number) => {
    const section = ref.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY + index * window.innerHeight;
    if (lenisRef?.current) lenisRef.current.scrollTo(top);
    else window.scrollTo({ top });
  };

  return (
    <section
      ref={ref}
      aria-label="Projets"
      style={{ height: `${projects.length * 100}vh` }}
      className="relative hidden lg:block"
    >
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        {projects.map((project, index) => (
          <div
            key={project.slug}
            aria-hidden="true"
            style={{
              background: `radial-gradient(75% 90% at 72% 38%, ${project.color}, transparent 72%)`,
            }}
            className={cn(
              "pointer-events-none absolute inset-0 transition-opacity duration-1000",
              index === active ? "opacity-45" : "opacity-0"
            )}
          />
        ))}

        <div className="container-x relative grid min-h-0 flex-1 grid-cols-12 items-center gap-10 pt-24">
          <div className="col-span-3 flex flex-col gap-10">
            <ol className="space-y-1">
              {projects.map((project, index) => (
                <li key={project.slug}>
                  <button
                    type="button"
                    onClick={() => goTo(index)}
                    aria-current={index === active}
                    className={cn(
                      "flex items-center gap-3 py-1 text-left font-medium transition-colors duration-500",
                      index === active ? "text-bone" : "text-bone/45 hover:text-bone"
                    )}
                  >
                    <span
                      className={cn(
                        "h-px bg-ember transition-[width] duration-700 ease-expo",
                        index === active ? "w-8" : "w-0"
                      )}
                    />
                    {project.title}
                  </button>
                </li>
              ))}
            </ol>

            <motion.div
              key={current.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_EXPO }}
              className="min-h-[13rem]"
            >
              <p className="leading-relaxed text-bone/85">{current.description}</p>
              <p className="mt-4 text-sm font-medium text-ember">{current.tags.join(", ")}</p>
            </motion.div>
          </div>

          <Link
            href={`/portfolio/${current.slug}`}
            data-cursor="view"
            data-cursor-label="Ouvrir"
            aria-label={`Voir le projet ${current.title}`}
            className="relative col-span-9 ml-auto block aspect-[1905/911] w-full max-w-[116vh] overflow-hidden rounded-2xl bg-ink-2 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.75)]"
          >
            {projects.map((project, index) => (
              <Slide key={project.slug} project={project} index={index} steps={steps} progress={scrollYProgress} />
            ))}
          </Link>
        </div>

        <div className="container-x relative flex items-end justify-between gap-10 pb-8 pt-6">
          <h2 className={cn(
              "overflow-hidden whitespace-nowrap pb-[0.12em] font-bold tracking-[-0.055em]",
              current.title.length > 20 ? "text-[min(4.2vw,4.9rem)]" : "text-[min(6.2vw,6.4rem)]",
              "leading-none"
            )}>
            <motion.span
              key={current.slug}
              initial={{ y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.9, ease: EASE_EXPO }}
              className="block"
            >
              {current.title}
            </motion.span>
          </h2>
          <Link
            href={`/portfolio/${current.slug}`}
            className="group mb-3 mr-24 flex shrink-0 items-center gap-3 rounded-full bg-bone py-2 pl-6 pr-2 font-semibold text-ink transition-colors duration-500 hover:bg-ember"
          >
            <RollText>Voir le projet</RollText>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-bone transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Slide({
  project,
  index,
  steps,
  progress,
}: {
  project: Project;
  index: number;
  steps: number;
  progress: MotionValue<number>;
}) {
  // The wipe is centered between two stops, leaving each project still for a while.
  // Function form on purpose: the range form is handed to a native scroll timeline, which drops the end state.
  const covered = () => Math.min(1, Math.max(0, (progress.get() * steps - (index - 0.8)) / 0.6));
  const clipPath = useTransform(() => `inset(${(1 - covered()) * 100}% 0% 0% 0%)`);
  const scale = useTransform(() => 1.18 - covered() * 0.18);

  return (
    <motion.div style={index === 0 ? undefined : { clipPath }} className="absolute inset-0">
      <motion.div style={index === 0 ? undefined : { scale }} className="absolute inset-0">
        <Screenshot project={project} sizes="(min-width: 1472px) 1080px, 72vw" />
      </motion.div>
    </motion.div>
  );
}

/** Fills the wide frame without cutting the interface: portrait shots sit whole over a blurred copy of themselves. */
function Screenshot({ project, sizes }: { project: Project; sizes: string }) {
  const { image, title } = project;
  if (!image) return <ProjectImage image={null} title={title} />;
  if (image.height <= image.width) {
    return <ProjectImage image={image} title={title} fill sizes={sizes} className="object-cover" />;
  }
  return (
    <>
      <ProjectImage image={image} title={title} alt="" fill sizes="200px" className="scale-125 object-cover blur-2xl" />
      <div
        style={{ aspectRatio: `${image.width} / ${image.height}` }}
        className="absolute inset-y-0 left-1/2 max-w-full -translate-x-1/2 [mask-image:linear-gradient(to_right,transparent,black_16%,black_84%,transparent)]"
      >
        <ProjectImage image={image} title={title} fill sizes="40vw" className="object-cover" />
      </div>
    </>
  );
}

/** Small screens: same content, plain vertical flow. */
function ProjectList({ projects }: ListProps) {
  return (
    <section aria-label="Projets" className="container-x space-y-20 pb-24 lg:hidden">
      {projects.map((project) => (
        <FadeIn key={project.slug}>
          <Link href={`/portfolio/${project.slug}`} className="block">
            <div
              className="relative overflow-hidden rounded-2xl"
              style={{ boxShadow: `0 30px 90px -20px ${project.color}99` }}
            >
              <div
                className={cn(
                  "relative",
                  project.image && project.image.height > project.image.width
                    ? "aspect-[4/5]"
                    : "aspect-[1905/911]"
                )}
              >
                <Screenshot project={project} sizes="95vw" />
              </div>
            </div>
            <h2 className="mt-8 text-[clamp(2.6rem,12vw,5rem)] font-bold leading-[0.9] tracking-[-0.055em]">
              {project.title}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-bone/85">{project.description}</p>
            <p className="mt-4 flex items-center justify-between gap-4 font-medium text-ember">
              {project.tags.join(", ")}
              <ArrowUpRight className="h-6 w-6 shrink-0" aria-hidden="true" />
            </p>
          </Link>
        </FadeIn>
      ))}
    </section>
  );
}
