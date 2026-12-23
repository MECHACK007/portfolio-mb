import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Header from "@/app/components/layout/Header";
import Footer from "@/app/components/layout/Footer";
import WhatsAppButton from "@/app/components/contact/WhatsAppButton";
import InitialPreloader from "@/app/components/ui/InitialPreloader";
import SmoothScroll from "@/app/components/ui/SmoothScroll";
import Cursor from "@/app/components/ui/Cursor";
import { SiteProvider } from "@/app/components/SiteContext";
import SiteChrome from "@/app/components/layout/SiteChrome";
import { getSite } from "@/app/lib/content";
import { introScript } from "@/app/lib/introScript";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

// Le menu et le pied de page viennent de la base : ce délai couvre une base injoignable au moment du build.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSite();
  return { title: settings.seoTitle, description: settings.seoDescription };
}

export const viewport: Viewport = {
  themeColor: "#06181d",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings, home } = await getSite();

  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable} ${serif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <SiteProvider value={{ ...settings, ctaTitle: home.ctaTitle, ctaText: home.ctaText }}>
          <SmoothScroll>
            <SiteChrome>
              <InitialPreloader />
              <Cursor />
              <Header />
            </SiteChrome>
            <main>{children}</main>
            <SiteChrome>
              <Footer />
              <WhatsAppButton />
            </SiteChrome>
            <div className="grain" aria-hidden="true" />
          </SmoothScroll>
        </SiteProvider>
      </body>
    </html>
  );
}
