import type { Metadata, Viewport } from "next";
import { Google_Sans, Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import { AppShell } from "@/components/shell/AppShell";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

const googleSans = Google_Sans({
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-google-sans",
  display: "block",
  preload: true,
  adjustFontFallback: false,
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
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

const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: SITE_URL,
}).replace(/</g, "\\u003c");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`dark ${googleSans.variable} ${inter.variable} ${jetbrainsMono.variable} ${lineSeed.variable}`}
      data-accent="monochrome"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: ANTI_FOUC_SCRIPT }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
