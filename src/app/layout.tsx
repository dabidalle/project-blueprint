import type { Metadata, Viewport } from "next";
import { Alexandria, Google_Sans, Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import "./globals.css";

const googleSans = Google_Sans({
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-google-sans",
  display: "swap",
  adjustFontFallback: false,
});

const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-alexandria",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["100", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Blueprint.md — Interactive Engineering & UI/UX Spec",
  description:
    "Canonical Next.js App Router engineering standard, Tailwind v4 high-contrast design system, real browser telemetry, and interactive UI component playground.",
  openGraph: {
    title: "Blueprint.md — Interactive Engineering & UI/UX Spec",
    description:
      "One blueprint. Every new repository. Real tokens, Hugeicons, LINE Seed Sans, Alexandria RTL, and GPU-composited motion.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blueprint.md — Interactive Engineering & UI/UX Spec",
    description:
      "Canonical Next.js App Router engineering standard & live UI/UX playground.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

const ANTI_FOUC_SCRIPT = `(function(){try{var r=document.documentElement;var t=localStorage.getItem('bp-theme');var m=(t==='light'||t==='dark')?t:'dark';r.classList.remove('dark','light');r.classList.add(m);var a=localStorage.getItem('bp-accent');var ok=['monochrome','crimson','gold','emerald','cobalt','amethyst','copper','titanium'];if(a&&ok.indexOf(a)!==-1){r.setAttribute('data-accent',a);}var ua=navigator.userAgent||'';var mtp=navigator.maxTouchPoints||0;var isIPad=/iPad/i.test(ua)||(navigator.platform==='MacIntel'&&mtp>1);var isPhoneUA=/iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|Opera Mini|IEMobile/i.test(ua);var isTabletUA=isIPad||(/Android/i.test(ua)&&!/Mobile/i.test(ua))||/Tablet|Silk/i.test(ua);var mm=function(q){return window.matchMedia&&window.matchMedia(q).matches;};var coarse=mm('(pointer: coarse)');var noHover=mm('(hover: none)');var fineHover=mm('(hover: hover) and (pointer: fine)');var w=window.innerWidth||0;var touch=Boolean((coarse||noHover||isPhoneUA||isTabletUA)&&!fineHover)||((isPhoneUA||isTabletUA)&&mtp>0);var dev=isPhoneUA?'phone':isTabletUA?'tablet':touch?(w<768?'phone':w<1280?'tablet':'desktop'):'desktop';r.setAttribute('data-device',dev);r.setAttribute('data-input',touch?'touch':'mouse');}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`dark ${googleSans.variable} ${alexandria.variable} ${inter.variable} ${jetbrainsMono.variable} ${lineSeed.variable}`}
      data-accent="monochrome"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: ANTI_FOUC_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
