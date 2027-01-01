import type { CodeTab } from "@/components/ui/CodePanel";

export interface NavSectionItem {
  id: string;
  href: string;
  num: string;
  shortLabel: string;
  title: string;
  subtitle: string;
}

export const NAV_SECTIONS: NavSectionItem[] = [
  {
    id: "section-1",
    href: "/mindset",
    num: "01",
    shortLabel: "Mindset",
    title: "Mindset",
    subtitle: "Strict TypeScript, pnpm @latest, real values",
  },
  {
    id: "section-2",
    href: "/stack",
    num: "02",
    shortLabel: "Stack",
    title: "Stack",
    subtitle: "Next.js App Router, Neon, Prisma, Upstash Redis",
  },
  {
    id: "section-3",
    href: "/architecture",
    num: "03",
    shortLabel: "Architecture",
    title: "Architecture",
    subtitle: "Folder tree template & naming conventions",
  },
  {
    id: "section-4",
    href: "/design",
    num: "04",
    shortLabel: "Design",
    title: "Design",
    subtitle: "Tokens, typography, Hugeicons & UI primitives",
  },
  {
    id: "section-5",
    href: "/responsive",
    num: "05",
    shortLabel: "Responsive",
    title: "Responsive",
    subtitle: "Breakpoints, fluid scale & mobile hardening",
  },
  {
    id: "section-6",
    href: "/code",
    num: "06",
    shortLabel: "Code & API",
    title: "Code & API",
    subtitle: "RSC, server-only clients, security & proxy",
  },
  {
    id: "section-7",
    href: "/preflight",
    num: "07",
    shortLabel: "Pre-Flight",
    title: "Pre-Flight",
    subtitle: "Interactive 12-item launch checklist",
  },
  {
    id: "section-8",
    href: "/seo",
    num: "08",
    shortLabel: "SEO",
    title: "SEO & Metadata",
    subtitle: "Metadata API, OpenGraph, robots.ts, sitemap.ts & JSON-LD",
  },
];

export type ColorSwatchCategory = "surface" | "ink" | "semantic" | "brand";

export interface ColorSwatchItem {
  name: string;
  token: string;
  hex: string;
  ink: "light" | "dark";
  category: ColorSwatchCategory;
}

export const COLOR_SWATCHES: ColorSwatchItem[] = [
  { name: "Dark Canvas", token: "--background", hex: "#000000", ink: "light", category: "surface" },
  { name: "Dark Surface 1", token: "--surface-1", hex: "#0a0a0a", ink: "light", category: "surface" },
  { name: "Dark Surface 2", token: "--surface-2", hex: "#141414", ink: "light", category: "surface" },
  { name: "Dark Surface 3", token: "--surface-3", hex: "#1c1f27", ink: "light", category: "surface" },
  { name: "Surface Active", token: "--surface-active", hex: "#232732", ink: "light", category: "surface" },
  { name: "Hairline Border", token: "--border", hex: "#1f1f1f", ink: "light", category: "surface" },
  { name: "Obsidian Variant", token: "--obsidian", hex: "#09090b", ink: "light", category: "surface" },
  { name: "Light Canvas", token: "--background", hex: "#ffffff", ink: "dark", category: "surface" },
  { name: "Light Surface 1", token: "--surface-1", hex: "#f5f6f8", ink: "dark", category: "surface" },
  { name: "Light Surface 2", token: "--surface-2", hex: "#ebedf2", ink: "dark", category: "surface" },
  { name: "Dark Foreground", token: "--foreground", hex: "#fafafa", ink: "dark", category: "ink" },
  { name: "Text Secondary", token: "--text-secondary", hex: "#a1a1aa", ink: "dark", category: "ink" },
  { name: "Muted Ink", token: "--muted", hex: "#8e8e93", ink: "dark", category: "ink" },
  { name: "Light Foreground", token: "--foreground", hex: "#0b0d12", ink: "light", category: "ink" },
  { name: "Success", token: "--success", hex: "#22c55e", ink: "dark", category: "semantic" },
  { name: "Warning", token: "--warning", hex: "#facc15", ink: "dark", category: "semantic" },
  { name: "Danger", token: "--danger", hex: "#ff3b5c", ink: "light", category: "semantic" },
  { name: "Alabaster Light", token: "--surface-cream", hex: "#faf9f6", ink: "dark", category: "brand" },
  { name: "Brand Crimson", token: "--accent", hex: "#dc2626", ink: "light", category: "brand" },
  { name: "Champagne Gold", token: "--accent", hex: "#e6b84c", ink: "dark", category: "brand" },
  { name: "Royal Emerald", token: "--accent", hex: "#10b981", ink: "dark", category: "brand" },
  { name: "Sapphire Cobalt", token: "--accent", hex: "#2563eb", ink: "light", category: "brand" },
  { name: "Imperial Plum", token: "--accent", hex: "#9333ea", ink: "light", category: "brand" },
  { name: "Burnt Copper", token: "--accent", hex: "#d97745", ink: "dark", category: "brand" },
  { name: "Natural Titanium", token: "--accent", hex: "#94a3b8", ink: "dark", category: "brand" },
];

