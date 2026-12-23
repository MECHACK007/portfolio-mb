"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import RollText from "@/app/components/ui/RollText";
import SectionLabel from "@/app/components/ui/SectionLabel";
import { useLenis } from "@/app/components/ui/SmoothScroll";
import { useLocalTime } from "@/app/components/ui/hooks";
import { ADMIN_PATH } from "@/app/lib/adminPath";
import { useSite } from "@/app/components/SiteContext";
import { whatsappUrl } from "@/app/lib/contact";
import { ACCENT, accented } from "@/app/lib/text";
import logo from "@/public/images/logo-mb-clair.webp";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/competences", label: "Stack & Compétences" },
  { href: "/portfolio", label: "Réalisations" },
  { href: "/certificats", label: "Certificats & Badges" },
  { href: "/temoignage", label: "Témoignages" },
  { href: "/contact", label: "Contact" },
];

const legalLinks = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/cgu", label: "CGU" },
];

export default function Footer() {
  const { email, whatsapp, city, country, workMode, footerTitle, footerText, ...site } = useSite();
  const socials = [
    ...site.socials,
    { id: "whatsapp", label: "WhatsApp", url: whatsappUrl(whatsapp, "Bonjour Rosca, je vous contacte depuis votre portfolio.") },
  ];
  const time = useLocalTime();
  const pathname = usePathname();
  const lenisRef = useLenis();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const wordY = useTransform(scrollYProgress, [0.3, 1], ["60%", "0%"]);

  const scrollToTop = () => {
    const lenis = lenisRef?.current;
    if (lenis) lenis.scrollTo(0, { duration: 1.8 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer ref={ref} className="relative overflow-hidden bg-ink pt-24 sm:pt-32">
      <div className="container-x">
        <div className="grid gap-16 border-t border-bone/10 pt-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Image src={logo} alt="Logo Rosca MB" sizes="160px" className="mb-10 h-auto w-32 sm:w-40" />
            <SectionLabel index="∞">Restons en contact</SectionLabel>
            <h2 className="mt-8 text-[clamp(2.2rem,4.6vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.045em]">
              {accented(footerTitle, `${ACCENT} text-ember`)}
            </h2>
            <p className="mt-6 max-w-lg text-smoke">
              {footerText}
            </p>
            {pathname !== "/contact" && (
              <a
                href={`mailto:${email}`}
                className="group mt-10 inline-flex max-w-full items-center gap-4 font-display text-lg font-semibold tracking-tight sm:text-3xl"
              >
                <span className="link-underline truncate">{email}</span>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ember text-ink transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6 lg:pl-12">
            <FooterColumn title="Navigation">
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="group w-fit text-bone/80 transition-colors hover:text-bone">
                  <RollText>{link.label}</RollText>
                </Link>
              ))}
            </FooterColumn>

            <FooterColumn title="Réseaux">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex w-fit items-center gap-1.5 text-bone/80 transition-colors hover:text-bone"
                >
                  <RollText>{social.label}</RollText>
                  <ArrowUpRight className="h-3.5 w-3.5 text-ember" />
                </a>
              ))}
            </FooterColumn>

            <FooterColumn title="Infos">
              <span className="text-bone/80">{city}, {country}</span>
              <span className="text-bone/80">
                Heure locale <span className="font-mono text-ember">{time}</span>
              </span>
              {workMode && <span className="text-bone/80">{workMode}</span>}
              <button
                type="button"
                onClick={scrollToTop}
                className="group mt-3 flex w-fit items-center gap-2 rounded-full border border-bone/15 px-4 py-2 text-sm transition-colors hover:border-ember hover:text-ember"
              >
                Haut de page
                <ArrowUp className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5" />
              </button>
            </FooterColumn>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="relative mt-16 select-none overflow-hidden">
        <motion.p
          style={{ y: wordY }}
          className="text-center font-display text-[25.5vw] font-bold leading-[0.8] tracking-[-0.075em]"
        >
          <span className="bg-linear-to-b from-bone via-bone/80 to-bone/5 bg-clip-text text-transparent">Rosca</span>
          <span className="text-ember">.</span>
        </motion.p>
      </div>

      <div className="container-x relative flex flex-col gap-2 border-t border-bone/10 py-6 font-mono text-[11px] uppercase tracking-[0.18em] text-smoke sm:flex-row sm:items-center sm:justify-between">
        <p>
          {/* Entrée discrète de l'espace admin : un bouton, pour que l'adresse n'apparaisse ni au survol ni dans le HTML.
              Chargement complet, pour recevoir les en-têtes de sécurité. */}
          <button
            type="button"
            onClick={() => window.location.assign(ADMIN_PATH)}
            className="-m-3 cursor-pointer p-3 transition-colors hover:text-ember"
          >
            ©
          </button>{" "}
          {new Date().getFullYear()} Rosca — Tous droits réservés.
        </p>
        <nav aria-label="Informations légales" className="flex flex-wrap gap-x-6 pr-20 sm:pr-24">
          {legalLinks.map((link) => (
            <Link key={link.href} href={link.href} className="py-2 transition-colors hover:text-bone">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <h3 className="mb-2 font-mono text-[11px] font-normal uppercase tracking-[0.22em] text-smoke">{title}</h3>
      {children}
    </div>
  );
}
