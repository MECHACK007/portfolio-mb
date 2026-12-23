import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { escapeHtml, mailRecipient, mailSender } from "@/app/lib/mail";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Indiquez votre nom.").max(80, "Nom trop long."),
  email: z.string().trim().max(200).pipe(z.email("Indiquez une adresse email valide.")),
  subject: z.string().trim().max(120).default(""),
  message: z.string().trim().min(1, "Écrivez votre message.").max(1500, "1500 caractères au maximum."),
  website: z.string().default(""), // champ invisible : seul un robot le remplit
});

const LOGO_CID = "logo-mb";

/** Logo joint à l'email (PNG : le WebP n'est pas lu partout). Sans lui, l'email part quand même. */
async function readLogo() {
  try {
    return await readFile(path.join(process.cwd(), "public/images/logo-mb-email.png"), "base64");
  } catch (err) {
    console.error("Logo de l'email introuvable:", err);
    return null;
  }
}

export async function POST(request: Request) {
  const parsed = contactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name, email, subject, message, website } = parsed.data;
  if (website) return NextResponse.json({ success: true });

  // Un échec doit se voir : le visiteur peut alors écrire depuis sa propre messagerie.
  const failure = NextResponse.json({ error: "Votre message n'a pas pu être envoyé." }, { status: 502 });

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("RESEND_API_KEY manquante : message de contact non envoyé.");
    return failure;
  }

  try {
    const logo = await readLogo();
    const { error } = await new Resend(apiKey).emails.send({
      from: mailSender(),
      to: [mailRecipient()],
      replyTo: email,
      subject: `[Contact Portfolio] ${name}${subject ? ` : ${subject}` : ""}`.replace(/\s+/g, " "),
      attachments: logo
        ? [{ filename: "logo-mb.png", content: logo, contentType: "image/png", contentId: LOGO_CID }]
        : undefined,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>Nouveau message de contact</title>
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f4f5; margin: 0; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; padding: 32px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); border: 1px solid #e4e4e7;">
              <div style="border-bottom: 2px solid #11596A; padding-bottom: 16px; margin-bottom: 24px;">
                ${logo ? `<img src="cid:${LOGO_CID}" alt="Logo Rosca MB" width="120" style="display: block; width: 120px; height: auto; border: 0; margin-bottom: 20px;">` : ""}
                <h1 style="color: #18181b; font-size: 22px; font-weight: 800; margin: 0;">Nouveau message de contact</h1>
                <p style="color: #71717a; font-size: 14px; margin-top: 4px; margin-bottom: 0;">Envoyé depuis le portfolio web</p>
              </div>

              <div style="margin-bottom: 16px;">
                <strong style="color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 4px;">Expéditeur</strong>
                <span style="color: #18181b; font-size: 16px; font-weight: 600;">${escapeHtml(name)}</span>
              </div>

              <div style="margin-bottom: 16px;">
                <strong style="color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 4px;">Email</strong>
                <a href="mailto:${escapeHtml(email)}" style="color: #11596A; font-size: 16px; text-decoration: none; font-weight: 500;">${escapeHtml(email)}</a>
              </div>

              ${
                subject
                  ? `<div style="margin-bottom: 16px;">
                      <strong style="color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 4px;">Sujet</strong>
                      <span style="color: #18181b; font-size: 16px;">${escapeHtml(subject)}</span>
                    </div>`
                  : ""
              }

              <div style="margin-top: 24px;">
                <strong style="color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 8px;">Message</strong>
                <div style="background-color: #fafafa; border: 1px solid #e4e4e7; border-left: 4px solid #11596A; border-radius: 8px; padding: 16px; color: #27272a; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</div>
              </div>

              <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #f4f4f5; text-align: center; font-size: 12px; color: #a1a1aa;">
                Vous pouvez répondre directement à cet email pour contacter ${escapeHtml(name)}.
              </div>
            </div>
          </body>
        </html>
      `,
    });
    if (error) {
      console.error("Erreur d'envoi Resend :", error);
      return failure;
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erreur de l'API contact :", err);
    return failure;
  }
}