export const SECTION1_TABS: CodeTab[] = [
  {
    id: "pkg-next",
    label: "package.json",
    code: `{
  "scripts": {
    "dev": "next dev",
    "build": "prisma generate && next build",
    "start": "next start",
    "lint": "eslint",
    "typecheck": "tsc --noEmit",
    "postinstall": "prisma generate",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx prisma/seed.ts"
  }
}`,
  },
  {
    id: "ts-next",
    label: "tsconfig.json",
    code: `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts",
    "**/*.mts"
  ],
  "exclude": ["node_modules"]
}`,
  },
];

export const FRONTEND_STACK_ROWS = [
  { layer: "Framework", choice: "next (App Router)", policy: "Latest via pnpm", notes: "Enable cacheComponents & partialPrefetching on cached server apps" },
  { layer: "UI Runtime", choice: "react / react-dom", policy: "Latest via pnpm", notes: "React Server Components first" },
  { layer: "Language", choice: "typescript", policy: "Latest via pnpm", notes: "strict: true, @/* -> ./src/*" },
  { layer: "Styling", choice: "tailwindcss (v4 CSS-first)", policy: "Latest via pnpm", notes: "@import \"tailwindcss\"; + @theme inline via @tailwindcss/postcss" },
  { layer: "Class Utilities", choice: "clsx + tailwind-merge", policy: "Latest via pnpm", notes: "Always expose cn() in src/lib/cn.ts" },
  { layer: "Motion", choice: "framer-motion", policy: "Latest via pnpm", notes: "Wrap root in <LazyMotion features={domAnimation} strict> + <MotionConfig reducedMotion=\"user\">" },
  { layer: "Smooth Scroll", choice: "lenis (lenis/react)", policy: "Latest via pnpm", notes: "Marketing, agency, and editorial sites synced with Framer Motion" },
  { layer: "Icons", choice: "@hugeicons/react + @hugeicons/core-free-icons", policy: "Latest via pnpm", notes: "Primary icon system via createHugeIcon in src/components/ui/Icons.tsx" },
  { layer: "Theming", choice: "Custom ThemeProvider / next-themes", policy: "Latest via pnpm", notes: ".dark default, atomic 1-frame swap or GPU View Transition ripple" },
  { layer: "Client State", choice: "React Context or zustand", policy: "Latest via pnpm", notes: "Context for lightweight UI; zustand for complex stores" },
  { layer: "Validation", choice: "zod", policy: "Latest via pnpm", notes: "Single source of truth for runtime validation & inferred TS types" },
  { layer: "Testing", choice: "vitest + @testing-library/react + @playwright/test", policy: "Latest via pnpm", notes: "Unit/integration with Vitest, E2E with Playwright" },
];

