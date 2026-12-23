"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { cn } from "@/app/lib/cn";
import { useSite } from "@/app/components/SiteContext";

const needs = ["un site web", "une application mobile", "une API ou un back-office", "un conseil technique"];

const fieldClass =
  "border-0 border-b-2 border-ink/20 bg-transparent font-serif italic tracking-[-0.01em] text-rust placeholder:text-stone/70 transition-colors focus:border-rust focus:outline-none focus-visible:outline-none";

/** Lettre à compléter : le message part par email, rien n'est stocké côté site. */
export default function ContactForm() {
  const site = useSite();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [need, setNeed] = useState(needs[0]);
  const [details, setDetails] = useState("");

  const intro = `Bonjour Rosca, moi c'est ${name.trim() || "…"}. Je vous écris pour ${need}.`;

  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const sentRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "sent") sentRef.current?.focus();
  }, [status]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const website = new FormData(e.currentTarget).get("website");
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject: need, message: details, website }),
      });
      if (res.ok) return setStatus("sent");
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Votre message n'a pas pu être envoyé.");
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau.");
    }
    setStatus("idle");
  };

  const mailtoHref = `mailto:${site.email}?subject=${encodeURIComponent(`Projet : ${need}`)}&body=${encodeURIComponent(`${intro}\n\n${details.trim()}`)}`;

  return (
    <div className="relative grid overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] lg:grid-cols-12">
      {status === "sent" ? (
        <div className="flex flex-col justify-center bg-bone p-6 text-ink sm:p-12 lg:col-span-8 lg:p-16">
          <h2
            ref={sentRef}
            tabIndex={-1}
            className="text-[clamp(1.8rem,3vw,2.75rem)] font-semibold leading-tight tracking-[-0.035em] focus:outline-none"
          >
            Merci, votre message est envoyé.
          </h2>
          <p className="mt-4 break-words text-lg text-ink/75">Je vous réponds en moins de 24 heures à {email.trim()}.</p>
        </div>
      ) : (
      <form
        onSubmit={handleSubmit}
        className="bg-bone p-6 font-display text-[clamp(1.6rem,3vw,2.75rem)] font-semibold leading-[1.25] tracking-[-0.035em] text-ink sm:p-12 lg:col-span-8 lg:p-16"
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <label htmlFor="name">Bonjour Rosca, moi c&apos;est</label>
          <input
            id="name"
            type="text"
            required
            pattern=".*\S.*"
            title="Indiquez votre nom"
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="votre nom"
            className={cn(fieldClass, "w-full min-w-0 flex-1 basis-56")}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <label htmlFor="email">Répondez-moi à</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre email"
            className={cn(fieldClass, "w-full min-w-0 flex-1 basis-56")}
          />
        </div>

        <fieldset className="mt-10">
          <legend>Je vous écris pour</legend>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {needs.map((item) => (
              <label key={item} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="need"
                  value={item}
                  checked={need === item}
                  onChange={() => setNeed(item)}
                  className="peer absolute inset-0 cursor-pointer opacity-0"
                />
                <span className="block rounded-full border border-ink/25 px-5 py-2.5 font-sans text-base font-medium leading-normal tracking-normal transition-colors duration-300 hover:border-rust peer-checked:border-rust peer-checked:bg-rust peer-checked:text-bone peer-focus-visible:ring-2 peer-focus-visible:ring-rust peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bone">
                  {item}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-10">
          <label htmlFor="details">Voici mon idée&nbsp;:</label>
          <textarea
            id="details"
            required
            rows={3}
            maxLength={1500}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="votre besoin, vos délais, votre budget…"
            className={cn(fieldClass, "mt-2 block w-full resize-none py-2")}
          />
        </div>

        {/* Piège à robots, hors de vue et hors du parcours clavier */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        {error && (
          <p role="alert" className="mt-8 font-sans text-base font-semibold leading-relaxed tracking-normal text-rust">
            {error}{" "}
            <a href={mailtoHref} className="underline underline-offset-4">
              Écrire depuis ma messagerie
            </a>
          </p>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="group mt-10 flex w-full items-center justify-between gap-6 rounded-full bg-ink py-2.5 pl-7 pr-2.5 font-sans text-base font-semibold leading-normal tracking-normal text-bone transition-colors duration-500 hover:bg-rust disabled:opacity-60 sm:w-auto sm:text-lg"
        >
          {status === "sending" ? "Envoi en cours…" : "Envoyer par email"}
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ember text-ink transition-transform duration-500 group-hover:rotate-45">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </button>
      </form>
      )}

      <div className="flex flex-col justify-between gap-12 bg-rust p-6 text-bone sm:p-12 lg:col-span-4 lg:p-10">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Votre message</h2>
          <div className="mt-6 whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-bone p-5 leading-relaxed text-ink">
            {intro}
            {details.trim() && (
              <span className="mt-3 line-clamp-[8]">{details.trim()}</span>
            )}
          </div>
        </div>
        <p className="leading-relaxed text-bone/85">
          Votre message m&apos;arrive par email. Je vous réponds directement à l&apos;adresse indiquée.
        </p>
      </div>
    </div>
  );
}
