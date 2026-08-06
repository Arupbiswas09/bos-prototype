import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";

/** UI text. Inter's `cv` features (enabled in globals.css) give the
 *  single-storey `a`/`g` that matches the reference product's grotesque. */
export const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

/** Headlines. Tighter apertures and less side-bearing than Inter, which is
 *  what makes the ATCON hero type read as display rather than as big UI. */
export const display = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

/** Record IDs, keyboard hints, numeric codes. */
export const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});
