"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Settings } from "@/app/lib/content/schema";

type Site = Settings & { ctaTitle: string; ctaText: string };

const SiteContext = createContext<Site | null>(null);

export function SiteProvider({ value, children }: { value: Site; children: ReactNode }) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

/** Coordonnées et textes communs à toutes les pages, réglés depuis l'espace admin. */
export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite() doit être appelé dans <SiteProvider>.");
  return site;
}
