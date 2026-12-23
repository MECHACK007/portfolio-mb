import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ADMIN_PATH } from "@/app/lib/adminPath";
import { requireAdmin } from "@/app/lib/adminSession";
import { getContent } from "@/app/lib/content";
import { countPendingReviews } from "@/app/lib/reviews";
import { rubriques } from "../_ui/rubriques";
import Sidebar, { type SearchItem } from "../_ui/Sidebar";

export const metadata: Metadata = { title: "Espace admin — Rosca", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const [{ docs, ready }, pending] = await Promise.all([getContent(), countPendingReviews()]);

  const searchItems: SearchItem[] = [
    ...rubriques.map(({ slug, label }) => ({ label, detail: "Rubrique", href: `${ADMIN_PATH}/${slug}` })),
    { label: "Avis clients", detail: "Rubrique", href: `${ADMIN_PATH}/avis` },
    { label: "Sécurité", detail: "Rubrique", href: `${ADMIN_PATH}/securite` },
    ...rubriques.flatMap(({ slug, key, label }) => {
      const doc = docs[key];
      if (!("items" in doc)) return [];
      return doc.items.map((item) => ({
        label: "title" in item ? item.title : "name" in item ? item.name : `${item.role}, ${item.company}`,
        detail: label,
        href: `${ADMIN_PATH}/${slug}?ouvrir=${item.id}`,
      }));
    }),
  ];

  return (
    <div className="min-h-[100svh] lg:pl-[17rem]">
      <Sidebar pending={pending} searchItems={searchItems} />
      <div className="mx-auto max-w-[84rem] px-4 pb-20 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        {!ready && (
          <div role="alert" className="mb-10 rounded-[1.75rem] bg-ember p-6 text-ink sm:p-8">
            <p className="font-display text-2xl font-bold tracking-[-0.03em]">Une dernière étape avant de pouvoir publier</p>
            <p className="mt-2 max-w-[65ch]">
              Dans Supabase, ouvrez « SQL Editor », collez le contenu du fichier{" "}
              <strong className="break-all">supabase/migrations/20261223120000_contenu_du_site.sql</strong> et cliquez sur « Run ». Rechargez ensuite cette page.
            </p>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
