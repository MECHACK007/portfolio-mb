import "server-only";
import { Resend } from "resend";
import { ADMIN_PATH } from "@/app/lib/adminPath";

export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Resend n'accepte que les domaines vérifiés : une adresse personnelle ne peut pas servir d'expéditeur. */
export function mailSender() {
  const from = process.env.CONTACT_EMAIL_FROM?.trim();
  const usable = from && !/@(tondomaine|example|icloud|gmail|outlook|hotmail|yahoo)\./i.test(from);
  return `Portfolio Rosca <${usable ? from : "onboarding@resend.dev"}>`;
}

/** Boîte de Rosca ; les adresses d'exemple du fichier .env sont ignorées. */
export function mailRecipient() {
  const to = process.env.CONTACT_EMAIL_TO?.trim();
  return to && !/@(tondomaine|example)\./i.test(to) ? to : "roscabangoulou@gmail.com";
}

/** Adresse du site : jamais lue dans la requête, sinon un lien envoyé par email pourrait être détourné. */
export function siteUrl() {
  const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL } = process.env;
  const host = VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : VERCEL_BRANCH_URL || VERCEL_URL;
  if (host) return `https://${host}`;
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
}

/** Alerte de sécurité. Un échec d'envoi ne doit jamais empêcher la connexion : il est seulement journalisé. */
export async function sendAdminAlert(title: string, text: string, client: { ip: string; userAgent: string }) {
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY?.trim()).emails.send({
      from: mailSender(),
      to: [mailRecipient()],
      subject: `[Sécurité] ${title}`,
      text: `${text}\n\nAdresse IP : ${client.ip}\nAppareil : ${client.userAgent}\n\n${siteUrl()}${ADMIN_PATH}/securite`,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("Alerte de sécurité non envoyée :", err);
  }
}
