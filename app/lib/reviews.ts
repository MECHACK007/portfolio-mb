import "server-only";
import { db, hasDatabase } from "@/app/lib/db";

/** Avis publié, tel qu'il est montré sur le site : l'email n'en fait jamais partie. */
export type Review = {
  id: string;
  name: string;
  role: string;
  project: string;
  rating: number;
  quote: string;
};

export type ReviewStatus = "pending" | "published" | "rejected";
export type AdminReview = Review & { email: string; status: ReviewStatus; created_at: Date };
export type NewReview = Omit<Review, "id"> & { email: string };

/** Au-delà, le formulaire se met en pause : évite d'inonder la base et la boîte mail. */
const MAX_PER_HOUR = 20;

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
    // Une base injoignable ne doit pas bloquer le build ; ensuite, l'erreur laisse la dernière page valide en ligne.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.error("Avis illisibles pendant le build :", err);
      return [];
    }
    throw err;
  }
}

/** Enregistre un avis en attente. Renvoie false si la limite horaire est atteinte. */
export async function createReview(review: NewReview): Promise<boolean> {
  const rows = await db()`
    insert into reviews (name, email, role, project, rating, quote)
    select ${review.name}, ${review.email}, ${review.role}, ${review.project}, ${review.rating}::smallint, ${review.quote}
    where (select count(*) from reviews where created_at > now() - interval '1 hour') < ${MAX_PER_HOUR}::int
    returning id`;
  return rows.length > 0;
}

/* Fonctions d'administration : toujours appeler requireAdmin() avant. */

export async function getAllReviews(): Promise<AdminReview[]> {
  return [
    ...(await db()<AdminReview[]>`
      select id, name, email, role, project, rating, quote, status, created_at from reviews
      order by (status = 'pending') desc, created_at desc
      limit 500`),
  ];
}

export async function setReviewStatus(id: string, status: Exclude<ReviewStatus, "pending">) {
  await db()`
    update reviews
    set status = ${status},
        published_at = case when ${status}::text = 'published' then coalesce(published_at, now()) else published_at end
    where id = ${id}`;
}

export async function deleteReview(id: string) {
  await db()`delete from reviews where id = ${id}`;
}

export async function countPendingReviews(): Promise<number> {
  const [{ count }] = await db()<{ count: number }[]>`select count(*)::int as count from reviews where status = 'pending'`;
  return count;
}
