import { Google_Sans, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";

const googleSans = Google_Sans({
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-google-sans",
  display: "block",
  preload: true,
  adjustFontFallback: false,
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["100", "400", "500", "600", "700", "800"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const lineSeed = localFont({
  src: [
    { path: "../../public/fonts/LINESeedSans_W_Th.woff2", weight: "100", style: "normal" },
    { path: "../../public/fonts/LINESeedSans_W_Rg.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/LINESeedSans_W_Bd.woff2", weight: "700", style: "normal" },
    { path: "../../public/fonts/LINESeedSans_W_XBd.woff2", weight: "800", style: "normal" },
    { path: "../../public/fonts/LINESeedSans_W_He.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-line-seed",
  display: "swap",
});

/** Goes on <html>, here in the layout and in global-error, which replaces it. */
export const fontVariables = `${googleSans.variable} ${jetbrainsMono.variable} ${lineSeed.variable}`;
