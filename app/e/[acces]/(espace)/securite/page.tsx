import { listEvents, listSessions, requireAdmin, type EventKind } from "@/app/lib/adminSession";
import { formatDate } from "@/app/lib/formatDate";
import { revokeSessions } from "../../actions";
import ActionForm from "../ActionForm";

const eventLabels: Record<EventKind, string> = {
  password_failed: "Mot de passe refusé",
  password_ok: "Mot de passe accepté",
  code_failed: "Code refusé",
  code_locked: "Connexion bloquée après 5 codes faux",
  login: "Connexion réussie",
  mfa_enrolled: "Double authentification activée",
  logout: "Déconnexion",
  session_revoked: "Session fermée à distance",
  review_published: "Avis publié",
  review_rejected: "Avis refusé ou retiré",
  review_deleted: "Avis supprimé",
  content_saved: "Contenu publié",
};
const warnings: EventKind[] = ["password_failed", "code_failed", "code_locked"];

/** « Chrome sur Windows » : assez pour reconnaître son appareil. */
function device(userAgent: string) {
  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /Firefox\//.test(userAgent)
      ? "Firefox"
      : /Chrome\//.test(userAgent)
        ? "Chrome"
        : /Safari\//.test(userAgent)
          ? "Safari"
          : "Navigateur inconnu";
  const system = userAgent.match(/Windows|Android|iPhone|iPad|Mac OS X|Linux/)?.[0].replace("Mac OS X", "Mac");
  return system ? `${browser} sur ${system}` : browser;
}

const buttonClass =
  "rounded-full border border-bone/25 px-4 py-2 text-sm font-semibold transition-colors hover:border-ember hover:text-ember";

export default async function SecurityPage() {
  const { sessionId } = await requireAdmin();
  const [sessions, events] = await Promise.all([listSessions(), listEvents()]);

  return (
    <div>
      <h1 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl">Sécurité</h1>
      <p className="mt-4 max-w-[60ch] text-smoke">
        Vous êtes déconnecté après 30 minutes sans activité, et au bout de 8 heures dans tous les cas.
      </p>

      <ActionForm action={revokeSessions} className="mt-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold">Sessions ouvertes</h2>
          {sessions.length > 1 && (
            <button name="session" value="others" className={buttonClass}>
              Fermer toutes les autres
            </button>
          )}
        </div>
        <ul className="mt-4">
          {sessions.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 border-t border-bone/10 py-5"
            >
              <div className="min-w-0">
                <p className="font-semibold">{device(item.user_agent)}</p>
                <p className="break-words text-sm text-smoke">
                  Adresse IP {item.ip}, active le {formatDate(item.last_seen_at)}
                </p>
              </div>
              {item.id === sessionId ? (
                <span className="text-sm text-ember">Cet appareil</span>
              ) : (
                <button name="session" value={item.id} className={buttonClass}>
                  Fermer
                </button>
              )}
            </li>
          ))}
        </ul>
      </ActionForm>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold">Dernières activités</h2>
        <ul className="mt-4">
          {events.map((event) => (
            <li key={event.id} className="grid gap-x-6 border-t border-bone/10 py-4 sm:grid-cols-3">
              <span className={warnings.includes(event.kind) ? "font-medium text-ember" : "font-medium"}>
                {eventLabels[event.kind] ?? event.kind}
              </span>
              <span className="text-sm text-smoke sm:pt-0.5">{formatDate(event.created_at)}</span>
              <span className="min-w-0 break-words text-sm text-smoke sm:pt-0.5">
                {device(event.user_agent)}, {event.ip}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
