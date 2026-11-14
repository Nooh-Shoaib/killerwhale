import type { Metadata } from "next";
import { Cinzel, Oswald, Poppins } from "next/font/google";
import "./globals.css";
import "./fx.css";
import "./sections.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-display" });
const oswald = Oswald({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-head" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "KILLERWHALE.FUN | Home of the Whales",
  description:
    "KillerWhale ($KLW) — the first fully dedicated token for crypto whales on Ethereum. 100% liquidity, 1% burn.",
  icons: { icon: "/images/logo.gif" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cinzel.variable} ${oswald.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  );
}
