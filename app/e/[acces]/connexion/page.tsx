import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ADMIN_PATH } from "@/app/lib/adminPath";
import { getAdmin } from "@/app/lib/adminSession";
import logo from "@/public/images/logo-mb-clair.webp";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Connexion — Rosca", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getAdmin()) redirect(ADMIN_PATH);

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col justify-center px-6 py-16">
      <Image src={logo} alt="Rosca MB" sizes="112px" className="h-auto w-28" />
      <LoginForm />
      {/* Chargement complet : on quitte la politique de sécurité stricte de l'espace admin. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="link-underline mt-12 w-fit text-sm text-smoke transition-colors hover:text-bone">
        Retour au site
      </a>
    </div>
  );
}
