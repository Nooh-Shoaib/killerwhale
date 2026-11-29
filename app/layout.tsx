import type { Metadata, Viewport } from "next";
import { Unbounded, Sora, Manrope, Oswald, Cinzel, Outfit, Space_Mono, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./fx.css";
import "./sections.css";
import "./design.css";
import "./slogan.css";
import "./hero-ref.css";

const cinzel = Unbounded({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-display" });
const oswald = Sora({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-head" });
const cinzelR = Cinzel({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-cinzel" });
const outfit = Outfit({ subsets: ["latin"], weight: ["800", "900"], variable: "--font-outfit" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["700"], variable: "--font-mono" });
const cond = Oswald({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-cond" });
const poppins = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-body" });
const jbMono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-code" });

const SITE = "https://killerwhale.fun";
const TITLE = "KILLERWHALE.FUN | Home of the Whales";
const DESC =
  "KillerWhale ($KLW) – the first fully dedicated token for crypto whales on the Ethereum blockchain. 100% of supply in the liquidity pool, 1% true burn, LP locked for 100 years, contract renounced.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: "%s | KILLERWHALE.FUN" },
  description: DESC,
  applicationName: "KILLERWHALE.FUN",
  keywords: ["KillerWhale", "KLW", "$KLW", "crypto whales", "Ethereum token", "Bullrun ecosystem", "true burn", "Uniswap"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "KILLERWHALE.FUN",
    title: TITLE,
    description: DESC,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: "@KillerWhaleKLW",
    creator: "@KillerWhaleKLW",
    title: TITLE,
    description: DESC,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#040b1f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cinzel.variable} ${oswald.variable} ${poppins.variable} ${cond.variable} ${cinzelR.variable} ${outfit.variable} ${mono.variable} ${jbMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
