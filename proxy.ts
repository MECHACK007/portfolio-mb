import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE } from "@/app/lib/adminCookie";
import { ADMIN_PATH, hasAdminPath, LOGIN_PATH } from "@/app/lib/adminPath";
import { introScript } from "@/app/lib/introScript";

const introHash = createHash("sha256").update(introScript).digest("base64");

/** Durcit l'espace admin. Le vrai contrôle d'accès est requireAdmin(), dans chaque page et chaque action. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!hasAdminPath || (pathname !== ADMIN_PATH && !pathname.startsWith(`${ADMIN_PATH}/`))) {
    return NextResponse.rewrite(new URL("/introuvable", request.url)); // aucune page à ce nom : réponse 404
  }

  const isLogin = pathname === LOGIN_PATH;
  if (!isLogin && !request.cookies.has(ADMIN_COOKIE)) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url), 303);
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'sha256-${introHash}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy", csp); // Next.js y lit le nonce de ses scripts
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Referrer-Policy", "same-origin");
  return response;
}

// Écrit en dur, car Next.js le lit au build. Doit suivre le dossier app/e.
export const config = { matcher: ["/e", "/e/:path*"] };
