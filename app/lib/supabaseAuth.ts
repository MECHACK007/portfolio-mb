import "server-only";

/**
 * Appels à Supabase Auth, uniquement depuis le serveur : ni la clé ni les jetons n'atteignent le navigateur.
 * Supabase vérifie le mot de passe et le code ; la session de l'admin est gérée par app/lib/adminSession.ts.
 */

export class AuthUnavailable extends Error {}

type Factor = { id: string; status: "verified" | "unverified"; factor_type: string };
type User = { email?: string; email_confirmed_at?: string | null; factors?: Factor[] };

export const hasAuth = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY && process.env.ADMIN_EMAIL);

/** null = refusé par Supabase ; AuthUnavailable = service en panne, saturé ou mal configuré. */
async function call<T>(method: string, path: string, options: { token?: string; body?: object } = {}): Promise<T | null> {
  let res: Response;
  try {
    res = await fetch(`${process.env.SUPABASE_URL!.trim().replace(/\/$/, "")}/auth/v1${path}`, {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      headers: {
        apikey: process.env.SUPABASE_PUBLISHABLE_KEY!.trim(),
        "Content-Type": "application/json",
        "X-Supabase-Api-Version": "2024-01-01",
        ...(options.token && { Authorization: `Bearer ${options.token}` }),
      },
      body: options.body && JSON.stringify(options.body),
    });
  } catch (err) {
    throw new AuthUnavailable("Supabase injoignable", { cause: err });
  }
  if (res.status === 401 || res.status === 404 || res.status === 429 || res.status >= 500) {
    throw new AuthUnavailable(`Supabase a répondu ${res.status} sur ${path.split("?")[0]}`);
  }
  if (!res.ok) return null;
  return (res.status === 204 ? {} : await res.json()) as T;
}

/** Vérifie le mot de passe. Renvoie un jeton provisoire (sans double authentification), ou null. */
export async function checkPassword(email: string, password: string): Promise<string | null> {
  const session = await call<{ access_token: string; user: User }>("POST", "/token?grant_type=password", {
    body: { email, password },
  });
  if (!session) return null;
  const isAdmin = session.user.email?.toLowerCase() === process.env.ADMIN_EMAIL!.trim().toLowerCase();
  if (isAdmin && session.user.email_confirmed_at) return session.access_token;
  await signOut(session.access_token);
  return null;
}

/** Application d'authentification déjà reliée, ou une nouvelle à relier lors de la toute première connexion. */
export async function getFactor(token: string): Promise<{ id: string; enroll?: { qr: string; secret: string } }> {
  const user = await call<User>("GET", "/user", { token });
  if (!user) throw new AuthUnavailable("Utilisateur illisible");
  const factors = (user.factors ?? []).filter((factor) => factor.factor_type === "totp");
  const verified = factors.find((factor) => factor.status === "verified");
  if (verified) return { id: verified.id };

  // Restes d'une activation abandonnée : leur secret a pu être vu, on repart de zéro.
  for (const factor of factors) await call("DELETE", `/factors/${factor.id}`, { token });
  const created = await call<{ id: string; totp: { qr_code: string; secret: string } }>("POST", "/factors", {
    token,
    body: { factor_type: "totp", friendly_name: "Espace admin", issuer: "Rosca Portfolio" },
  });
  if (!created) throw new AuthUnavailable("Activation de la double authentification refusée");
  const qr = `data:image/svg+xml;base64,${Buffer.from(created.totp.qr_code).toString("base64")}`;
  return { id: created.id, enroll: { qr, secret: created.totp.secret } };
}

/** Vérifie le code à 6 chiffres, puis ferme la session Supabase, devenue inutile. */
export async function checkCode(token: string, factorId: string, code: string): Promise<boolean> {
  const challenge = await call<{ id: string }>("POST", `/factors/${factorId}/challenge`, { token, body: {} });
  if (!challenge) throw new AuthUnavailable("Vérification impossible");
  const session = await call<{ access_token: string }>("POST", `/factors/${factorId}/verify`, {
    token,
    body: { challenge_id: challenge.id, code },
  });
  if (!session) return false;
  await signOut(session.access_token);
  return true;
}

export async function signOut(token: string) {
  await call("POST", "/logout?scope=global", { token }).catch((err) =>
    console.error("Session Supabase non fermée :", err)
  );
}