export const BACKEND_MATRIX_ROWS = [
  {
    type: "Standard Full-Stack SaaS / Storefront (Default)",
    stack: "Next.js Route Handlers + Server Actions + Neon Postgres + Prisma + Upstash Redis + S3 / Blob",
    packages: "@prisma/client, @prisma/adapter-neon, @neondatabase/serverless, @upstash/redis, @upstash/ratelimit, @vercel/blob",
  },
  {
    type: "Lightweight Edge / SQL-First Next.js App",
    stack: "Next.js Route Handlers + Neon Postgres + Drizzle ORM + Upstash Redis",
    packages: "drizzle-orm, drizzle-kit, @neondatabase/serverless, @upstash/redis",
  },
  {
    type: "Authentication (OAuth + Credentials)",
    stack: "Auth.js + Prisma Adapter",
    packages: "next-auth, @auth/prisma-adapter",
  },
  {
    type: "Authentication (Lean Zero-Bloat)",
    stack: "Custom HttpOnly, Secure, SameSite=Strict HMAC-signed cookie sessions",
    packages: "node:crypto, bcryptjs",
  },
];

export const EXCLUSIONS = [
  { title: "No npm or yarn", desc: "Strictly pnpm everywhere with committed pnpm-lock.yaml." },
  { title: "No MongoDB / MERN", desc: "Default to PostgreSQL (Neon serverless or Postgres in Docker)." },
  { title: "No tailwind.config.js", desc: "Strictly Tailwind v4 CSS-first @theme inline inside globals.css." },
  { title: "No middleware.ts", desc: "Strictly src/proxy.ts exporting export async function proxy(request: NextRequest)." },
  { title: "No legacy hugeicons-react", desc: "Always use @hugeicons/react + @hugeicons/core-free-icons." },
  { title: "No Pages Router (pages/)", desc: "Strictly Next.js App Router inside src/app/." },
  { title: "No heavy UI kits", desc: "Skip MUI, Chakra, Ant Design, Bootstrap — build lean bespoke primitives." },
  { title: "No fake / hardcoded values", desc: "Zero mocked telemetry, Math.random() metrics, or static placeholder years." },
];

export const FOLDER_TREE = `project-root/
├── prisma/
│   ├── schema.prisma              # Postgres schema (snake_case @@map / @map)
│   ├── migrations/
│   └── seed.ts                    # Run via \`pnpm db:seed\` (tsx)
├── public/
│   └── fonts/                     # Optional local woff2 fonts (e.g., LINE Seed Sans)
├── src/
│   ├── proxy.ts                   # Next.js edge interceptor (CSRF, auth, rate limit)
│   ├── app/
│   │   ├── globals.css            # Tailwind v4 @import + @theme inline + tokens
│   │   ├── layout.tsx             # Root RSC layout, fonts, Metadata, Viewport, Providers
│   │   ├── page.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── not-found.tsx
│   │   ├── manifest.ts
│   │   ├── robots.ts
│   │   ├── sitemap.ts
│   │   ├── icon.svg
│   │   ├── actions/               # Server Actions grouped by domain
│   │   └── api/<resource>/route.ts
│   ├── components/
│   │   ├── providers.tsx          # Client providers (Theme, Motion, Toast, Tooltip)
│   │   ├── layout/                # Navbar.tsx, Footer.tsx
│   │   ├── ui/                    # Lean primitives: Icons, Magnetic, Toast, CodePanel
│   │   └── <feature>/             # Feature-scoped components (*Client.tsx for leaves)
│   ├── hooks/                     # Custom hooks (useScrollLock.ts, usePageVisible.ts)
│   ├── lib/                       # Server-only clients & pure helpers (prisma, redis, cn)
│   └── types/                     # Shared TS interfaces
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── postcss.config.mjs
└── tsconfig.json`;

