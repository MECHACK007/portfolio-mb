"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ADMIN_PATH, LOGIN_PATH } from "@/app/lib/adminPath";
import * as session from "@/app/lib/adminSession";
import { getVersion, saveDoc } from "@/app/lib/content";
import { DOC_KEYS, schemas, type DocKey } from "@/app/lib/content/schema";
import { hasDatabase } from "@/app/lib/db";
import { sendAdminAlert } from "@/app/lib/mail";
import { deleteReview, setReviewStatus } from "@/app/lib/reviews";
import { AuthUnavailable, checkCode, checkPassword, getFactor, hasAuth, signOut } from "@/app/lib/supabaseAuth";

export type LoginState = {
  step: "password" | "code";
  error?: string;
  /** Présent à la toute première connexion : application d'authentification à relier. */
  enroll?: { qr: string; secret: string };
};

const UNAVAILABLE = "Connexion indisponible pour le moment. Réessayez plus tard.";
const BLOCKED = "Trop de tentatives. Réessayez plus tard.";

const passwordSchema = z.object({ email: z.string().trim().min(1).max(200), password: z.string().min(1).max(200) });

export async function login(prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!hasDatabase() || !hasAuth()) {
    console.error("Espace admin non configuré : voir DOCUMENTATION.md");
    return { step: "password", error: UNAVAILABLE };
  }
  try {
    const next = formData.has("code") ? await codeStep(prev, formData) : await passwordStep(formData);
    if (next) return next;
  } catch (err) {
    console.error("Connexion admin :", err);
    return { step: "password", error: UNAVAILABLE };
  }
  redirect(ADMIN_PATH);
}

async function passwordStep(formData: FormData): Promise<LoginState> {
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { step: "password", error: "Saisissez votre email et votre mot de passe." };

  const attempt = await session.startAttempt("password_failed");
  if (!attempt) return { step: "password", error: BLOCKED };

  let token: string | null = null;
  try {
    token = await checkPassword(parsed.data.email, parsed.data.password);
    if (!token) return { step: "password", error: "Email ou mot de passe incorrect." };
    const factor = await getFactor(token);
    await session.openCodeStage(token, factor.id);
    await session.attemptSucceeded(attempt, "password_ok");
    return { step: "code", enroll: factor.enroll };
  } catch (err) {
    if (err instanceof AuthUnavailable) await session.cancelAttempt(attempt);
    if (token) await signOut(token);
    throw err;
  }
}

/** Renvoie null quand la session est ouverte. */
async function codeStep(prev: LoginState, formData: FormData): Promise<LoginState | null> {
  const code = z
    .string()
    .transform((value) => value.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{6}$/))
    .safeParse(formData.get("code"));
  if (!code.success) return { ...prev, step: "code", error: "Le code contient 6 chiffres." };

  const stage = await session.consumeCodeAttempt();
  if (!stage) return { step: "password", error: "Cette étape a expiré. Recommencez." };
  const attempt = await session.startAttempt("code_failed");
  if (!attempt) return { step: "password", error: BLOCKED };

  let accepted: boolean;
  try {
    accepted = await checkCode(stage.auth_token, stage.factor_id, code.data);
  } catch (err) {
    if (err instanceof AuthUnavailable) await session.cancelAttempt(attempt);
    throw err;
  }

  if (!accepted) {
    if (stage.attempts < session.MAX_CODE_ATTEMPTS) return { ...prev, step: "code", error: "Code incorrect." };
    await session.closeSession(stage.id);
    await session.clearCookie();
    await session.logEvent("code_locked");
    await signOut(stage.auth_token);
    await sendAdminAlert(
      "Connexion bloquée",
      "Quelqu'un a saisi votre bon mot de passe, puis 5 codes faux. Si ce n'était pas vous, changez votre mot de passe dans Supabase.",
      await session.clientInfo()
    );
    return { step: "password", error: "Trop de codes incorrects. Recommencez." };
  }

  if (!(await session.openSession(stage.id))) return { step: "password", error: "Cette étape a expiré. Recommencez." };
  await session.attemptSucceeded(attempt, "login");
  if (prev?.enroll) await session.logEvent("mfa_enrolled");
  await sendAdminAlert(
    "Nouvelle connexion",
    "Une connexion à votre espace admin vient de réussir. Si ce n'était pas vous, fermez les sessions dans Sécurité et changez votre mot de passe dans Supabase.",
    await session.clientInfo()
  );
  return null;
}

export async function logout() {
  const { sessionId } = await session.requireAdmin();
  await session.closeSession(sessionId);
  await session.clearCookie();
  await session.logEvent("logout");
  redirect(LOGIN_PATH);
}

export async function moderateReview(formData: FormData) {
  await session.requireAdmin();
  const [decision, id] = z
    .tuple([z.enum(["published", "rejected", "deleted"]), z.uuid()])
    .parse(String(formData.get("decision")).split(":"));
  if (decision === "deleted") await deleteReview(id);
  else await setReviewStatus(id, decision);
  await session.logEvent(`review_${decision}`);
  revalidatePath("/");
  revalidatePath("/temoignage");
}

export async function revokeSessions(formData: FormData) {
  const { sessionId } = await session.requireAdmin();
  const target = z.union([z.uuid(), z.literal("others")]).parse(formData.get("session"));
  if (target === "others") await session.closeOtherSessions(sessionId);
  else await session.closeSession(target);
  await session.logEvent("session_revoked");
}

export type SaveResult =
  | { ok: true; version: number; value: unknown }
  | { ok: false; error: string; issues?: { path: string; message: string }[] };

const keySchema = z.enum(DOC_KEYS as [DocKey, ...DocKey[]]);

/** Vérifie puis publie une rubrique. Le site est mis à jour aussitôt. */
export async function saveContent(rawKey: string, value: unknown, version: number): Promise<SaveResult> {
  await session.requireAdmin();
  const key = keySchema.parse(rawKey);
  const parsed = schemas[key].safeParse(value);
  if (!parsed.success) {
    const issues = parsed.error.issues.map(({ path, message }) => ({ path: path.join("."), message }));
    return { ok: false, error: "Certains champs sont à corriger.", issues };
  }
  let saved: number | null;
  try {
    saved = await saveDoc(key, parsed.data, z.number().int().min(0).parse(version));
  } catch (err) {
    console.error("Publication impossible :", err);
    return { ok: false, error: "La publication a échoué. Vos modifications sont gardées ici : réessayez dans un instant." };
  }
  if (saved === null) {
    return { ok: false, error: "Cette rubrique a été modifiée dans un autre onglet. Rechargez la page avant de publier." };
  }
  await session.logEvent("content_saved");
  revalidatePath("/", "layout");
  return { ok: true, version: saved, value: parsed.data };
}

/** Renvoie une ancienne version à l'éditeur ; rien n'est publié tant que l'admin ne le demande pas. */
export async function loadVersion(rawKey: string, id: string): Promise<unknown> {
  await session.requireAdmin();
  return getVersion(keySchema.parse(rawKey), z.string().regex(/^\d{1,18}$/).parse(id));
}
