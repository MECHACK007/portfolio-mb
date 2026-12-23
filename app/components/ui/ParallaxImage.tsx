"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/app/lib/cn";
import type { SiteImage } from "@/app/lib/content/schema";
import ProjectImage from "./ProjectImage";

type Props = {
  image: SiteImage | null;
  title: string;
  preload?: boolean;
  sizes?: string;
  className?: string;
};

export default function ParallaxImage({ image, title, preload, sizes = "100vw", className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);

  return (
    <div ref={ref} className={cn("relative aspect-[16/10] overflow-hidden bg-ink-3", className)}>
      <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-[8%]">
        <ProjectImage image={image} title={title} fill preload={preload} sizes={sizes} className="object-cover" />
      </motion.div>
    </div>
  );
}