export const NAMING_ROWS = [
  { artifact: "React Components", convention: "PascalCase.tsx", example: "Navbar.tsx, CodePanel.tsx" },
  { artifact: "Client Leaf Wrappers", convention: "PascalCase + Client.tsx", example: "ProductDetailClient.tsx" },
  { artifact: "Custom Hooks", convention: "camelCase.ts prefixed with use", example: "useScrollLock.ts, usePageVisible.ts" },
  { artifact: "Lib / Utility", convention: "camelCase.ts", example: "prisma.ts, rateLimit.ts, cn.ts" },
  { artifact: "Routes & API Paths", convention: "kebab-case", example: "src/app/sign-in/page.tsx" },
  { artifact: "TS Types / Interfaces", convention: "PascalCase", example: "OrderPayload, RateLimitResult" },
  { artifact: "Zod Schemas", convention: "camelCase + Schema", example: "checkoutOrderSchema" },
  { artifact: "DB Tables & Columns", convention: "snake_case (@@map / @map)", example: "product_variants, price_piastres" },
  { artifact: "Environment Variables", convention: "SCREAMING_SNAKE_CASE", example: "DATABASE_URL, NEXT_PUBLIC_SITE_URL" },
];

export const GLOBALS_CSS_SNIPPET = `@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));
@custom-variant light (&:where(.light, .light *));

:root,
.dark {
  color-scheme: dark;
  --background: #000000;          /* Obsidian editorial variant: #09090b */
  --foreground: #fafafa;
  --surface-1: #0a0a0a;
  --surface-2: #141414;
  --surface-3: #1c1f27;
  --surface-active: #232732;
  --text-secondary: #a1a1aa;
  --muted: #8e8e93;
  --border: #1f1f1f;
  --border-subtle: #141414;
  --accent: #ffffff;
  --accent-foreground: #000000;
  --success: #22c55e;
  --warning: #facc15;
  --danger: #ff3b5c;
  --border-hover: #2e2e34;
  --elevation-shadow:
    0 12px 32px -8px rgba(0, 0, 0, 0.58),
    0 4px 12px -2px rgba(0, 0, 0, 0.36);
  --scrim: rgba(0, 0, 0, 0.62);
}

.light {
  color-scheme: light;
  --background: #ffffff;
  --foreground: #0b0d12;
  --surface-1: #f5f6f8;
  --surface-2: #ebedf2;
  --surface-3: #e1e4ec;
  --surface-active: #d7dbe6;
  --text-secondary: #4e5666;
  --muted: #71717a;
  --border: rgba(11, 13, 18, 0.08);
  --border-subtle: rgba(9, 9, 11, 0.09);
  --accent: #09090b;
  --accent-foreground: #ffffff;
  --success: #16a34a;
  --warning: #b45309;
  --danger: #e11d48;
  --border-hover: rgba(11, 13, 18, 0.18);
  --elevation-shadow:
    0 12px 28px -8px rgba(11, 13, 18, 0.12),
    0 3px 10px -2px rgba(11, 13, 18, 0.06);
  --scrim: rgba(11, 13, 18, 0.45);
}`;

export const FONT_TABS: CodeTab[] = [
  {
    id: "font-google",
    label: "Google Fonts",
    code: `import { Google_Sans, JetBrains_Mono } from "next/font/google";

const googleSans = Google_Sans({
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-google-sans",
  display: "block",
  adjustFontFallback: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});`,
  },
  {
    id: "font-local",
    label: "LINE Seed",
    code: `import localFont from "next/font/local";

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
});`,
  },
];

