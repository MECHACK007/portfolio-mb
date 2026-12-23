import "server-only";
import postgres from "postgres";

/** Avis publié, tel qu'il est montré sur le site : l'email et le jeton n'en font jamais partie. */
export type Review = {
  id: string;
  name: string;
  role: string;
  project: string;
  rating: number;
  quote: string;
};

export type ReviewStatus = "pending" | "published" | "rejected";
export type ModeratedReview = Review & { email: string; status: ReviewStatus };
export type NewReview = Omit<Review, "id"> & { email: string };

/** Au-delà, le formulaire se met en pause : évite d'inonder la base et la boîte mail. */
const MAX_PER_HOUR = 20;

const globalStore = globalThis as unknown as { reviewsSql?: postgres.Sql };

export const hasDatabase = () => Boolean(process.env.DATABASE_URL?.trim());

function db() {
  if (!globalStore.reviewsSql) {
    const url = new URL(process.env.DATABASE_URL!.trim());
    // Le client transmettrait les autres paramètres (channel_binding, pgbouncer…) au serveur, qui peut les refuser.
    for (const key of [...url.searchParams.keys()]) if (key !== "sslmode") url.searchParams.delete(key);
    globalStore.reviewsSql = postgres(url.toString(), {
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false, // requis par les « poolers » de Neon et Supabase
      onnotice: () => {},
    });
  }
  return globalStore.reviewsSql;
}

const isMissingTable = (err: unknown) => (err as { code?: string })?.code === "42P01";

/** Avis publiés, du plus récent au plus ancien. */
export async function getPublishedReviews(limit?: number): Promise<Review[]> {
  if (!hasDatabase()) return [];
  const sql = db();
  try {
    const rows = await sql<Review[]>`
      select id, name, role, project, rating, quote from reviews
      where status = 'published'
      order by published_at desc
      ${limit ? sql`limit ${limit}` : sql``}`;
    return [...rows];
  } catch (err) {
    if (isMissingTable(err)) return []; // la table naît avec le premier avis
    // Une base injoignable ne doit pas bloquer le build ; ensuite, l'erreur laisse la dernière page valide en ligne.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.error("Avis illisibles pendant le build :", err);
      return [];
    }
    throw err;
  }
}

/** Enregistre un avis en attente. Renvoie son jeton de modération, ou null si la limite horaire est atteinte. */
export async function createReview(review: NewReview): Promise<string | null> {
  const sql = db();
  await sql`
    create table if not exists reviews (
      id uuid primary key default gen_random_uuid(),
      token uuid not null unique default gen_random_uuid(),
      name text not null,
      email text not null,
      role text not null default '',
      project text not null,
      rating smallint not null check (rating between 1 and 5),
      quote text not null,
      status text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
      created_at timestamptz not null default now(),
      published_at timestamptz
    )`;
  const rows = await sql<{ token: string }[]>`
    insert into reviews (name, email, role, project, rating, quote)
    select ${review.name}, ${review.email}, ${review.role}, ${review.project}, ${review.rating}::smallint, ${review.quote}
    where (select count(*) from reviews where created_at > now() - interval '1 hour') < ${MAX_PER_HOUR}::int
    returning token`;
  return rows[0]?.token ?? null;
}

export async function getReviewByToken(token: string): Promise<ModeratedReview | null> {
  try {
    const rows = await db()<ModeratedReview[]>`
      select id, name, email, role, project, rating, quote, status from reviews where token = ${token}`;
    return rows[0] ?? null;
  } catch (err) {
    if (isMissingTable(err)) return null;
    throw err;
  }
}

export async function setReviewStatus(token: string, status: Exclude<ReviewStatus, "pending">) {
  await db()`
    update reviews
    set status = ${status},
        published_at = case when ${status}::text = 'published' then coalesce(published_at, now()) else published_at end
    where token = ${token}`;
}
