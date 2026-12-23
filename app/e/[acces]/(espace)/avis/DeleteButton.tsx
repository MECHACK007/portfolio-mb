"use client";

/** Suppression définitive : demande confirmation avant d'envoyer le formulaire. */
export default function DeleteButton({ id, name }: { id: string; name: string }) {
  return (
    <button
      name="decision"
      value={`deleted:${id}`}
      onClick={(e) => {
        if (!window.confirm(`Supprimer définitivement l'avis de ${name} ?`)) e.preventDefault();
      }}
      className="rounded-full px-4 py-2 text-sm font-semibold text-smoke transition-colors hover:text-ember"
    >
      Supprimer
    </button>
  );
}
