import "server-only";
import { cache } from "react";
import { db, hasDatabase } from "@/app/lib/db";
import { defaults } from "./defaults";
import { DOC_KEYS, schemas, type DocKey, type Docs } from "./schema";

const MAX_VERSIONS = 15;

type Row = { key: DocKey; value: unknown; version: number; updated_at: Date };
type Meta = { version: number; updatedAt: Date | null };
export type Content = {
  docs: Docs;
  meta: Record<DocKey, Meta>;
  /** false tant que la base n'est pas reliée ou que les tables n'existent pas : le contenu de départ est servi. */
  ready: boolean;
};

const isMissingTable = (err: unknown) => (err as { code?: string }).code === "42P01";

/** Une ligne illisible (ancien format…) ne doit pas casser le site : on complète, sinon on revient au départ. */
function parse<K extends DocKey>(key: K, value: unknown): Docs[K] {
  const merged = value && typeof value === "object" ? { ...defaults[key], ...value } : value;
  const parsed = schemas[key].safeParse(merged);
  if (parsed.success) return parsed.data as Docs[K];
  console.error(`Rubrique « ${key} » illisible, contenu de départ utilisé :`, parsed.error.issues.slice(0, 3));
  return defaults[key];
}

/** Tout le contenu, éléments masqués compris. Lu en une seule requête, une fois par rendu. */
export const getContent = cache(async (): Promise<Content> => {
  const docs = { ...defaults } as Record<DocKey, unknown>;
  const meta = Object.fromEntries(DOC_KEYS.map((key) => [key, { version: 0, updatedAt: null }])) as Content["meta"];
  if (!hasDatabase()) return { docs: docs as Docs, meta, ready: false };

  let rows: Row[];
  try {
    rows = await db()<Row[]>`select key, value, version, updated_at from site_content`;
  } catch (err) {
    // Une base injoignable ne bloque pas le build ; ensuite, l'erreur laisse la dernière page valide en ligne.
    if (!isMissingTable(err) && process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.error("Contenu du site illisible, contenu de départ utilisé :", err);
    return { docs: docs as Docs, meta, ready: false };
  }
  for (const row of rows) {
    if (!(row.key in schemas)) continue;
    docs[row.key] = parse(row.key, row.value);
    meta[row.key] = { version: row.version, updatedAt: row.updated_at };
  }
  return { docs: docs as Docs, meta, ready: true };
});

const shown = <T extends { visible: boolean }>({ items }: { items: T[] }) => items.filter((item) => item.visible);

/** Contenu public : les éléments masqués n'atteignent jamais le navigateur du visiteur. */
export const getSite = cache(async () => {
  const { docs } = await getContent();
  return {
    ...docs,
    experiences: shown(docs.experiences),
    diplomas: shown(docs.diplomas),
    credentials: shown(docs.credentials),
    projects: shown(docs.projects),
    technologies: shown(docs.technologies),
    domains: shown(docs.domains),
  };
});

/* Fonctions d'administration : toujours appeler requireAdmin() avant. */

/** Enregistre et garde l'ancienne version. Renvoie null si quelqu'un a publié entre-temps (autre onglet). */
export async function saveDoc<K extends DocKey>(key: K, value: Docs[K], expected: number): Promise<number | null> {
  const sql = db();
  return sql.begin(async (tx) => {
    const [current] = await tx<{ version: number }[]>`select version from site_content where key = ${key} for update`;
    if ((current?.version ?? 0) !== expected) return null;

    if (current) {
      await tx`
        insert into site_content_history (key, value, version, created_at)
        select key, value, version, updated_at from site_content where key = ${key}`;
      await tx`
        delete from site_content_history
        where key = ${key} and id not in (
          select id from site_content_history where key = ${key} order by id desc limit ${MAX_VERSIONS}::int)`;
    }
    const [{ version }] = await tx<{ version: number }[]>`
      insert into site_content (key, value) values (${key}, ${tx.json(value)})
      on conflict (key) do update
      set value = excluded.value, version = site_content.version + 1, updated_at = now()
      returning version`;

    // Fichiers envoyés puis abandonnés. Un jour de délai : une autre rubrique peut être en cours d'édition.
    await tx`
      delete from media m
      where m.created_at < now() - interval '1 day'
        and not exists (select 1 from site_content c where c.value::text like '%' || m.id || '%')
        and not exists (select 1 from site_content_history h where h.value::text like '%' || m.id || '%')`;
    return version;
  });
}

export type Version = { id: string; created_at: Date };

export async function listVersions(key: DocKey): Promise<Version[]> {
  return [
    ...(await db()<Version[]>`
      select id, created_at from site_content_history where key = ${key} order by id desc`),
  ];
}

export async function getVersion<K extends DocKey>(key: K, id: string): Promise<Docs[K] | null> {
  const [row] = await db()<{ value: unknown }[]>`
    select value from site_content_history where key = ${key} and id = ${id}::bigint`;
  return row ? parse(key, row.value) : null;
}
