"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ADMIN_PATH } from "@/app/lib/adminPath";

/** Habillage du site (menu, pied de page, intro…), absent de l'espace admin. */
export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname === ADMIN_PATH || pathname.startsWith(`${ADMIN_PATH}/`) ? null : children;
}
