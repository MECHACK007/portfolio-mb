"use client";

import { motion } from "framer-motion";
import {
  AppWindow,
  Award,
  BriefcaseBusiness,
  ChevronRight,
  Contact,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  House,
  Layers,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Menu,
  MessageSquareQuote,
  Search,
  ShieldCheck,
  UserRound,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import { EASE_EXPO } from "@/app/components/ui/Reveal";
import { ADMIN_PATH } from "@/app/lib/adminPath";
import { cn } from "@/app/lib/cn";
import logo from "@/public/images/logo-mb-clair.webp";
import { logout } from "../actions";
import { slugify } from "./config";
import { rubriques } from "./rubriques";

const icons: Record<string, LucideIcon> = {
  accueil: House,
  "a-propos": UserRound,
  parcours: BriefcaseBusiness,
  diplomes: GraduationCap,
  certificats: Award,
  projets: FolderKanban,
  technologies: Wrench,
  domaines: Layers,
  sections: LayoutList,
  pages: AppWindow,
  reglages: Contact,
};

type Entry = { href: string; label: string; Icon: LucideIcon };
const toEntry = ({ slug, label }: (typeof rubriques)[number]): Entry => ({ href: `${ADMIN_PATH}/${slug}`, label, Icon: icons[slug] });

const groups: { title?: string; entries: Entry[] }[] = [
  {
    entries: [
      { href: ADMIN_PATH, label: "Vue d'ensemble", Icon: LayoutDashboard },
      { href: `${ADMIN_PATH}/avis`, label: "Avis clients", Icon: MessageSquareQuote },
    ],
  },
  { title: "Contenu", entries: rubriques.filter(({ group }) => group === "Contenu").map(toEntry) },
  {
    title: "Site",
    entries: [...rubriques.filter(({ group }) => group === "Site").map(toEntry), { href: `${ADMIN_PATH}/securite`, label: "Sécurité", Icon: ShieldCheck }],
  },
];

export type SearchItem = { label: string; detail: string; href: string };

export default function Sidebar({ pending, searchItems }: { pending: number; searchItems: SearchItem[] }) {
  const drawerRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLDialogElement>(null);
  const openSearch = () => {
    drawerRef.current?.close();
    if (!searchRef.current?.open) searchRef.current?.showModal();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div className="fixed inset-y-0 left-0 z-50 hidden w-[17rem] bg-ink-2 lg:block">
        <SidebarMenu scope="bureau" pending={pending} onSearch={openSearch} />
      </div>

      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-bone/10 bg-ink px-4 py-2.5 lg:hidden">
        <Link href={ADMIN_PATH} prefetch={false} aria-label="Vue d'ensemble">
          <Image src={logo} alt="Rosca MB" sizes="48px" className="h-10 w-auto" />
        </Link>
        <div className="flex gap-1">
          <button type="button" aria-label="Rechercher" onClick={openSearch} className="flex h-11 w-11 items-center justify-center rounded-full">
            <Search className="h-5 w-5" />
          </button>
          <button type="button" aria-label="Ouvrir le menu" onClick={() => drawerRef.current?.showModal()} className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/15">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      <dialog
        ref={drawerRef}
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget || (event.target as Element).closest("a")) event.currentTarget.close();
        }}
        className="m-0 h-dvh max-h-none w-[min(19rem,88vw)] max-w-none bg-ink-2 text-bone transition-[translate] duration-300 ease-expo backdrop:bg-ink/70 open:translate-x-0 starting:open:-translate-x-full"
      >
        <SidebarMenu scope="mobile" pending={pending} onSearch={openSearch} onClose={() => drawerRef.current?.close()} />
      </dialog>

      <SearchDialog dialogRef={searchRef} items={searchItems} />
    </>
  );
}

