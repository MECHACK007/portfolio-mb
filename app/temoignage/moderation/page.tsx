import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getReviewByToken, hasDatabase, type ReviewStatus } from "@/app/lib/reviews";
import { moderateReview } from "../actions";

export const metadata: Metadata = {
  title: "Modération d'un avis — Rosca",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const statusText: Record<ReviewStatus, string> = {
  pending: "Cet avis attend votre décision.",
  published: "Cet avis est en ligne.",
  rejected: "Cet avis n'est pas visible sur le site.",
};

export default async function ModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const token = z.uuid().safeParse((await searchParams).token);
  if (!token.success || !hasDatabase()) notFound();
  const review = await getReviewByToken(token.data);
  if (!review) notFound();

  return (
    <section className="container-x pb-24 pt-36 sm:pb-36 sm:pt-44">
      <h1 className="text-[clamp(2.2rem,4.6vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.045em]">
        Avis de <span className="font-serif font-normal italic tracking-[-0.02em] text-ember">{review.name}</span>
      </h1>
      <p role="status" className="mt-6 text-lg text-bone/80">
        {statusText[review.status]}
      </p>

      <div className="mt-12 max-w-3xl border-t border-bone/10 pt-10">
        <blockquote className="whitespace-pre-line break-words font-serif text-2xl leading-snug text-bone sm:text-3xl">
          «&nbsp;{review.quote}&nbsp;»
        </blockquote>
        <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 [&_dd]:break-words [&_dt]:text-smoke">
          <dt>Note</dt>
          <dd>{review.rating}/5</dd>
          <dt>Projet</dt>
          <dd>{review.project}</dd>
          {review.role && (
            <>
              <dt>Fonction</dt>
              <dd>{review.role}</dd>
            </>
          )}
          <dt>Email (privé)</dt>
          <dd>
            <a href={`mailto:${review.email}`} className="link-underline">
              {review.email}
            </a>
          </dd>
        </dl>

        <form action={moderateReview} className="mt-10 flex flex-wrap gap-4">
          <input type="hidden" name="token" value={token.data} />
          {review.status !== "published" && (
            <button
              name="status"
              value="published"
              className="rounded-full bg-ember px-7 py-3.5 font-semibold text-ink transition-colors duration-300 hover:bg-bone"
            >
              Publier
            </button>
          )}
          {review.status !== "rejected" && (
            <button
              name="status"
              value="rejected"
              className="rounded-full border border-bone/25 px-7 py-3.5 font-semibold transition-colors duration-300 hover:border-ember hover:text-ember"
            >
              {review.status === "published" ? "Retirer du site" : "Refuser"}
            </button>
          )}
          {review.status === "published" && (
            <Link href="/temoignage" className="rounded-full border border-bone/25 px-7 py-3.5 font-semibold">
              Voir la page
            </Link>
          )}
        </form>
      </div>
    </section>
  );
}