export const RESPONSIVE_TABS: CodeTab[] = [
  {
    id: "resp-type",
    label: "Fluid clamp()",
    code: `.type-h1 {
  font-size: clamp(2.125rem, 4.5vw + 1rem, 4.5rem); /* 34px -> 72px */
  line-height: 1.05;
  letter-spacing: -0.04em;
  max-width: 20ch;
}
.type-h2 {
  font-size: clamp(1.625rem, 3vw + 0.75rem, 3rem);   /* 26px -> 48px */
  line-height: 1.15;
  letter-spacing: -0.03em;
  max-width: 24ch;
}
.type-h3 {
  font-size: clamp(1.25rem, 1.5vw + 0.85rem, 1.75rem); /* 20px -> 28px */
  line-height: 1.25;
}
.type-body {
  font-size: clamp(1rem, 0.35vw + 0.92rem, 1.125rem); /* 16px min -> 18px */
  line-height: 1.6;
  max-width: 65ch;
}
.type-caption {
  font-family: var(--font-mono);
  font-size: clamp(0.75rem, 0.2vw + 0.7rem, 0.875rem); /* 12px -> 14px */
  font-variant-numeric: tabular-nums;
}`,
  },
  {
    id: "resp-grids",
    label: "Containers & Grids",
    code: `/* Containers: px-4 -> md:px-6 -> lg:px-8 */
App / Dashboard:   mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8
Storefront / Tool: mx-auto w-full max-w-6xl px-4 md:px-6 lg:px-8
Reading / Legal:   mx-auto w-full max-w-5xl px-4 md:px-6 lg:px-8
Auth / Login Card: mx-auto w-full max-w-[400px]

/* Vertical rhythm */
Section padding:   py-10 md:py-16 lg:py-20
Section spacing:   space-y-8 md:space-y-12 lg:space-y-16

/* Grid collapsing */
2-col: grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6
3-col: grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6
4-col: grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6
Split: grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12`,
  },
  {
    id: "resp-harden",
    label: "Mobile CSS",
    code: `:root {
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
}
*, *::before, *::after { -webkit-tap-highlight-color: transparent; }
button, a, [role="button"], label { touch-action: manipulation; }
html, body { overflow-x: clip; max-width: 100%; }
img, video, picture, canvas { max-width: 100%; height: auto; }
@media screen and (max-width: 767px) {
  input, select, textarea { font-size: 16px !important; }
}
/* Logical RTL mirroring: pl->ps, pr->pe, ml->ms, mr->me, left->start, right->end */`,
  },
];

export const SECTION6_TABS: CodeTab[] = [
  {
    id: "s6-prisma",
    label: "Prisma",
    code: `// prisma.config.ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});

// src/lib/prisma.ts (HMR-safe server-only singleton)
import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaUrl: string | undefined;
};

function getOrCreatePrisma(): PrismaClient {
  const currentUrl = process.env.DATABASE_URL ?? "";
  if (globalForPrisma.prisma && globalForPrisma.prismaUrl === currentUrl) {
    return globalForPrisma.prisma;
  }
  const adapter = new PrismaNeon({ connectionString: currentUrl });
  const client = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaUrl = currentUrl;
  }
  return client;
}

export const prisma: PrismaClient = getOrCreatePrisma();`,
  },
  {
    id: "s6-validation",
    label: "Validation",
    code: `// Next.js Route Handlers (src/lib/validation.ts)
import { NextResponse } from "next/server";

export function jsonResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}`,
  },
  {
    id: "s6-security",
    label: "Security",
    code: `import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;`,
  },
  {
    id: "s6-deploy",
    label: "Deploy",
    code: `# Generate 32-byte cryptographically random secret
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

# Next.js src/proxy.ts
#   Centralize CSRF Origin checks on /api/*, auth/session redirects,
#   and edge rate limiting (always bypass SSE/WebSocket streams).

# .env.example Grouping Order
#   1. Site URL (NEXT_PUBLIC_SITE_URL)
#   2. Neon Postgres (DATABASE_URL, DATABASE_URL_UNPOOLED / DIRECT_URL)
#   3. Upstash Redis (UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN)
#   4. Object Storage S3 / Blob credentials
#   5. Auth & session secrets`,
  },
];

