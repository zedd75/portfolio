import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Poppins } from "next/font/google";
import { TrailLayer } from "@/components/comet/TrailLayer";
import { Loader } from "@/components/loader/Loader";
import { site } from "@/lib/site";
import "./globals.css";

/*
 * Polices auto-hébergées par Next (pas de requête externe, pas de décalage de mise en page).
 * Poppins pour le texte et les boutons (choix d'Omar, 02/12), Instrument Serif pour les titres.
 * Historique : Geist Mono jugée « trop vibecodée », puis Instrument Sans remplacée par Poppins.
 */
const sans = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  authors: [{ name: site.name, url: site.links.github }],
  creator: site.name,
  openGraph: {
    type: "profile",
    locale: site.locale,
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#03050a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.lang} className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        {/* Avant tout affichage : écran de chargement déjà vu pendant cette visite → on le cache. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("chargement-vu"))document.documentElement.classList.add("sans-chargement")}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`.loader{display:none}`}</style>
        </noscript>
      </head>
      <body>
        <Loader />
        {children}
        {/* Traînée du curseur : sur tout le site, au-dessus de tout, sans capter les clics. */}
        <TrailLayer />
      </body>
    </html>
  );
}
