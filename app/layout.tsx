import type { Metadata, Viewport } from "next";
import { Cinzel, Oswald, Poppins } from "next/font/google";
import "./globals.css";
import "./fx.css";
import "./sections.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-display" });
const oswald = Oswald({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-head" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-body" });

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
    <html lang="en" className={`${cinzel.variable} ${oswald.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  );
}
