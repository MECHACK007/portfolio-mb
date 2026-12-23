import { requireAdmin } from "@/app/lib/adminSession";
import { formatDate } from "@/app/lib/formatDate";
import { getAllReviews, type ReviewStatus } from "@/app/lib/reviews";
import { moderateReview } from "../../actions";
import ActionForm from "../ActionForm";
import DeleteButton from "./DeleteButton";

const groups: { status: ReviewStatus; title: string; empty: string }[] = [
  { status: "pending", title: "À valider", empty: "Aucun avis en attente." },
  { status: "published", title: "En ligne", empty: "Aucun avis publié." },
  { status: "rejected", title: "Refusés ou retirés", empty: "Aucun avis refusé." },
];

export default async function AdminReviewsPage() {
  await requireAdmin();
  const reviews = await getAllReviews();

  return (
    <ActionForm action={moderateReview}>
      <h1 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl">Avis clients</h1>

      {groups.map(({ status, title, empty }) => {
        const items = reviews.filter((review) => review.status === status);
        return (
          <section key={status} className="mt-14">
            <h2 className="text-2xl font-semibold">
              {title} <span className="text-smoke">({items.length})</span>
            </h2>
            {items.length === 0 && <p className="mt-4 border-t border-bone/10 pt-4 text-smoke">{empty}</p>}
            <ul className="mt-4">
              {items.map((review) => (
                <li key={review.id} className="grid gap-6 border-t border-bone/10 py-8 lg:grid-cols-12">
                  <div className="min-w-0 break-words text-sm text-smoke lg:col-span-4">
                    <p className="text-lg font-semibold text-bone">{review.name}</p>
                    {review.role && <p>{review.role}</p>}
                    <p>
                      <a href={`mailto:${review.email}`} className="text-ember underline underline-offset-4">
                        {review.email}
                      </a>
                    </p>
                    <p className="mt-3">Projet : {review.project}</p>
                    <p>Note : {review.rating}/5</p>
                    <p>Reçu le {formatDate(review.created_at)}</p>
                  </div>
                  <div className="min-w-0 lg:col-span-8">
                    <p className="max-w-[68ch] whitespace-pre-line break-words text-lg leading-relaxed">{review.quote}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      {status !== "published" && (
                        <button
                          name="decision"
                          value={`published:${review.id}`}
                          className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-bone"
                        >
                          Publier
                        </button>
                      )}
                      {status !== "rejected" && (
                        <button
                          name="decision"
                          value={`rejected:${review.id}`}
                          className="rounded-full border border-bone/25 px-5 py-2 text-sm font-semibold transition-colors hover:border-ember hover:text-ember"
                        >
                          {status === "published" ? "Retirer du site" : "Refuser"}
                        </button>
                      )}
                      <DeleteButton id={review.id} name={review.name} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </ActionForm>
  );
}