function SidebarMenu({ scope, pending, onSearch, onClose }: { scope: string; pending: number; onSearch: () => void; onClose?: () => void }) {
  const pathname = usePathname();
  return (
    <div data-lenis-prevent className="flex h-full flex-col overflow-y-auto overscroll-contain px-3 pb-4 [scrollbar-color:rgb(255_255_255_/_0.15)_transparent] [scrollbar-width:thin]">
      <div className="sticky top-0 z-10 bg-ink-2 px-2 pb-4 pt-5">
        <div className="flex items-center justify-between">
          <Link href={ADMIN_PATH} prefetch={false} className="flex items-center gap-3">
            <Image src={logo} alt="" sizes="52px" className="h-11 w-auto" />
            <span className="font-display text-2xl font-bold tracking-[-0.05em]">Rosca</span>
          </Link>
          {onClose && (
            <button type="button" aria-label="Fermer le menu" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-bone/10">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <button type="button" onClick={onSearch} className="mt-5 flex w-full items-center gap-3 rounded-xl border border-bone/10 bg-ink px-3 py-2.5 text-sm text-smoke transition-colors hover:border-bone/30 hover:text-bone">
          <Search className="h-4 w-4" /> Rechercher
          <kbd className="ml-auto font-sans text-xs max-lg:hidden">Ctrl K</kbd>
        </button>
      </div>

      <nav aria-label="Espace admin" className="flex-1 space-y-6">
        {groups.map((group, i) => (
          <div key={i}>
            {group.title && <h2 className="mb-1.5 px-3 font-sans text-xs font-medium tracking-normal text-smoke">{group.title}</h2>}
            <ul className="space-y-0.5">
              {group.entries.map(({ href, label, Icon }) => {
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link href={href} prefetch={false} aria-current={active ? "page" : undefined} className={cn("relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.93rem] font-medium transition-colors", active ? "text-ink" : "text-bone/80 hover:bg-bone/5 hover:text-bone")}>
                      {active && <motion.span layoutId={`actif-${scope}`} transition={{ duration: 0.45, ease: EASE_EXPO }} className="absolute inset-0 rounded-xl bg-ember" />}
                      <Icon aria-hidden="true" className="relative h-[1.1rem] w-[1.1rem]" strokeWidth={1.9} />
                      <span className="relative flex-1">{label}</span>
                      {href.endsWith("/avis") && pending > 0 && (
                        <span className={cn("relative min-w-6 rounded-full px-1.5 py-0.5 text-center text-xs font-semibold", active ? "bg-ink text-bone" : "bg-ember text-ink")}>
                          {pending}
                          <span className="sr-only"> à valider</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-6 space-y-0.5 border-t border-bone/10 pt-3 text-[0.93rem] font-medium">
        {/* Chargement complet : on quitte la politique de sécurité stricte de l'espace admin. */}
        <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-bone/80 transition-colors hover:bg-bone/5 hover:text-bone">
          <ExternalLink aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" /> Voir le site
        </a>
        <form action={logout}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-bone/80 transition-colors hover:bg-bone/5 hover:text-ember">
            <LogOut aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" /> Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}

function SearchDialog({ dialogRef, items }: { dialogRef: RefObject<HTMLDialogElement | null>; items: SearchItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const words = slugify(query).split("-").filter(Boolean);
  const results = items.filter((item) => words.every((word) => slugify(`${item.label} ${item.detail}`).includes(word))).slice(0, 8);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Rechercher dans l'espace admin"
      onClose={() => {
        setQuery("");
        setActive(0);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget || (event.target as Element).closest("a")) event.currentTarget.close();
      }}
      className="mx-auto mt-[12vh] w-[min(36rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-[1.5rem] border border-bone/15 bg-ink-2 p-0 text-bone backdrop:bg-ink/75"
    >
      <label className="flex items-center gap-3 border-b border-bone/10 px-5">
        <Search aria-hidden="true" className="h-5 w-5 text-smoke" />
        <input
          autoFocus
          aria-label="Rechercher"
          placeholder="Un projet, un diplôme, une rubrique…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setActive((i) => (i + (e.key === "ArrowDown" ? 1 : results.length - 1)) % Math.max(1, results.length));
            } else if (e.key === "Enter" && results[active]) {
              // Un vrai clic, pour que l'éditeur puisse prévenir des modifications non publiées.
              dialogRef.current?.querySelectorAll("a")[active]?.click();
            }
          }}
          className="w-full bg-transparent py-5 text-lg placeholder:text-smoke/70 focus:outline-none"
        />
      </label>
      <ul data-lenis-prevent className="max-h-[50vh] overflow-y-auto p-2">
        {results.map((item, index) => (
          <li key={item.href}>
            <Link
              href={item.href}
              prefetch={false}
              onPointerMove={() => setActive(index)}
              onClick={(e) => {
                if (e.defaultPrevented) return;
                e.preventDefault();
                router.push(item.href);
              }}
              className={cn("flex items-center justify-between gap-4 rounded-xl px-4 py-3", index === active && "bg-ember text-ink")}
            >
              <span className="min-w-0 truncate font-medium">{item.label}</span>
              <span className={cn("flex shrink-0 items-center gap-2 text-sm", index === active ? "text-ink/75" : "text-smoke")}>
                {item.detail} <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          </li>
        ))}
        {!results.length && <li className="px-4 py-6 text-smoke">Aucun résultat pour « {query} ».</li>}
      </ul>
    </dialog>
  );
}
