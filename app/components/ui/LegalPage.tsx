import type { ReactNode } from "react";
import PageHero from "./PageHero";

type Props = {
  crumb: string;
  lines: ReactNode[];
  description: string;
  sections: { title: string; content: ReactNode }[];
};

/** Mise en page commune : mentions légales, confidentialité, CGU. */
export default function LegalPage({ crumb, lines, description, sections }: Props) {
  return (
    <>
      <PageHero index="01" eyebrow="Informations légales" crumb={crumb} lines={lines} description={description} />

      <div className="container-x pb-12 sm:pb-20">
        {sections.map(({ title, content }) => (
          <section key={title} className="grid gap-5 border-t border-bone/10 py-10 sm:py-12 lg:grid-cols-12">
            <h2 className="text-2xl font-semibold leading-tight tracking-tight lg:col-span-4 lg:pr-8">{title}</h2>
            <div className="max-w-[68ch] space-y-4 text-lg leading-relaxed text-bone/80 lg:col-span-8 [&_a]:text-ember [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-bone [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
              {content}
            </div>
          </section>
        ))}
        <p className="border-t border-bone/10 pt-6 text-smoke">Dernière mise à jour : 23 décembre 2026</p>
      </div>
    </>
  );
}
