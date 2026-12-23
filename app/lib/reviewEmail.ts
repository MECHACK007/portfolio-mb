import "server-only";
import { Resend } from "resend";
import { ADMIN_PATH } from "@/app/lib/adminPath";
import { escapeHtml, mailRecipient, mailSender, siteUrl } from "@/app/lib/mail";
import type { NewReview } from "@/app/lib/reviews";

/** Prévient Rosca qu'un avis attend sa décision. */
export async function sendModerationEmail(review: NewReview) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error("RESEND_API_KEY manquante");

  const link = `${siteUrl()}${ADMIN_PATH}/avis`;
  const { error } = await new Resend(apiKey).emails.send({
    from: mailSender(),
    to: [mailRecipient()],
    replyTo: review.email,
    subject: `Nouvel avis de ${review.name} (${review.rating}/5)`,
    html: `
      <div style="max-width:600px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;color:#18181b;line-height:1.6">
        <h1 style="font-size:22px">Un avis attend votre validation</h1>
        <p><strong>${escapeHtml(review.name)}</strong>${review.role ? `, ${escapeHtml(review.role)}` : ""}<br>
        ${escapeHtml(review.email)}</p>
        <p>Projet : ${escapeHtml(review.project)}<br>Note : ${review.rating}/5</p>
        <blockquote style="margin:20px 0;padding:12px 16px;border-left:4px solid #11596A;background:#fafafa;white-space:pre-wrap">${escapeHtml(review.quote)}</blockquote>
        <p><a href="${link}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#11596A;color:#fff;text-decoration:none;font-weight:bold">Ouvrir l'espace admin</a></p>
      </div>`,
  });
  if (error) throw new Error(error.message);
}
