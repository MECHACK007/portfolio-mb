import type { ReactNode } from "react";

// Jamais de version préparée au build : chaque requête est vérifiée et porte son propre nonce CSP.
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return children;
}
