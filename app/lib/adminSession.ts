import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ADMIN_COOKIE } from "@/app/lib/adminCookie";
import { LOGIN_PATH } from "@/app/lib/adminPath";
import { db, hasDatabase } from "@/app/lib/db";

/** Déconnexion après 30 min sans activité, et au bout de 8 h dans tous les cas. */
const MAX_AGE_HOURS = 8;
/** 5 codes faux : il faut ressaisir le mot de passe. */
export const MAX_CODE_ATTEMPTS = 5;

export type EventKind =
  | "password_failed"
  | "password_ok"
  | "code_failed"
  | "code_locked"
  | "login"
  | "mfa_enrolled"
  | "logout"
  | "session_revoked"
  | "review_published"
  | "review_rejected"
  | "review_deleted"
  | "content_saved";

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

export async function clientInfo() {
  const h = await headers();
  // Sur Vercel, ces en-têtes sont écrits par la plateforme : le visiteur ne peut pas les falsifier.
  const ip = h.get("x-vercel-forwarded-for") || h.get("x-real-ip") || h.get("x-forwarded-for") || "inconnue";
  return {
    ip: ip.split(",")[0].trim().slice(0, 64),
    userAgent: (h.get("user-agent") || "inconnu").slice(0, 300),
  };
}

export async function logEvent(kind: EventKind) {
  const { ip, userAgent } = await clientInfo();
  await db()`insert into admin_events (kind, ip, user_agent) values (${kind}, ${ip}, ${userAgent})`;
}

/**
 * Compte la tentative AVANT de la vérifier, comme un échec : des requêtes simultanées ne contournent pas la limite.
 * Renvoie son identifiant, à passer à attemptSucceeded(), ou null si la limite est atteinte.
 */
export async function startAttempt(kind: "password_failed" | "code_failed"): Promise<string | null> {
  const sql = db();
  const { ip, userAgent } = await clientInfo();
  const [{ id }] = await sql<{ id: string }[]>`
    insert into admin_events (kind, ip, user_agent) values (${kind}, ${ip}, ${userAgent}) returning id`;
  // Mot de passe : par adresse IP, sinon n'importe qui pourrait bloquer l'accès de l'admin.
  // Code : toutes adresses confondues, car il faut déjà connaître le mot de passe pour arriver là.
  const [{ count }] =
    kind === "password_failed"
      ? await sql<{ count: number }[]>`
          select count(*)::int as count from admin_events
          where kind = ${kind} and ip = ${ip} and created_at > now() - interval '15 minutes'`
      : await sql<{ count: number }[]>`
          select count(*)::int as count from admin_events
          where kind = ${kind} and created_at > now() - interval '1 hour'`;
  if (count <= (kind === "password_failed" ? 5 : 10)) return id;
  await sql`delete from admin_events where id = ${id}`;
  return null;
}

export async function attemptSucceeded(id: string, kind: EventKind) {
  await db()`update admin_events set kind = ${kind} where id = ${id}`;
}

/** La tentative n'a pas pu être vérifiée (panne) : elle ne compte pas. */
export async function cancelAttempt(id: string) {
  await db()`delete from admin_events where id = ${id}`;
}

async function writeCookie(token: string, maxAge: number) {
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge,
  });
}

async function readTokenHash() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return token ? hash(token) : null;
}

/** Mot de passe accepté : 5 minutes pour saisir le code. */
export async function openCodeStage(authToken: string, factorId: string) {
  const sql = db();
  const { ip, userAgent } = await clientInfo();
  const token = randomBytes(32).toString("base64url");
  await sql`delete from admin_sessions where expires_at < now() or last_seen_at < now() - interval '30 minutes'`;
  await sql`delete from admin_events where created_at < now() - interval '90 days'`;
  await sql`
    insert into admin_sessions (token_hash, stage, auth_token, factor_id, ip, user_agent, expires_at)
    values (${hash(token)}, 'code', ${authToken}, ${factorId}, ${ip}, ${userAgent}, now() + interval '5 minutes')`;
  await writeCookie(token, 5 * 60);
}

/** Consomme un essai de code. Renvoie null si l'étape a expiré ou si tous les essais sont épuisés. */
export async function consumeCodeAttempt() {
  const tokenHash = await readTokenHash();
  if (!tokenHash) return null;
  const { userAgent } = await clientInfo();
  const rows = await db()<{ id: string; auth_token: string; factor_id: string; attempts: number }[]>`
    update admin_sessions set attempts = attempts + 1
    where token_hash = ${tokenHash} and stage = 'code' and expires_at > now()
      and user_agent = ${userAgent} and attempts < ${MAX_CODE_ATTEMPTS}
    returning id, auth_token, factor_id, attempts`;
  return rows[0] ?? null;
}

/** Code accepté : le jeton provisoire est remplacé par un jeton neuf. */
export async function openSession(codeStageId: string) {
  const token = randomBytes(32).toString("base64url");
  const rows = await db()`
    update admin_sessions
    set token_hash = ${hash(token)}, stage = 'full', auth_token = null, factor_id = null,
        created_at = now(), last_seen_at = now(), expires_at = now() + make_interval(hours => ${MAX_AGE_HOURS}::int)
    where id = ${codeStageId} and stage = 'code'
    returning id`;
  if (!rows.length) return false;
  await writeCookie(token, MAX_AGE_HOURS * 3600);
  return true;
}

/** Session valide de l'admin, sinon null. Vérifiée en base à chaque requête : une révocation est immédiate. */
export const getAdmin = cache(async (): Promise<{ sessionId: string } | null> => {
  if (!hasDatabase()) return null;
  const tokenHash = await readTokenHash();
  if (!tokenHash) return null;
  const { userAgent } = await clientInfo();
  const rows = await db()<{ id: string }[]>`
    update admin_sessions set last_seen_at = now()
    where token_hash = ${tokenHash} and stage = 'full' and user_agent = ${userAgent}
      and expires_at > now() and last_seen_at > now() - interval '30 minutes'
    returning id`;
  return rows[0] ? { sessionId: rows[0].id } : null;
});

/** À appeler dans CHAQUE page et CHAQUE action de l'espace admin. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect(LOGIN_PATH);
  return admin;
}

export async function closeSession(id: string) {
  await db()`delete from admin_sessions where id = ${id}`;
}

export async function closeOtherSessions(currentId: string) {
  await db()`delete from admin_sessions where id <> ${currentId}`;
}

export async function clearCookie() {
  await writeCookie("", 0);
}

export async function listSessions() {
  return db()<{ id: string; ip: string; user_agent: string; created_at: Date; last_seen_at: Date }[]>`
    select id, ip, user_agent, created_at, last_seen_at from admin_sessions
    where stage = 'full' and expires_at > now() and last_seen_at > now() - interval '30 minutes'
    order by last_seen_at desc`;
}

export async function listEvents() {
  return db()<{ id: string; kind: EventKind; ip: string; user_agent: string; created_at: Date }[]>`
    select id, kind, ip, user_agent, created_at from admin_events order by created_at desc, id desc limit 50`;
}