export const PREFLIGHT_ITEMS = [
  {
    id: 1,
    title: "1. Initialize with pnpm & latest versions",
    desc: "Install every dependency with pnpm add <pkg>@latest, commit pnpm-lock.yaml, and add standard scripts (dev, build, start, lint, typecheck).",
  },
  {
    id: 2,
    title: "2. Configure strict TypeScript",
    desc: 'Enable "strict": true, "isolatedModules": true, and "@/*": ["./src/*"].',
  },
  {
    id: 3,
    title: "3. Establish folder architecture",
    desc: "Use src/ App Router layout for Next.js. Never create pages/ or middleware.ts.",
  },
  {
    id: 4,
    title: "4. Wire Tailwind v4 CSS-first tokens",
    desc: 'Add @import "tailwindcss";, @custom-variant dark, @theme inline, pure dark/light tokens, solid elevation tokens, and mobile hygiene. No tailwind.config.js.',
  },
  {
    id: 5,
    title: "5. Load fonts properly",
    desc: "Configure Google_Sans (latin + arabic, wired into --font-sans & input inheritance), local LINE Seed Sans, and JetBrains_Mono in layout.tsx.",
  },
  {
    id: 6,
    title: "6. Set up Hugeicons wrapper",
    desc: "Install latest @hugeicons/react and @hugeicons/core-free-icons; create createHugeIcon in src/components/ui/Icons.tsx.",
  },
  {
    id: 7,
    title: "7. Mount root providers",
    desc: 'Wrap in LazyMotion (domAnimation, strict) + MotionConfig + atomic/GPU ThemeProvider + ToastProvider.',
  },
  {
    id: 8,
    title: "8. Wire data & cache singletons",
    desc: 'Add import "server-only"; to src/lib/prisma.ts (PrismaNeon) and prisma.config.ts; add Upstash Redis cache-aside & HMAC rate limiter.',
  },
  {
    id: 9,
    title: "9. Add security baseline",
    desc: "Configure security headers + poweredByHeader: false + X-Robots-Tag in next.config.ts; create src/proxy.ts.",
  },
  {
    id: 10,
    title: "10. Create .env.example & .gitignore",
    desc: "Document every env var with placeholders, never expose secrets via NEXT_PUBLIC_, ignore .env* except .env.example.",
  },
  {
    id: 11,
    title: "11. Add app shell & SEO files",
    desc: "Export Metadata & Viewport in layout.tsx, plus error.tsx, global-error.tsx, not-found.tsx, loading.tsx, robots.ts, sitemap.ts, manifest.ts.",
  },
  {
    id: 12,
    title: "12. Verify real data, responsiveness & checks",
    desc: "Confirm zero fake values, pass QA at 375×812, 768×1024, 1280×720, 1440×900, then run pnpm typecheck, pnpm lint, and pnpm build.",
  },
];


export const SECTION8_SEO_TABS: CodeTab[] = [
  {
    id: "seo-metadata",
    label: "layout.tsx",
    code: `import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "App Name", template: "%s | App Name" },
  description: "Concise 140–160 char description with clear value proposition.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "App Name",
    title: "App Name",
    description: "Concise social sharing description.",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};`,
  },
  {
    id: "seo-crawl",
    label: "robots & sitemap",
    code: `// src/app/robots.ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: \`\${SITE_URL}/sitemap.xml\`,
  };
}

// src/app/sitemap.ts
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}`,
  },
  {
    id: "seo-manifest",
    label: "manifest.ts",
    code: `import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "App Name",
    short_name: "App",
    description: "Production Next.js App Router web application.",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}`,
  },
  {
    id: "seo-jsonld",
    label: "JSON-LD",
    code: `const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "App Name",
  url: SITE_URL,
};

// Render inside Server Component (escape "<" to prevent script breakout)
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify(jsonLd).replace(/</g, "\\\\u003c"),
  }}
/>`,
  },
];
