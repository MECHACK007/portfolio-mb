"use client";

import type { ReactNode } from "react";

type Props = { action: (formData: FormData) => Promise<void>; className?: string; children: ReactNode };

/**
 * Formulaire qui recharge la page une fois l'action faite.
 * Avec Next.js 16.2.12, la page à jour est bien reçue mais ne s'affiche pas toujours : l'écran montrerait un état périmé.
 */
export default function ActionForm({ action, className, children }: Props) {
  return (
    <form
      className={className}
      action={async (formData) => {
        await action(formData);
        window.location.reload();
      }}
    >
      {children}
    </form>
  );
}
