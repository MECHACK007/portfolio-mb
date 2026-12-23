"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, ChevronRight, Copy, Eye, EyeOff, History, LoaderCircle, Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import { EASE_EXPO } from "@/app/components/ui/Reveal";
import { cn } from "@/app/lib/cn";
import type { DocKey, SiteImage } from "@/app/lib/content/schema";
import { loadVersion, saveContent } from "../actions";
import { clean, configs, setIn, slugify, type Group, type Json, type ListConfig } from "./config";
import { FieldGrid, inputClass, quietButton, SortableList, UploadContext, type Issues } from "./fields";
import Preview, { hasPreview } from "./Preview";

type Item = Json & { id: string; visible: boolean };
type Props = {
  docKey: DocKey;
  label: string;
  description: string;
  seenAt: string;
  initial: Json;
  version: number;
  versions: { id: string; date: string }[];
  suggestions: string[];
  /** Élément ouvert dès l'arrivée (recherche, tableau de bord) ; « nouveau » en crée un. */
  open?: string;
  ready: boolean;
};

const noSubscribe = () => () => {};
const withNew = (doc: Json, item: Json): Json => ({ ...doc, items: [item, ...(doc.items as Item[])] });

export default function Editor({ docKey, label, description, seenAt, initial, version: firstVersion, versions, suggestions, open, ready }: Props) {
  const { groups, list } = configs[docKey];
  const [saved, setSaved] = useState(initial);
  const [version, setVersion] = useState(firstVersion);
  const [created] = useState(() => (list && open === "nouveau" ? (list.blank() as Item) : null));
  const [doc, setDoc] = useState(created ? withNew(initial, created) : initial);
  const [touched, setTouched] = useState(created !== null);
  const [selected, setSelected] = useState<string | null>(created?.id ?? open ?? null);
  const [issues, setIssues] = useState<Issues>({});
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [uploads, setUploads] = useState(0);
  const trackUpload = useCallback((delta: 1 | -1) => setUploads((count) => count + delta), []);

  const dirty = useMemo(() => touched && JSON.stringify(doc) !== JSON.stringify(saved), [doc, saved, touched]);

  // Brouillon gardé dans l'onglet : ni un retour en arrière ni une session expirée ne font perdre la saisie.
  const draftKey = `admin:${docKey}:${version}`;
  const draft = useSyncExternalStore(noSubscribe, () => sessionStorage.getItem(draftKey), () => null);
  useEffect(() => {
    if (!touched) return;
    if (dirty) sessionStorage.setItem(draftKey, JSON.stringify(doc));
    else sessionStorage.removeItem(draftKey);
  }, [dirty, doc, draftKey, touched]);

  /** `update` part toujours de l'état le plus récent : un envoi de fichier peut finir après d'autres saisies. */
  const change = (update: Json | ((latest: Json) => Json)) => {
    setDoc(update);
    setTouched(true);
    setNotice(null);
  };

  const clearIssues = (path: string) =>
    setIssues((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== path && !key.startsWith(`${path}.`))));

  const publish = () => {
    if (pending || !dirty || uploads > 0) return;
    startTransition(async () => {
      const value = clean(doc);
      const result = await saveContent(docKey, value, version).catch(() => ({
        ok: false as const,
        error: "Connexion impossible. Vos modifications sont gardées ici : réessayez.",
        issues: undefined,
      }));
      if (result.ok) {
        sessionStorage.removeItem(draftKey);
        setSaved(result.value as Json);
        setDoc(result.value as Json);
        setVersion(result.version);
        setTouched(false);
        setIssues({});
        setNotice({ tone: "ok", text: "Publié. Le site est à jour." });
        return;
      }
      setNotice({ tone: "error", text: result.error });
      const found = Object.fromEntries((result.issues ?? []).reverse().map(({ path, message }) => [path, message]));
      setIssues(found);
      const first = result.issues?.at(-1)?.path;
      if (!first) return;
      const itemIndex = list && first.match(/^items\.(\d+)/)?.[1];
      if (itemIndex) setSelected((doc.items as Item[])[Number(itemIndex)].id);
      // Une fois la fiche affichée, amène au premier champ en erreur.
      window.setTimeout(() => {
        const fields = [...document.querySelectorAll<HTMLElement>("[data-field]")];
        const target = fields.filter((el) => first === el.dataset.field || first.startsWith(`${el.dataset.field}.`)).at(-1);
        target?.scrollIntoView({ block: "center" });
        target?.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true });
      }, 80);
    });
  };

  const reset = () => {
    if (!window.confirm("Abandonner vos modifications non publiées ?")) return;
    sessionStorage.removeItem(draftKey);
    setDoc(saved);
    setTouched(false);
    setIssues({});
    setNotice(null);
    setSelected(null);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        publish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (!link || link.target === "_blank" || event.ctrlKey || event.metaKey) return;
      if (window.confirm("Vos modifications ne sont pas publiées. Quitter quand même ? Elles resteront en brouillon dans cet onglet.")) {
        window.removeEventListener("beforeunload", onUnload);
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  const items = list ? (doc.items as Item[]) : [];
  const index = items.findIndex((item) => item.id === selected);
  const item = index === -1 ? null : items[index];

  const add = (config: ListConfig) => {
    const blank = config.blank() as Item;
    change(withNew(doc, blank));
    setSelected(blank.id);
    // Les numéros des éléments ont bougé : les anciennes erreurs pointeraient au mauvais endroit.
    setIssues({});
    window.scrollTo({ top: 0 });
  };

  const changeItem = (name: string, value: unknown) => {
    // L'adresse d'un nouveau projet suit son nom tant qu'elle n'est ni publiée ni personnalisée.
    const isNew = !(saved.items as Item[]).some(({ id }) => id === selected);
    const followsTitle = docKey === "projects" && name === "title" && isNew && item?.slug === slugify(String(item?.title));
    if (followsTitle) clearIssues(`items.${index}.slug`);
    clearIssues(`items.${index}.${name}`);
    change((latest) => ({
      ...latest,
      items: (latest.items as Item[]).map((other) => {
        if (other.id !== selected) return other;
        const next = setIn(other, name, value);
        return followsTitle ? { ...next, slug: slugify(String(value)) } : next;
      }),
    }));
  };

  const previewValue = list ? item : doc;
  const showPreview = hasPreview(docKey) && previewValue;

  return (
    <div className="pb-32">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          {item && (
            <button type="button" onClick={() => setSelected(null)} className="group -ml-2 mb-4 flex items-center gap-2 rounded-full px-2 py-1 text-smoke transition-colors hover:text-bone">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> {label}
            </button>
          )}
          <h1 className="text-4xl font-bold tracking-[-0.045em] [overflow-wrap:anywhere] sm:text-5xl">
            {item && list ? list.title(item) || `Nouveau ${list.one}` : label}
          </h1>
          {!item && <p className="mt-3 max-w-[60ch] text-smoke">{description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {item && list ? (
            <>
              <button
                type="button"
                onClick={() => {
                  const copy = { ...item, id: crypto.randomUUID(), visible: false, [docKey === "technologies" ? "name" : docKey === "experiences" ? "role" : "title"]: `${list.title(item)} (copie)` } as Item;
                  if ("slug" in item) copy.slug = slugify(`${item.slug}-copie`);
                  change({ ...doc, items: items.toSpliced(index + 1, 0, copy) });
                  setIssues({});
                  setSelected(copy.id);
                }}
                className={quietButton}
              >
                <Copy className="h-4 w-4" /> Dupliquer
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!window.confirm(`Supprimer « ${list.title(item) || `ce ${list.one}`} » ? La suppression sera effective à la publication.`)) return;
                  change({ ...doc, items: items.filter(({ id }) => id !== item.id) });
                  setIssues({});
                  setSelected(null);
                }}
                className={quietButton}
              >
                <Trash2 className="h-4 w-4" /> Supprimer
              </button>
            </>
          ) : (
            <>
              <VersionMenu
                versions={versions}
                onPick={(id) =>
                  startTransition(async () => {
                    const old = await loadVersion(docKey, id).catch(() => null);
                    if (!old) return setNotice({ tone: "error", text: "Cette version n'a pas pu être chargée. Réessayez." });
                    change(old as Json);
                    setIssues({});
                    setNotice({ tone: "ok", text: "Ancienne version chargée. Vérifiez, puis publiez." });
                  })
                }
              />
              <a href={seenAt} target="_blank" rel="noopener" className={quietButton}>
                Voir sur le site <ArrowUpRight className="h-4 w-4" />
              </a>
            </>
          )}
        </div>
      </header>

      {draft && !touched && draft !== JSON.stringify(doc) && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-rust px-5 py-4">
          <p>Vous aviez commencé des modifications sans les publier.</p>
          <button type="button" onClick={() => change(JSON.parse(draft))} className="rounded-full bg-bone px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-ember">
            Reprendre mon brouillon
          </button>
        </div>
      )}

      <div className={cn("mt-10 grid items-start gap-8", showPreview && "xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]")}>
        {list && !item ? (
          <ItemList config={list} items={items} issues={issues} onAdd={() => add(list)} onOpen={(id) => { setSelected(id); window.scrollTo({ top: 0 }); }} onChange={(next) => { setIssues({}); change({ ...doc, items: next }); }} />
        ) : (
          <div className="min-w-0 space-y-5">
            <UploadContext value={trackUpload}>
              {groups.map((group) => (
                <GroupCard key={group.title} group={group}>
                  <FieldGrid
                    key={selected}
                    fields={group.fields}
                    value={item ?? doc}
                    path={item ? `items.${index}` : ""}
                    issues={issues}
                    suggestions={suggestions}
                    onChange={
                      item
                        ? changeItem
                        : (name, value) => {
                            clearIssues(name);
                            change((latest) => setIn(latest, name, value));
                          }
                    }
                  />
                </GroupCard>
              ))}
            </UploadContext>
          </div>
        )}
        {showPreview && (
          <aside aria-label="Aperçu" className="min-w-0 max-xl:max-w-md xl:sticky xl:top-8">
            <p className="mb-3 text-sm text-smoke">Aperçu en direct</p>
            <div data-lenis-prevent className="rounded-[1.75rem] border border-bone/10 xl:max-h-[calc(100svh-9rem)] xl:overflow-y-auto">
              <Preview docKey={docKey} value={previewValue} />
            </div>
          </aside>
        )}
      </div>

      <AnimatePresence>
        {(dirty || notice) && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_EXPO }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-40 p-3 sm:p-5 lg:left-[17rem]"
          >
            <div className="pointer-events-auto mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[1.75rem] bg-bone py-3 pl-6 pr-3 text-ink shadow-[0_24px_70px_-12px_rgb(0_0_0/0.7)]">
              <p role="status" className="text-sm font-medium">
                {notice?.text ?? "Modifications non publiées"}
                {!ready && dirty && <span className="block text-stone">La base n&apos;est pas prête : publication impossible.</span>}
              </p>
              {dirty ? (
                <div className="ml-auto flex items-center gap-1">
                  <button type="button" onClick={reset} disabled={pending} className="rounded-full px-4 py-2.5 text-sm font-semibold text-stone transition-colors hover:text-ink">
                    Annuler
                  </button>
                  <button type="button" onClick={publish} disabled={pending || !ready || uploads > 0} className="flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-bone transition-colors hover:bg-rust disabled:opacity-60">
                    {pending && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    {pending ? "Publication…" : uploads > 0 ? "Envoi du fichier…" : "Publier"}
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setNotice(null)} className="ml-auto rounded-full px-4 py-2.5 text-sm font-semibold text-stone transition-colors hover:text-ink">
                  Fermer
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GroupCard({ group, children }: { group: Group; children: ReactNode }) {
  return (
    <section className="rounded-[1.75rem] bg-ink-2 p-5 sm:p-8">
      <h2 className="text-xl font-semibold tracking-[-0.02em]">{group.title}</h2>
      {group.description && <p className="mt-2 text-sm text-smoke">{group.description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function VersionMenu({ versions, onPick }: { versions: Props["versions"]; onPick: (id: string) => void }) {
  if (!versions.length) return null;
  return (
    <details
      className="group relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
    >
      <summary className={cn(quietButton, "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>
        <History className="h-4 w-4" /> Historique
      </summary>
      <div data-lenis-prevent className="absolute right-0 z-30 mt-2 max-h-80 w-64 overflow-y-auto rounded-2xl border border-bone/15 bg-ink-3 p-2 shadow-2xl max-sm:left-0 max-sm:right-auto">
        {versions.map((version) => (
          <button
            key={version.id}
            type="button"
            onClick={(event) => {
              event.currentTarget.closest("details")!.open = false;
              onPick(version.id);
            }}
            className="block w-full rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-ember hover:text-ink"
          >
            Version du {version.date}
          </button>
        ))}
      </div>
    </details>
  );
}

type ItemListProps = { config: ListConfig; items: Item[]; issues: Issues; onAdd: () => void; onOpen: (id: string) => void; onChange: (items: Item[]) => void };

function ItemList({ config, items, issues, onAdd, onOpen, onChange }: ItemListProps) {
  const [query, setQuery] = useState("");
  const needle = slugify(query);
  const matches = needle ? items.filter((item) => slugify(`${config.title(item)} ${config.subtitle(item)}`).includes(needle)) : items;

  const row = (item: Item) => {
    const image = config.image ? (item[config.image] as SiteImage | null) : null;
    const mark = config.mark?.(item);
    const hasIssue = Object.keys(issues).some((key) => key.startsWith(`items.${items.indexOf(item)}.`));
    return (
      <div className="flex min-h-9 items-center gap-2">
        <button type="button" onClick={() => onOpen(item.id)} className={cn("group flex min-w-0 flex-1 items-center gap-4 rounded-xl text-left transition-opacity", !item.visible && "opacity-45")}>
          {config.image && (
            <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-ink-3 max-sm:hidden">
              {image && <Image src={image.src} fill alt="" sizes="80px" style={{ objectPosition: `${image.x}% ${image.y}%` }} className="object-cover" />}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold transition-colors group-hover:text-ember">{config.title(item) || "Sans titre"}</span>
            <span className="block truncate text-sm text-smoke">{hasIssue ? <span className="text-ember-soft">À corriger</span> : config.subtitle(item)}</span>
          </span>
          {mark && <span className="shrink-0 text-sm text-smoke max-md:hidden">{mark}</span>}
          <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-smoke transition-transform group-hover:translate-x-1 group-hover:text-ember" />
        </button>
        <button
          type="button"
          aria-pressed={item.visible}
          aria-label={`${item.visible ? "Masquer" : "Afficher"} ${config.title(item)}`}
          title={item.visible ? "Visible sur le site" : "Masqué"}
          onClick={() => onChange(items.map((other) => (other === item ? { ...item, visible: !item.visible } : other)))}
          className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-bone/10", item.visible ? "text-ember" : "text-smoke")}
        >
          {item.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>
      </div>
    );
  };

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-3">
        {items.length > 6 && (
          <label className="relative min-w-56 flex-1 sm:max-w-sm">
            <Search aria-hidden="true" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-smoke" />
            <input type="search" aria-label="Rechercher dans la liste" placeholder="Rechercher" value={query} onChange={(e) => setQuery(e.target.value)} className={cn(inputClass, "rounded-full py-2.5 pl-11")} />
          </label>
        )}
        <button type="button" onClick={onAdd} className="flex items-center gap-2 rounded-full bg-ember px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-bone">
          <Plus className="h-4 w-4" /> {config.add}
        </button>
      </div>

      {items.length === 0 ? (
        <p className="mt-8 max-w-[52ch] text-lg text-smoke">{config.empty}</p>
      ) : needle ? (
        <ul className="mt-6 space-y-2">
          {matches.map((item) => (
            <li key={item.id} className="rounded-2xl bg-ink-2 p-3">
              {row(item)}
            </li>
          ))}
          {!matches.length && <li className="py-6 text-smoke">Aucun résultat pour « {query} ».</li>}
        </ul>
      ) : (
        <SortableList items={items} onChange={onChange} name={(item) => config.title(item)} className="mt-6 space-y-2" rowClass="items-center rounded-2xl p-3 pl-1.5" render={row} />
      )}
    </div>
  );
}
