"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sendModerationEmail } from "@/app/lib/reviewEmail";
import { createReview, hasDatabase, setReviewStatus } from "@/app/lib/reviews";

export type ReviewFormState = { status: "idle" | "sent" | "error"; message?: string };

const text = (max: number, required: string) =>
  z.string().trim().min(1, required).max(max, `${max} caractères au maximum.`);

const reviewSchema = z.object({
  name: text(80, "Indiquez votre nom."),
  email: z.string().trim().max(200).pipe(z.email("Indiquez une adresse email valide.")),
  role: z.string().trim().max(120, "120 caractères au maximum."),
  project: text(120, "Indiquez le projet réalisé."),
  rating: z.coerce.number().int().min(1).max(5),
  quote: text(1000, "Écrivez votre avis."),
});

export async function submitReview(_prev: ReviewFormState, formData: FormData): Promise<ReviewFormState> {
  // Champ invisible : seul un robot le remplit.
  if (formData.get("website")) return { status: "sent" };

  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };

  const unavailable: ReviewFormState = {
    status: "error",
    message: "Votre avis n'a pas pu être enregistré. Réessayez plus tard ou envoyez-le par WhatsApp.",
  };
  if (!hasDatabase()) {
    console.error("DATABASE_URL manquante : avis non enregistré.");
    return unavailable;
  }

  let token: string | null;
  try {
    token = await createReview(parsed.data);
  } catch (err) {
    console.error("Avis non enregistré :", err);
    return unavailable;
  }
  if (!token) return unavailable;

  try {
    await sendModerationEmail(parsed.data, token);
  } catch (err) {
    // L'avis est déjà en base : l'échec de l'email ne concerne pas le visiteur.
    console.error("Avis enregistré, mais email de modération non envoyé :", err);
  }
  return { status: "sent" };
}

/** Le jeton secret reçu par email tient lieu d'autorisation. */
export async function moderateReview(formData: FormData) {
  const token = z.uuid().parse(formData.get("token"));
  const status = z.enum(["published", "rejected"]).parse(formData.get("status"));
  await setReviewStatus(token, status);
  revalidatePath("/");
  revalidatePath("/temoignage");
  revalidatePath("/temoignage/moderation");
}
