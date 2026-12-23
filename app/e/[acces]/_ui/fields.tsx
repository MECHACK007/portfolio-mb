"use client";

import { Reorder, useDragControls } from "framer-motion";
import { ArrowDown, ArrowUp, FileText, GripVertical, ImagePlus, LoaderCircle, Plus, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import { createContext, useContext, useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { domainIcons } from "@/app/components/ui/domainIcons";
import { cn } from "@/app/lib/cn";
import type { HomeSection, SiteFile, SiteImage } from "@/app/lib/content/schema";
import { getIn, setIn, type Field, type Json } from "./config";
import { upload } from "./upload";

export const inputClass =
  "block w-full rounded-xl border border-bone/15 bg-ink px-4 py-3 text-[0.95rem] text-bone placeholder:text-smoke/60 transition-colors hover:border-bone/30 focus:border-ember focus:outline-none";
export const quietButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-bone/20 px-4 py-2 text-sm font-semibold transition-colors hover:border-ember hover:text-ember";
const iconButton =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-smoke transition-colors hover:bg-bone/10 hover:text-bone disabled:pointer-events-none disabled:opacity-25";

export type Issues = Record<string, string>;

type FormProps = {
  fields: Field[];
  value: Json;
  /** Chemin de `value` dans la rubrique, pour retrouver les erreurs. */
  path: string;
  issues: Issues;
  suggestions: string[];
  onChange: (name: string, value: unknown) => void;
};

/** Erreur du champ, ou de l'un de ses éléments. */
const issueOf = (issues: Issues, path: string) =>
  issues[path] ?? Object.entries(issues).find(([key]) => key.startsWith(`${path}.`))?.[1];

export function FieldGrid({ fields, value, path, issues, suggestions, onChange }: FormProps) {
  return (
    <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
      {fields.map((field) => {
        const fullPath = path ? `${path}.${field.name}` : field.name;
        const nested = field.type === "rows" || field.type === "sections";
        const error = nested ? issues[fullPath] : issueOf(issues, fullPath);
        return (
          <div key={field.name} data-field={fullPath} className={cn("min-w-0", !field.half && "sm:col-span-2")}>
            <Control
              field={field}
              value={getIn(value, field.name)}
              path={fullPath}
              issues={issues}
              suggestions={suggestions}
              invalid={Boolean(error)}
              onChange={(next) => onChange(field.name, next)}
            />
            {error && (
              <p role="alert" className="mt-2 text-sm font-medium text-ember-soft">
                {error}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

type ControlProps = {
  field: Field;
  value: unknown;
  path: string;
  issues: Issues;
  suggestions: string[];
  invalid: boolean;
  onChange: (value: unknown) => void;
};

function Control({ field, value, path, issues, suggestions, invalid, onChange }: ControlProps) {
  const id = useId();
  const invalidClass = invalid && "border-ember-soft";
  const wrap = (children: ReactNode, extra?: ReactNode) => (
    <>
      <div className="mb-2 flex min-h-6 items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {field.label}
        </label>
        {extra}
      </div>
      {children}
      {field.hint && <p className="mt-2 text-sm leading-snug text-smoke">{field.hint}</p>}
    </>
  );

  switch (field.type) {
    case "text":
      return wrap(
        <input id={id} value={String(value ?? "")} placeholder={field.placeholder} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, invalidClass)} />
      );
    case "number":
      return wrap(
        <input id={id} type="number" min={0} value={value === null ? "" : String(value)} aria-invalid={invalid} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} className={cn(inputClass, invalidClass)} />
      );
    case "textarea":
      return wrap(
        <textarea id={id} rows={field.rows} value={String(value ?? "")} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, "resize-y leading-relaxed", invalidClass)} />
      );
    case "lines":
      return wrap(
        <textarea id={id} rows={field.rows} value={(value as string[]).join("\n")} aria-invalid={invalid} onChange={(e) => onChange(e.target.value === "" ? [] : e.target.value.split("\n"))} className={cn(inputClass, "resize-y leading-relaxed", invalidClass)} />
      );
    case "title":
    case "accent":
      return <AccentText id={id} field={field} value={String(value ?? "")} invalid={invalid} onChange={onChange} />;
    case "toggle":
      return (
        <label className="flex cursor-pointer items-center justify-between gap-5 rounded-xl border border-bone/10 px-4 py-3 transition-colors hover:border-bone/25">
          <span className="text-sm">
            <span className="font-medium">{field.label}</span>
            {field.hint && <span className="mt-0.5 block text-smoke">{field.hint}</span>}
          </span>
          <Switch checked={Boolean(value)} onChange={onChange} />
        </label>
      );
    case "select":
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-medium leading-6">{field.label}</legend>
          <div className="flex flex-wrap gap-2">
            {field.options?.map(([option, label]) => (
              <label key={option} className={cn("cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ember", value === option ? "border-bone bg-bone text-ink" : "border-bone/20 hover:border-bone")}>
                <input type="radio" name={id} checked={value === option} onChange={() => onChange(option)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      );
    case "icon":
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-medium leading-6">{field.label}</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(domainIcons).map(([name, Icon]) => (
              <label key={name} className={cn("flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ember", value === name ? "border-ember bg-ember text-ink" : "border-bone/15 text-smoke hover:border-bone hover:text-bone")}>
                <input type="radio" name={id} aria-label={name} checked={value === name} onChange={() => onChange(name)} className="sr-only" />
                <Icon aria-hidden="true" className="h-5 w-5" />
              </label>
            ))}
          </div>
        </fieldset>
      );
    case "color":
      return wrap(
        <span className={cn(inputClass, "flex items-center gap-3 py-2")}>
          <input id={id} type="color" value={String(value)} onChange={(e) => onChange(e.target.value)} className="h-8 w-12 cursor-pointer rounded border-0 bg-transparent p-0" />
          <span className="font-mono text-sm text-smoke">{String(value)}</span>
        </span>
      );
    case "tags":
      return wrap(<Tags id={id} value={value as string[]} invalid={invalid} suggestions={field.suggest ? suggestions : []} onChange={onChange} />);
    case "image":
      return <ImageField field={field} value={value as SiteImage | null} onChange={onChange} />;
    case "file":
      return <FileField field={field} value={value as SiteFile | null} onChange={onChange} />;
    case "rows":
      return <Rows field={field} value={value as Json[]} path={path} issues={issues} suggestions={suggestions} onChange={onChange} />;
    case "sections":
      return <Sections value={value as HomeSection[]} path={path} issues={issues} onChange={onChange} />;
  }
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label?: string }) {
  return (
    <span className="relative inline-flex h-7 w-12 shrink-0">
      <input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer absolute inset-0 z-10 cursor-pointer opacity-0" />
      <span aria-hidden="true" className="absolute inset-0 rounded-full bg-bone/20 transition-colors duration-300 peer-checked:bg-ember peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember" />
      <span aria-hidden="true" className="absolute left-1 top-1 h-5 w-5 rounded-full bg-bone transition-transform duration-300 ease-expo peer-checked:translate-x-5 peer-checked:bg-ink" />
    </span>
  );
}

function AccentText({ id, field, value, invalid, onChange }: { id: string; field: Field; value: string; invalid: boolean; onChange: (value: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  /** Entoure la sélection d'astérisques, ou les retire. Une accentuation ne franchit pas une ligne. */
  const toggleAccent = () => {
    const area = ref.current;
    if (!area) return;
    let { selectionStart: start, selectionEnd: end } = area;
    if (start === end) {
      while (start > 0 && /\S/.test(value[start - 1])) start--;
      while (end < value.length && /\S/.test(value[end])) end++;
    }
    const lineEnd = value.indexOf("\n", start);
    if (lineEnd !== -1) end = Math.min(end, lineEnd);
    if (start === end) return area.focus();
    const wrapped = value[start - 1] === "*" && value[end] === "*";
    const selected = value.slice(start, end);
    if (wrapped) onChange(value.slice(0, start - 1) + selected + value.slice(end + 1));
    else if (selected.includes("*")) onChange(value.slice(0, start) + selected.replaceAll("*", "") + value.slice(end));
    else onChange(`${value.slice(0, start)}*${selected}*${value.slice(end)}`);
    area.focus();
  };

  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {field.label}
        </label>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={toggleAccent} className="rounded-full px-3 py-0.5 font-serif text-lg italic leading-6 text-ember transition-colors hover:bg-ember hover:text-ink">
          Accent
        </button>
      </div>
      <textarea
        ref={ref}
        id={id}
        rows={field.rows}
        value={value}
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputClass, "resize-y", field.type === "title" ? "font-display text-xl font-semibold leading-snug tracking-[-0.02em]" : "leading-relaxed", invalid && "border-ember-soft")}
      />
      {field.hint && <p className="mt-2 text-sm leading-snug text-smoke">{field.hint}</p>}
    </>
  );
}

function Tags({ id, value, invalid, suggestions, onChange }: { id: string; value: string[]; invalid: boolean; suggestions: string[]; onChange: (value: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const added = raw.split(",").map((tag) => tag.trim()).filter((tag, i, all) => tag && !value.includes(tag) && all.indexOf(tag) === i);
    if (added.length) onChange([...value, ...added]);
    setDraft("");
  };
  const left = suggestions.filter((name) => !value.includes(name));

  return (
    <div className={cn(inputClass, "flex flex-wrap gap-2 px-3 py-2.5 focus-within:border-ember", invalid && "border-ember-soft")}>
      {value.map((tag) => (
        <span key={tag} className="flex items-center gap-1 rounded-full bg-ink-3 py-1 pl-3 pr-1 text-sm">
          {tag}
          <button type="button" aria-label={`Retirer ${tag}`} onClick={() => onChange(value.filter((item) => item !== tag))} className="rounded-full p-1 text-smoke transition-colors hover:bg-bone/15 hover:text-bone">
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        list={left.length ? `${id}-liste` : undefined}
        placeholder={value.length ? "Ajouter…" : "Tapez puis Entrée"}
        onChange={(e) => (left.includes(e.target.value) && !("inputType" in e.nativeEvent && e.nativeEvent.inputType === "insertText") ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => add(draft)}
        className="min-w-32 flex-1 bg-transparent py-1 text-sm placeholder:text-smoke/60 focus:outline-none"
      />
      {left.length > 0 && (
        <datalist id={`${id}-liste`}>
          {left.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      )}
    </div>
  );
}

/** Prévient l'éditeur qu'un envoi commence (1) ou se termine (-1) : on ne publie pas entre les deux. */
export const UploadContext = createContext<(delta: 1 | -1) => void>(() => {});

function useUpload<T>(send: (file: File) => Promise<T>, onDone: (result: T) => void) {
  const track = useContext(UploadContext);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const start = async (file: File | undefined) => {
    if (!file || busy) return;
    setBusy(true);
    track(1);
    setError("");
    try {
      onDone(await send(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "L'envoi a échoué. Réessayez.");
    }
    setBusy(false);
    track(-1);
  };
  return { busy, error, start };
}

function ImageField({ field, value, onChange }: { field: Field; value: SiteImage | null; onChange: (value: SiteImage | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const { busy, error, start } = useUpload((file) => upload(file, "image"), onChange);
  const drop = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: () => setOver(false),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setOver(false);
      void start(e.dataTransfer.files[0]);
    },
  };

  return (
    <div {...drop}>
      <p className="mb-2 text-sm font-medium">{field.label}</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        aria-label={`Choisir : ${field.label}`}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          void start(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {value ? (
        <div className={cn("grid gap-5 rounded-2xl border border-bone/10 p-4 transition-colors sm:grid-cols-[minmax(0,14rem)_1fr]", over && "border-ember bg-ember/10")}>
          {/* Clic = point gardé visible quand la photo est recadrée ; les curseurs font la même chose au clavier. */}
          <div
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              onChange({ ...value, x: Math.round(((e.clientX - box.left) / box.width) * 100), y: Math.round(((e.clientY - box.top) / box.height) * 100) });
            }}
            className="relative w-fit cursor-crosshair self-start overflow-hidden rounded-xl"
          >
            <Image src={value.src} width={value.width} height={value.height} alt="" sizes="224px" placeholder="blur" blurDataURL={value.blur} className={cn("h-auto max-h-72 w-auto max-w-full", busy && "opacity-40")} />
            <span aria-hidden="true" style={{ left: `${value.x}%`, top: `${value.y}%` }} className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bone bg-ember/40 shadow-[0_0_0_2px_rgb(6_24_29/0.6)]" />
          </div>
          <div className="flex min-w-0 flex-col justify-between gap-5">
            <div>
              <p className="text-sm text-smoke">Cliquez sur la partie importante de la photo : elle restera visible sur tous les écrans.</p>
              {(["x", "y"] as const).map((axis) => (
                <label key={axis} className="mt-3 flex items-center gap-3 text-sm">
                  <span className="w-24 text-smoke">{axis === "x" ? "Horizontal" : "Vertical"}</span>
                  <input type="range" min={0} max={100} value={value[axis]} onChange={(e) => onChange({ ...value, [axis]: Number(e.target.value) })} className="min-w-0 flex-1 accent-ember" />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className={quietButton}>
                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {busy ? "Envoi…" : "Remplacer"}
              </button>
              <button type="button" disabled={busy} onClick={() => onChange(null)} className="rounded-full px-4 py-2 text-sm font-semibold text-smoke transition-colors hover:text-ember">
                Retirer
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className={cn("flex w-full flex-col items-center gap-3 rounded-2xl border border-dashed border-bone/25 px-6 py-10 text-center transition-colors hover:border-ember hover:bg-ember/5", over && "border-ember bg-ember/10")}>
          {busy ? <LoaderCircle className="h-7 w-7 animate-spin text-ember" /> : <ImagePlus className="h-7 w-7 text-ember" />}
          <span className="font-semibold">{busy ? "Envoi en cours…" : "Choisir une image ou la déposer ici"}</span>
        </button>
      )}
      {field.hint && <p className="mt-2 text-sm text-smoke">{field.hint}</p>}
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-ember-soft">
          {error}
        </p>
      )}
    </div>
  );
}

function FileField({ field, value, onChange }: { field: Field; value: SiteFile | null; onChange: (value: SiteFile | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { busy, error, start } = useUpload((file) => upload(file, "file"), onChange);
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{field.label}</p>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        aria-label={`Choisir : ${field.label}`}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          void start(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-bone/10 p-4">
        <FileText aria-hidden="true" className="h-8 w-8 text-ember" />
        <div className="min-w-0 flex-1">
          {value ? (
            <a href={value.src} target="_blank" rel="noopener noreferrer" className="link-underline break-all font-medium">
              {value.name}
            </a>
          ) : (
            <span className="text-smoke">Aucun CV : le bouton de téléchargement est masqué.</span>
          )}
        </div>
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className={quietButton}>
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {busy ? "Envoi…" : value ? "Remplacer" : "Choisir un PDF"}
        </button>
        {value && (
          <button type="button" onClick={() => onChange(null)} className="px-2 py-2 text-sm font-semibold text-smoke transition-colors hover:text-ember">
            Retirer
          </button>
        )}
      </div>
      {field.hint && <p className="mt-2 text-sm text-smoke">{field.hint}</p>}
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-ember-soft">
          {error}
        </p>
      )}
    </div>
  );
}

function move<T>(items: T[], from: number, to: number) {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Ligne déplaçable : poignée à la souris ou au doigt, flèches au clavier. */
export function SortableRow({ value, index, count, name, onMove, className, children }: { value: string; index: number; count: number; name: string; onMove: (to: number) => void; className?: string; children: ReactNode }) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={value} dragListener={false} dragControls={controls} className={cn("relative flex items-start gap-1 bg-ink-2", className)}>
      <span aria-hidden="true" onPointerDown={(e) => controls.start(e)} className="flex h-9 w-7 shrink-0 cursor-grab touch-none items-center justify-center text-smoke/70 transition-colors hover:text-bone active:cursor-grabbing">
        <GripVertical className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex shrink-0 max-sm:flex-col">
        <button type="button" aria-label={`Monter ${name}`} disabled={index === 0} onClick={() => onMove(index - 1)} className={iconButton}>
          <ArrowUp className="h-4 w-4" />
        </button>
        <button type="button" aria-label={`Descendre ${name}`} disabled={index === count - 1} onClick={() => onMove(index + 1)} className={iconButton}>
          <ArrowDown className="h-4 w-4" />
        </button>
      </div>
    </Reorder.Item>
  );
}

/** Liste réordonnable d'objets identifiés par `id`. */
export function SortableList<T extends { id: string }>({ items, onChange, className, rowClass, name, render }: { items: T[]; onChange: (items: T[]) => void; className?: string; rowClass?: string; name: (item: T) => string; render: (item: T, index: number) => ReactNode }) {
  const byId = new Map(items.map((item) => [item.id, item]));
  return (
    <Reorder.Group axis="y" values={items.map((item) => item.id)} onReorder={(ids: string[]) => onChange(ids.map((id) => byId.get(id)!))} className={className}>
      {items.map((item, index) => (
        <SortableRow key={item.id} value={item.id} index={index} count={items.length} name={name(item)} onMove={(to) => onChange(move(items, index, to))} className={rowClass}>
          {render(item, index)}
        </SortableRow>
      ))}
    </Reorder.Group>
  );
}

function Rows({ field, value, path, issues, suggestions, onChange }: { field: Field; value: Json[]; path: string; issues: Issues; suggestions: string[]; onChange: (value: Json[]) => void }) {
  return (
    <div>
      <SortableList
        items={value as (Json & { id: string })[]}
        onChange={onChange}
        name={(item) => String(item.label || "cet élément")}
        className="space-y-3"
        rowClass="rounded-2xl border border-bone/10 p-4 pl-2"
        render={(item, index) => (
          <>
            <FieldGrid
              fields={field.fields ?? []}
              value={item}
              path={`${path}.${index}`}
              issues={issues}
              suggestions={suggestions}
              onChange={(name, next) => onChange(value.map((row, i) => (i === index ? setIn(row, name, next) : row)))}
            />
            <button type="button" onClick={() => onChange(value.filter((_, i) => i !== index))} className="mt-4 flex items-center gap-2 text-sm font-semibold text-smoke transition-colors hover:text-ember">
              <Trash2 className="h-4 w-4" /> Supprimer
            </button>
          </>
        )}
      />
      {value.length < (field.max ?? Infinity) && (
        <button type="button" onClick={() => field.blank && onChange([...value, field.blank()])} className={cn(quietButton, value.length > 0 && "mt-4")}>
          <Plus className="h-4 w-4" /> {field.addLabel}
        </button>
      )}
    </div>
  );
}

const sectionNames: Record<HomeSection["id"], string> = {
  marquee: "Bande défilante",
  stats: "Chiffres clés",
  domains: "Domaines",
  about: "À propos",
  projects: "Projets récents",
  technologies: "Terminal & technologies",
  credentials: "Certificats & badges",
  reviews: "Témoignages",
};

function Sections({ value, path, issues, onChange }: { value: HomeSection[]; path: string; issues: Issues; onChange: (value: HomeSection[]) => void }) {
  return (
    <SortableList
      items={value}
      onChange={onChange}
      name={(item) => sectionNames[item.id]}
      className="space-y-3"
      rowClass="rounded-2xl border border-bone/10 p-3 pl-2"
      render={(section, index) => {
        const update = (name: string, next: unknown) => onChange(value.map((item, i) => (i === index ? { ...item, [name]: next } : item)));
        // La bande n'a pas de titre ; celui d'« À propos » se règle dans sa propre rubrique.
        const fields: Field[] = [
          ...(section.id === "marquee" ? [] : [{ name: "label", label: "Surtitre", type: "text" } as Field]),
          ...(section.id === "marquee" || section.id === "about" ? [] : [{ name: "title", label: "Titre", type: "title", rows: 2 } as Field]),
        ];
        return (
          <div>
            <div className="flex min-h-9 items-center justify-between gap-4 pr-2">
              <span className={cn("font-semibold transition-opacity", !section.visible && "opacity-45")}>{sectionNames[section.id]}</span>
              <Switch checked={section.visible} onChange={(next) => update("visible", next)} label={`Afficher ${sectionNames[section.id]}`} />
            </div>
            {section.visible && fields.length > 0 && (
              <details className="mt-1 pr-2">
                <summary className="w-fit cursor-pointer py-1 text-sm text-smoke transition-colors hover:text-ember">Modifier les textes</summary>
                <div className="pb-2 pt-4">
                  <FieldGrid fields={fields} value={section} path={`${path}.${index}`} issues={issues} suggestions={[]} onChange={update} />
                </div>
              </details>
            )}
          </div>
        );
      }}
    />
  );
}
