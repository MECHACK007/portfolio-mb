import "server-only";
import { Resend } from "resend";
import type { NewReview } from "@/app/lib/reviews";

/** Adresse du site : jamais lue dans la requête, sinon le lien de modération pourrait être détourné. */
function siteUrl() {
  const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL } = process.env;
  const host = VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : VERCEL_BRANCH_URL || VERCEL_URL;
  if (host) return `https://${host}`;
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Resend n'accepte que les domaines vérifiés : une adresse personnelle ne peut pas servir d'expéditeur. */
function sender() {
  const from = process.env.CONTACT_EMAIL_FROM?.trim();
  const usable = from && !/@(tondomaine|example|icloud|gmail|outlook|hotmail|yahoo)\./i.test(from);
  return usable ? from : "onboarding@resend.dev";
}

/** Même destinataire par défaut que /api/contact ; les adresses d'exemple du fichier .env sont ignorées. */
function recipient() {
  const to = process.env.CONTACT_EMAIL_TO?.trim();
  return to && !/@(tondomaine|example)\./i.test(to) ? to : "roscabangoulou@gmail.com";
}

/** Prévient Rosca qu'un avis attend sa décision. */
export async function sendModerationEmail(review: NewReview, token: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error("RESEND_API_KEY manquante");

  const link = `${siteUrl()}/temoignage/moderation?token=${token}`;
  const { error } = await new Resend(apiKey).emails.send({
    from: `Portfolio Rosca <${sender()}>`,
    to: [recipient()],
    replyTo: review.email,
    subject: `Nouvel avis de ${review.name} (${review.rating}/5)`,
    html: `
      <div style="max-width:600px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;color:#18181b;line-height:1.6">
        <h1 style="font-size:22px">Un avis attend votre validation</h1>
        <p><strong>${escapeHtml(review.name)}</strong>${review.role ? `, ${escapeHtml(review.role)}` : ""}<br>
        ${escapeHtml(review.email)}</p>
        <p>Projet : ${escapeHtml(review.project)}<br>Note : ${review.rating}/5</p>
        <blockquote style="margin:20px 0;padding:12px 16px;border-left:4px solid #11596A;background:#fafafa;white-space:pre-wrap">${escapeHtml(review.quote)}</blockquote>
        <p><a href="${link}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#11596A;color:#fff;text-decoration:none;font-weight:bold">Publier ou refuser</a></p>
        <p style="font-size:13px;color:#71717a">Gardez cet email : le même lien permet de retirer l'avis plus tard. Ne le transférez pas.</p>
      </div>`,
  });
  if (error) throw new Error(error.message);
}
