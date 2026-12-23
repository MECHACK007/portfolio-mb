import Hero from "@/app/components/sections/Hero";
import MarqueeBand from "@/app/components/sections/MarqueeBand";
import StatsCounter from "@/app/components/sections/StatsCounter";
import SkillsCircuit from "@/app/components/sections/SkillsCircuit";
import AboutSection from "@/app/components/sections/AboutSection";
import ProjectsCarousel from "@/app/components/sections/ProjectsCarousel";
import TechStackTerminal from "@/app/components/sections/TechStackTerminal";
import CertificationsBadges from "@/app/components/sections/CertificationsBadges";
import TestimonialsBook from "@/app/components/sections/TestimonialsBook";
import { getPublishedReviews } from "@/app/lib/reviews";
import FinalCTA from "@/app/components/sections/FinalCTA";

export const revalidate = 3600;

export default async function Home() {
  const reviews = await getPublishedReviews(6);

  return (
    <>
      <Hero />
      <MarqueeBand />
      <StatsCounter />
      <SkillsCircuit />
      <AboutSection />
      <ProjectsCarousel />
      <TechStackTerminal />
      <CertificationsBadges index="06" />
      <TestimonialsBook index="07" items={reviews} />
      <FinalCTA />
    </>
  );
}
