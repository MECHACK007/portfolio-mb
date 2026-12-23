import { Fragment, type ReactNode } from "react";

/** Splits a title into unbreakable words so compound words like "E-Commerce" never wrap at the hyphen. */
export function keepWords(text: string) {
  const words = text.split(" ");
  return words.map((word, index) => (
    <Fragment key={index}>
      <span className="whitespace-nowrap">{word}</span>
      {index < words.length - 1 ? " " : null}
    </Fragment>
  ));
}

export const ACCENT = "font-serif font-normal italic tracking-[-0.02em]";

/** Met en valeur les passages écrits entre *astérisques*. */
export function accented(text: string, className: string): ReactNode {
  return text.split(/\*([^*]+)\*/).map((part, index) =>
    index % 2 ? (
      <span key={index} className={className}>
        {part}
      </span>
    ) : (
      part
    )
  );
}

/** Titre saisi dans l'admin : une ligne par ligne, accent en italique entre *astérisques*. */
export function titleLines(text: string, accentClass = `${ACCENT} text-ember`): ReactNode[] {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => accented(line, accentClass));
}

/** Numéro, surtitre et titre d'une section, réglés dans l'admin. */
export type SectionProps = { index: string; label: string; title: string };

export const plainTitle = (text: string) => text.replace(/\*/g, "").replace(/\s*\n\s*/g, " ");
