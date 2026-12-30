# blueprint.md

> **Canonical Engineering, Architecture & UI/UX Specification**
> Synthesized from active repositories in `C:\Dev` (prioritizing latest standards).
> Drop this file into the root of any new repository so any AI coding agent follows these exact conventions verbatim—zero re-explanation required.

---

## 1. Identity & Engineering Mindset

### Core Engineering Standards
- **Strict TypeScript everywhere.** Zero implicit `any`, zero unchecked nulls, zero swallowed errors. Use Zod for runtime validation at every external boundary (API payloads, forms, query strings, env vars).
- **Zero hardcoded or fake values.** Never ship mocked telemetry, `Math.random()` metrics, static placeholder counters, or hardcoded years/totals in runtime UI. Every displayed value must come from real data, real APIs, or real browser/server measurements.
- **Server-first, lean client.** Default to React Server Components in Next.js App Router. Push `"use client"` strictly to interactive leaf components (`*Client.tsx`, forms, modals, providers).
- **Clean modular separation.** Keep routes thin, isolate business/domain logic in `src/lib/`, and keep database/cache/auth clients strictly server-only (`import "server-only";`).
- **Zero unnecessary bloat.** Do not install heavy UI suites, redundant state libraries, or wrapper frameworks when lean Tailwind v4 + native Web APIs + small bespoke primitives suffice.
- **GPU-composited 60/120fps motion.** Animate only `transform` (`translate3d`, `scale`, `rotate`), `opacity`, and View Transition `clip-path`. Respect `prefers-reduced-motion` everywhere.
- **Production-ready from commit 1.** Ship baseline security headers, same-origin CSRF checks, rate limiting, structured error shapes, full OpenGraph/SEO metadata, and `.env.example` during initial scaffolding.
- **High-contrast minimalist visual craft.** Borderless tonal surface hierarchy, pure `#000000` dark-mode-first surfaces with `#FFFFFF` light-mode parity, razor-sharp typography, and crisp solid matte surfaces.

### Package Manager & Latest-Version Policy
- **Strictly `pnpm` (latest stable).** Never use `npm` or `yarn`. Commit `pnpm-lock.yaml` (and `pnpm-workspace.yaml` for monorepos / Next.js workspaces).
- **Always install the latest stable dependency versions.** Never copy stale or hardcoded version numbers from old projects or training memory. Whenever initializing a project or adding packages, install using `@latest`:
  ```bash
  pnpm add <package>@latest
  pnpm add -D <package>@latest
  ```
- **Runtime:** Latest LTS Node.js (and `node:lts-alpine` / current stable Alpine image in Docker).

### Standard `package.json` Scripts

**Next.js App Router + Prisma Full-Stack App:**
```json
{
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
}
```

### TypeScript Configuration Baseline

**Next.js App Router (`tsconfig.json`):**
```json
{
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
}
```

### Git & Release Hygiene
- Use Conventional Commits: `feat(scope): ...`, `fix(scope): ...`, `perf(scope): ...`, `chore(scope): ...`, `docs(scope): ...`.
- Never commit `.env`, `.env.local`, `.env.production`, or credentials. Always ship a commented `.env.example`.
- Bump versions and update changelogs only on release commits/pushes, never on intermediate edits.

---

## 2. Core Tech Stack & When to Use What

> **Dependency Rule:** Do not pin hardcoded version numbers in templates. Always resolve and install the **latest stable versions** via `pnpm add <pkg>@latest` and `pnpm add -D <pkg>@latest`.

### Frontend Stack (Default for Every Web App)
| Layer | Standard Choice | Install Policy | Notes |
| --- | --- | --- | --- |
| Framework | `next` (App Router) | Latest via `pnpm` | Enable `cacheComponents: true` & `partialPrefetching: true` on cached server apps |
| UI Runtime | `react` / `react-dom` | Latest via `pnpm` | React Server Components first |
| Language | `typescript` | Latest via `pnpm` | `strict: true`, `@/*` -> `./src/*` |
| Styling | `tailwindcss` (v4 CSS-first) | Latest via `pnpm` | `@import "tailwindcss";` + `@theme inline` via `@tailwindcss/postcss` or `@tailwindcss/turbopack` |
| Class Utilities | `clsx` + `tailwind-merge` | Latest via `pnpm` | Always expose `cn()` in `src/lib/cn.ts` |
| Motion | `framer-motion` | Latest via `pnpm` | Wrap root in `<LazyMotion features={domAnimation} strict>` + `<MotionConfig reducedMotion="user">` |
| Smooth Scroll | `lenis` (`lenis/react`) | Latest via `pnpm` | Use on marketing, agency, portfolio, and editorial sites; sync with Framer Motion `frame.update` |
| Icons | `@hugeicons/react` + `@hugeicons/core-free-icons` | Latest via `pnpm` | Primary icon system; wrap via `createHugeIcon` in `src/components/ui/Icons.tsx` |
| Theming | `next-themes` or custom class `ThemeProvider` | Latest via `pnpm` | `.dark` default, atomic 1-frame swap or GPU View Transition ripple |
| Client State | React Context or `zustand` | Latest via `pnpm` | Context for lightweight UI (`Toast`, `Locale`, `Cart`); `zustand` for complex stores |
| Validation | `zod` | Latest via `pnpm` | Single source of truth for runtime validation & inferred TS types |
| Virtualization | `@tanstack/react-virtual` | Latest via `pnpm` | Required for high-volume chat feeds or long lists |
| Testing | `vitest` + `@testing-library/react` + `@playwright/test` | Latest via `pnpm` | Unit/integration with Vitest, E2E with Playwright |

### Backend & Data Layer Decision Matrix
| Project Type | Stack | Key Packages (Install `@latest`) |
| --- | --- | --- |
| **Standard Full-Stack SaaS / Storefront / Dashboard** *(Default)* | Next.js Route Handlers + Server Actions + **Neon Postgres** + **Prisma** + **Upstash Redis** + **S3 / Blob** | `@prisma/client`, `@prisma/adapter-neon`, `@neondatabase/serverless`, `@upstash/redis`, `@upstash/ratelimit`, `@aws-sdk/client-s3` or `@vercel/blob` |
| **Lightweight Edge / SQL-First Next.js App** | Next.js Route Handlers + **Neon Postgres** + **Drizzle ORM** + **Upstash Redis** | `drizzle-orm`, `drizzle-kit`, `@neondatabase/serverless`, `@upstash/redis` |
| **Authentication (OAuth + Credentials)** | **Auth.js** + Prisma Adapter | `next-auth`, `@auth/prisma-adapter` |
| **Authentication (Lean Zero-Bloat)** | Custom `HttpOnly`, `Secure`, `SameSite=Strict` HMAC-signed cookie sessions + PBKDF2-SHA256 / bcryptjs | `node:crypto`, `bcryptjs` |

### Explicit Exclusions (Do NOT Use Unless Explicitly Requested)
- **No `npm` or `yarn`** — strictly `pnpm`.
- **No MongoDB / Mongoose / MERN stack** — default to PostgreSQL (Neon serverless or Postgres in Docker).
- **No `tailwind.config.js` / `tailwind.config.ts`** — strictly Tailwind v4 CSS-first `@theme inline`.
- **No `middleware.ts` in modern Next.js** — strictly `src/proxy.ts` exporting `export async function proxy(request: NextRequest)`.
- **No legacy `hugeicons-react` package** — always use `@hugeicons/react` + `@hugeicons/core-free-icons`.
- **No Pages Router (`pages/`)** — strictly App Router (`src/app/`).
- **No unrequested heavy UI kits** (MUI, Chakra UI, Ant Design, Bootstrap) — build lean bespoke primitives in `src/components/ui/` with Tailwind v4.
- **No `NEXT_PUBLIC_` prefix on secrets** — ever.
- **No fake / hardcoded runtime metrics or placeholder telemetry** — use real data only.

---

## 3. Standard Folder Architecture

### Next.js App Router Full-Stack Template (`src/`)
```text
project-root/
├── prisma/
│   ├── schema.prisma              # Postgres schema (snake_case @@map / @map)
│   ├── migrations/
│   └── seed.ts                    # Run via `pnpm db:seed` (tsx)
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
│   │   ├── opengraph-image.tsx
│   │   ├── twitter-image.tsx
│   │   ├── icon.svg
│   │   ├── actions/               # Server Actions grouped by domain
│   │   │   └── <domain>.ts
│   │   ├── api/
│   │   │   └── <resource>/
│   │   │       └── route.ts
│   │   └── <route-kebab-case>/
│   │       ├── page.tsx
│   │       └── loading.tsx
│   ├── components/
│   │   ├── providers.tsx          # Client providers (Theme, Motion, Auth, Locale, Toast)
│   │   ├── layout/                # Navbar.tsx, Footer.tsx, ThemeToggle.tsx
│   │   ├── ui/                    # Lean primitives: Button, Input, Modal, Card, Badge,
│   │   │                          #   Dropdown, Skeleton, Toast, Icons.tsx
│   │   └── <feature>/             # Feature-scoped components (*Client.tsx for leaves)
│   ├── hooks/                     # Custom hooks (useScrollLock.ts, usePageVisible.ts)
│   ├── lib/                       # Server-only clients & pure helpers
│   │   ├── prisma.ts              # server-only Prisma + PrismaNeon singleton
│   │   ├── redis.ts               # Upstash Redis cache-aside & HMAC rate limiter
│   │   ├── auth.ts                # Session / auth helpers
│   │   ├── cn.ts                  # clsx + tailwind-merge
│   │   ├── constants.ts
│   │   ├── storage.ts             # Neon Object Storage / S3 or Vercel Blob
│   │   ├── validation.ts          # Or validation/<domain>.ts (Zod schemas + jsonResponse)
│   │   ├── i18n.ts                # When bilingual EN/AR
│   │   └── security/
│   │       ├── password.ts
│   │       └── rate-limit.ts
│   ├── locales/                   # When bilingual: en.json, ar.json, index.ts
│   ├── stores/                    # Optional Zustand stores (ui-store.ts, settings-store.ts)
│   └── types/                     # Shared TS interfaces & next-auth.d.ts
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── postcss.config.mjs             # Only if using @tailwindcss/postcss
├── prisma.config.ts
└── tsconfig.json
```

### Naming Conventions
| Artifact | Convention | Example |
| --- | --- | --- |
| React Components | `PascalCase.tsx` | `ProductCard.tsx`, `ThemeToggle.tsx`, `NavbarShell.tsx` |
| Client Leaf Wrappers | `PascalCase` + `Client.tsx` | `ProductDetailClient.tsx`, `SearchPageClient.tsx` |
| Custom Hooks | `camelCase.ts` prefixed with `use` | `useScrollLock.ts`, `usePageVisible.ts` |
| Lib / Service / Utility | `camelCase.ts` | `prisma.ts`, `rateLimit.ts`, `validation.ts` |
| Next.js Routes & API Paths | `kebab-case` | `src/app/sign-in/page.tsx`, `/api/auth/change-password/route.ts` |
| TS Types / Interfaces | `PascalCase` | `OrderPayload`, `RateLimitResult` |
| Zod Schemas | `camelCase` + `Schema` suffix | `checkoutOrderSchema`, `updateProfileSchema` |
| Database Tables & Columns | `snake_case` (mapped in Prisma via `@@map` / `@map`) | `product_variants`, `price_piastres`, `created_at` |
| Environment Variables | `SCREAMING_SNAKE_CASE` | `DATABASE_URL`, `UPSTASH_REDIS_REST_URL`, `NEXT_PUBLIC_SITE_URL` |

---

## 4. UI/UX Design System & Visual Identity

### Color System — High-Contrast Minimalist (Pure `#000000` Dark Default + `#FFFFFF` Light Parity)

Put this directly in `src/app/globals.css` (Tailwind v4 CSS-first — no `tailwind.config.js`):

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));
@custom-variant light (&:where(.light, .light *));

:root,
.dark {
  color-scheme: dark;

  /* Pure canvas & borderless tonal surface hierarchy */
  --background: #000000;          /* Obsidian editorial variant: #09090b */
  --foreground: #fafafa;          /* Crisp high-contrast ink (#f5f7fa alt) */
  --surface-1: #0a0a0a;           /* Card / panel level 1 (#0c0d10 alt) */
  --surface-2: #141414;           /* Elevated surface (#14161b alt) */
  --surface-3: #1c1f27;           /* Hover / nested control surface */
  --surface-active: #232732;

  /* Typography inks */
  --text-secondary: #a1a1aa;      /* #9ba3b2 alt */
  --muted: #8e8e93;               /* #71717a / #646d7e alt */

  /* Hairline borders */
  --border: #1f1f1f;              /* Translucent: rgba(255, 255, 255, 0.085) */
  --border-subtle: #141414;       /* Translucent: rgba(255, 255, 255, 0.07) */

  /* Default monochrome accent */
  --accent: #ffffff;
  --accent-foreground: #000000;

  /* Semantic status */
  --success: #22c55e;
  --warning: #facc15;
  --warning-soft: rgba(250, 204, 21, 0.14);
  --danger: #ff3b5c;
  --danger-soft: rgba(255, 59, 92, 0.14);

  /* Solid matte elevation & hover borders */
  --border-hover: #2e2e34;
  --elevation-shadow:
    0 12px 32px -8px rgba(0, 0, 0, 0.58),
    0 4px 12px -2px rgba(0, 0, 0, 0.36);

  /* Modal scrim (pure solid tint) */
  --scrim: rgba(0, 0, 0, 0.62);

  /* Scrollbars */
  --scrollbar-track: transparent;
  --scrollbar-thumb: rgba(255, 255, 255, 0.16);
  --scrollbar-thumb-hover: rgba(255, 255, 255, 0.34);
  --scrollbar-thumb-active: rgba(255, 255, 255, 0.54);

  /* Radii scale */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-bento: 28px;
  --radius-full: 9999px;
}

.light {
  color-scheme: light;

  /* Pure canvas & tonal surfaces (warm off-white alts: #FAF9F6 / #F8F7F4 / #FEFFFC) */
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
  --warning-soft: rgba(180, 83, 9, 0.12);
  --danger: #e11d48;
  --danger-soft: rgba(225, 29, 72, 0.11);

  /* Solid matte elevation & hover borders (Light) */
  --border-hover: rgba(11, 13, 18, 0.18);
  --elevation-shadow:
    0 12px 28px -8px rgba(11, 13, 18, 0.12),
    0 3px 10px -2px rgba(11, 13, 18, 0.06);

  --scrim: rgba(11, 13, 18, 0.45);
  --scrollbar-track: transparent;
  --scrollbar-thumb: rgba(11, 13, 18, 0.16);
  --scrollbar-thumb-hover: rgba(11, 13, 18, 0.34);
  --scrollbar-thumb-active: rgba(11, 13, 18, 0.54);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-surface: var(--surface-1);
  --color-surface-elevated: var(--surface-2);
  --color-border: var(--border);
  --color-border-subtle: var(--border-subtle);
  --color-muted: var(--muted);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-danger: var(--danger);
  --font-sans: var(--font-sans), var(--font-arabic), system-ui, -apple-system, sans-serif;
  --font-mono: var(--font-mono), ui-monospace, SFMono-Regular, monospace;
}
```

#### Secondary Brand Theme — Brand Crimson (`#dc2626`)
Official secondary theme (2nd in the list), sourced from `hosnie`, `abdohosnie`, `qr-generator`, `video-ctrl-f`, and `zerohop`. Activate with `data-accent="crimson"` on `<html>`:

```css
/* Secondary Brand Theme — Dark (Obsidian + Brand Crimson) */
html[data-accent="crimson"] {
  --background: #09090b;
  --foreground: #f4f4f5;
  --surface-1: #0d0d10;
  --surface-2: #131317;
  --surface-3: #1c1c22;
  --surface-active: #27272a;
  --border: #27272a;
  --border-subtle: #18181b;
  --accent: #dc2626;
  --accent-foreground: #ffffff;
  --accent-soft: rgba(220, 38, 38, 0.14);
  --border-hover: #3f3f46;
  --code-bg: #0c0c0f;
}

/* Secondary Brand Theme — Light (Warm Editorial + Brand Crimson) */
html.light[data-accent="crimson"] {
  --background: #faf9f6;
  --foreground: #09090b;
  --surface-1: #f4f2ed;
  --surface-2: #eae7e0;
  --surface-3: #dfdbd2;
  --surface-active: #d4cfc4;
  --border: #e2dfd8;
  --border-subtle: #ece9e2;
  --accent: #dc2626;
  --accent-foreground: #ffffff;
  --accent-soft: rgba(220, 38, 38, 0.11);
  --border-hover: #cfc9be;
  --code-bg: #f1efe9;
}
```

**Brand Theme & Per-Product Accent List:**
| # | Theme / Accent | Hex | Soft Tint | Observed In |
| --- | --- | --- | --- | --- |
| 1 | **Monochrome (Primary Default)** | `#ffffff` (dark) / `#09090b` (light) | `rgba(255, 255, 255, 0.08)` | `checkpoint` |
| 2 | **Brand Crimson (Secondary Theme)** | `#dc2626` | `rgba(220, 38, 38, 0.14)` dark / `0.11` light | `hosnie`, `abdohosnie`, `qr-generator`, `video-ctrl-f`, `zerohop` |
| 3 | Scarab Gold | `#d4af37` (hover `#e6c24a`) | `rgba(212, 175, 55, 0.15)` | `scarabix` |
| 4 | Electric Lime | `#D0FF00` (hover `#BCE600`) | `rgba(208, 255, 0, 0.4)` | `flagcal` |
| 5 | Brand Cobalt | `#1748e8` (navy `#081636`, cyan `#7de5f4`, yellow `#ffd331`) | — | `sticky-ticky-store` |

**Atomic Theme Switching (Zero Stagger / Lag):**
- **Option 1 (1-frame instant swap):** Add `html.theme-switching` with `transition: none !important;` on `*`, swap `.dark`/`.light`, force style flush via `void window.getComputedStyle(root).color;`, remove class in `requestAnimationFrame`.
- **Option 2 (GPU View Transition):** Call `document.startViewTransition(...)`; on mobile (`< 768px` or coarse pointer) run a `180ms` opacity crossfade on `::view-transition-old/new(root)`; on desktop run a circular clip-path ripple from the click coordinate. Always bypass when `prefers-reduced-motion: reduce`.

### Typography
| Role | Primary Font | Weights | Loading Pattern |
| --- | --- | --- | --- |
| **App UI Sans (Default)** | `Google Sans` | `400`, `500`, `600`, `700` | `next/font/google` (`Google_Sans`, `display: "swap"`, `adjustFontFallback: false`, `--font-sans`) OR local `GoogleSans-Variable.woff2` |
| **Agency / Editorial Display Sans** | `LINE Seed Sans` | `100`, `400`, `700`, `800`, `900` | `next/font/local` from `public/fonts/LINESeedSans_W_{Th,Rg,Bd,XBd,He}.woff2` (`--font-custom`, `display: "swap"`) |
| **Clean Utility Sans** | `Inter` & `Plus Jakarta Sans` | `400`–`800` | `next/font/google` (`--font-sans` / `--font-display`) |
| **Monospace / Telemetry / Counters** | `JetBrains Mono` | `400`, `500`, `600`, `700` | `next/font/google` (`--font-mono`) + always apply `font-variant-numeric: tabular-nums` |
| **Arabic UI Font (Default)** | `Google Sans` | `400`, `500`, `600`, `700` | `next/font/google` (`subsets: ["latin", "arabic"]`, `--font-sans` & `--font-arabic`, `display: "block"`) — unified Latin & Arabic typography |

*Arabic alternatives (optional):* `IBM Plex Sans Arabic`, `Readex Pro`.

**Standard `next/font` Setup (`src/app/layout.tsx`):**
```tsx
import { Google_Sans, JetBrains_Mono } from "next/font/google";

const googleSans = Google_Sans({
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "block",
  adjustFontFallback: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});
```

- Always load `Google_Sans` with `subsets: ["latin", "arabic"]` AND set `input, textarea, select, button { font-family: inherit; }` so **every** Arabic glyph anywhere—including `[dir="auto"]` inputs and mixed EN/AR prose—renders in `Google Sans` instead of falling back to OS system fonts.
- Display headings (Latin only): `letter-spacing: -0.02em` to `-0.05em`.
- Always enable `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;`.
- Always apply `.tabular-nums` (`font-variant-numeric: tabular-nums`) to live counters, timestamps, prices, and metrics.

### Iconography
- **Standard library:** `@hugeicons/react` + `@hugeicons/core-free-icons` (installed `@latest`).
- Wrap imported icons in a thin factory in `src/components/ui/Icons.tsx`:

```tsx
"use client";

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowRight01Icon, SparklesIcon } from "@hugeicons/core-free-icons";

export interface HugeIconProps {
  className?: string;
  size?: number | string;
  strokeWidth?: number;
}

function createHugeIcon(iconData: IconSvgElement, defaultStrokeWidth = 1.8) {
  return function Icon({
    className,
    size = 18,
    strokeWidth = defaultStrokeWidth,
  }: HugeIconProps) {
    return (
      <HugeiconsIcon
        icon={iconData}
        size={size}
        strokeWidth={strokeWidth}
        className={className}
      />
    );
  };
}

export const ArrowRight = createHugeIcon(ArrowRight01Icon);
export const Sparkles = createHugeIcon(SparklesIcon);
```

- **Every UI icon must use Hugeicons** (`@hugeicons/react` + `@hugeicons/core-free-icons`)—including copy/check states, close buttons, steppers, navigation arrows, theme toggles, and status indicators. Never substitute raw Unicode glyphs (`↑`, `✕`, `✓`, `+`, `−`) or mixed icon packs.
- Custom inline SVGs only for brand logos and bespoke marks.
- Prevent ghost dragging: `img, svg, .nav-brand, .nav-link, .footer-link { -webkit-user-drag: none; }` (and add `draggable={false}` / `draggable="false"` on app-chrome & navbar `<Link>` / `<a>` elements so Firefox also blocks accidental link dragging without affecting right-click, middle-click, or keyboard nav).

### Custom UI Component Primitives (`src/components/ui/`)

> **Core Rule:** Never ship raw browser-styled `<select>`, `<input type="checkbox">`, `<input type="radio">`, `<input type="range">`, native number spinners, or native password reveal eyes. Always build lean custom primitives in `src/components/ui/` styled with Tailwind v4 tokens and Hugeicons (`strokeWidth={1.8}`).

| Primitive | Purpose & Required Behavior |
| --- | --- |
| **`Button`** | Variants: `primary`, `secondary`, `ghost`, `danger`, `icon`. Minimum `44×44px` (`min-h-11 min-w-11`) touch target on mobile, tactile `active:scale-[0.97]`. |
| **`Magnetic`** *(Site-Wide Delegated + Opt-In Wrapper)* | Enabled by default via `MagneticProvider` (`localStorage`-persisted toggle + strength slider, `6px` default) using independent CSS `translate` so it never collides with component `transform`. Deferred 2 `rAF`s post-mount to guarantee zero SSR hydration mismatch; auto-disabled on touch/coarse pointers and `prefers-reduced-motion`. |
| **`Dropdown`** | Custom menu (`role="listbox"` / `aria-expanded`), portal-positioned with viewport collision flip, rotating `ArrowDown01Icon`, active `Tick01Icon`, keyboard nav (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`), and rounded bottom sheet on mobile (`< 640px`). |
| **`RadioGroup`** | Both **Segmented Pill** and **Card** variants (`role="radiogroup"`, roving arrow-key nav). Card radio uses an `18px` ring whose `inset` border thickens smoothly inward (`1.5px → 5.5px` over `0.38s var(--ease-expo)`) into a solid accent ring leaving a clean center (no checkbox ticks, no glow halos). |
| **`Checkbox` & `Checklist`** | Accessible `role="checkbox"` with animated Hugeicons `Tick01Icon`, primary/secondary labels, disabled state, and group progress counter (`tabular-nums`). |
| **`Switch`** | Tactile pill toggle (`role="switch"`, `aria-checked`, GPU `translate3d` thumb). |
| **`Slider`** | Pointer-captured track (`role="slider"`, `setPointerCapture`, step snapping, `tabular-nums` readout, Hugeicons `Refresh04Icon` reset, `data-no-transition` during active drag). |
| **`NumberStepper`** | Stripped native spinners, Hugeicons `Remove01Icon` / `Add01Icon`, min/max bounds, `tabular-nums` input. |
| **`PasswordInput`** | Custom `src/components/ui/PasswordInput.tsx`: stripped Edge reveal icon (`::-ms-reveal`), Hugeicons `ViewIcon` / `ViewOffSlashIcon` blur swap, left-to-right per-character blur-decode cipher wave on reveal & reverse right-to-left blur-lock on hide, shared `--pw-fs` (`1rem` mobile / `0.88rem` desktop) to avoid iOS `16px` size jump, `1px` border offset, and `1ch` fixed-width glyph cells for zero horizontal shift. |
| **`Drawer` / Bottom Sheet** | Slide-over panel on desktop (`max-w-md`), rounded-top bottom sheet on mobile (`rounded-t-3xl pb-[max(0.75rem,env(safe-area-inset-bottom))]`), `--scrim` tint (zero nested blur), `html.scroll-locked`, `Escape` close. |
| **`Modal`** | Centered dialog (`rounded-[28px]`), `--scrim` tint (zero nested blur), `html.scroll-locked`, focus restore, `Escape` close. |
| **`Toast`, `Skeleton`, `Tooltip` & `Badge`** | Hoverable stacking solid-matte toast deck positioned **top-right below the navbar** (never covers bottom CTAs, mobile bottom sheets, or menu footers; `3`-card downward peek stack, single `1px solid var(--border)` hairline with zero inset/double borders, hover-to-expand & pause auto-dismiss, `×N` deduplication, floating `Clear all` / alert counter pill, optional timed Undo bar with `scaleX` countdown, **zero toast spam on instant visual toggles** like theme or accent), GPU diagonal `.skeleton-shimmer` (`translate3d(-100%) → translate3d(100%)`), zero native browser `title=""` tooltips — use a minimal solid-matte floating tooltip pill (only on icon-only / unlabeled controls, `top`/`bottom` auto-flip, viewport clamp, clean fade/scale), and semantic status badges. |

**Optional `Magnetic` Wrapper (`src/components/ui/Magnetic.tsx`):**
```tsx
"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/cn";

const MAGNETIC_SPRING = { stiffness: 320, damping: 20, mass: 0.45 };

function supportsMagnetic(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function Magnetic({
  children,
  strength = 5,
  disabled = false,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  disabled?: boolean;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, MAGNETIC_SPRING);
  const springY = useSpring(rawY, MAGNETIC_SPRING);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || strength <= 0 || e.pointerType !== "mouse" || !supportsMagnetic()) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    rawX.set(nx * strength);
    rawY.set(ny * strength);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      style={{ x: springX, y: springY }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}
```

**GPU Skeleton Shimmer (`src/app/globals.css`):**
```css
@keyframes skeleton-shimmer-sweep {
  from { transform: translate3d(-100%, 0, 0); }
  to { transform: translate3d(100%, 0, 0); }
}

.skeleton-shimmer {
  position: relative;
  overflow: hidden;
  background-color: var(--surface-2);
}

.skeleton-shimmer::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translate3d(-100%, 0, 0);
  background: linear-gradient(105deg, transparent 20%, rgba(255, 255, 255, 0.08) 50%, transparent 80%);
  animation: skeleton-shimmer-sweep 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  will-change: transform;
}
```

### Layout, Spacing, Mobile Hygiene & Arabic/English RTL i18n
- **Main Container:** `mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-4 sm:px-6 sm:py-8 lg:px-8 lg:py-10`.
- **Full-Bleed Shell:** `min-h-dvh overflow-x-clip` (prefer `clip` over `hidden` so `position: sticky` keeps working).
- **Border Radii:** Inputs/tags `6px`, controls/buttons `10px`, cards `16px`, hero/bento tiles `28px`, pills/avatars `9999px`.
- **Mobile-First Viewport:** Always set `width: "device-width"`, `initialScale: 1`, `viewportFit: "cover"`, `interactiveWidget: "resizes-content"`. Enforce `font-size: 16px` on mobile `<input>`, `<select>`, and `<textarea>` to prevent iOS Safari auto-zoom.
- **Native & Mobile UI Hygiene (`globals.css`):**
  - Universal tap highlight removal: `* { -webkit-tap-highlight-color: transparent; }` (prevents blue tap flash on `<label>`, `<summary>`, and touch cards).
  - **Text selection hygiene:** Disable accidental selection on UI chrome (`html { user-select: none; -webkit-user-select: none; }`) and re-enable it strictly where deserved (`input, textarea, code, pre, [contenteditable="true"], .select-text, .selectable-text { user-select: text; -webkit-user-select: text; }`).
  - **Link drag hygiene:** Prevent accidental browser drag ghosts on navbar, pill, and app-chrome links with `-webkit-user-drag: none;` + `draggable="false"` (`draggable={false}` in JSX). Keep native dragging only on content/external links where dragging into a tab bar is useful.
  - Never apply `display: flex` directly to headings or `<summary>` elements containing mixed text + inline `<code>`—wrap text in a single `<span>` so inline tokens wrap naturally.
  - Keep short inline `<code>` tokens `white-space: nowrap;` so identifiers never split mid-word.
  - Transform wide data tables into clean stacked key-value cards on small screens (`< 768px`) instead of forcing cramped horizontal clipping.
  - Copy buttons MUST provide direct inline feedback (switching their own label to `✓ Copied` for ~1.8s) in addition to any toast notification.
  - Strip native number input spinners (`::-webkit-inner-spin-button`, `::-webkit-outer-spin-button`, `appearance: textfield`).
  - Strip native search cancel buttons (`::-webkit-search-cancel-button`).
  - Hide duplicate Edge password reveal icon (`input::-ms-reveal, input::-ms-clear { display: none; }`).
  - Scrollbars: use universal clean floating-pill custom scrollbars everywhere (`*::-webkit-scrollbar` with `background-clip: content-box` and transparent border padding — `10px` root / `8px` inner hit targets, `scrollbar-gutter: stable`, zero scrollbar buttons/corners/resizers, scroll-active highlight via `html.is-scrolling`, `overscroll-behavior: contain` on inner containers, and a scoped `@supports not selector(::-webkit-scrollbar)` Firefox `scrollbar-width: thin` fallback so Chromium never disables `::-webkit-scrollbar`).
  - Lock background scroll via `html.scroll-locked` + `useScrollLock` hook when modals/drawers open.
  - Optimize long rails/lists with `content-visibility: auto; contain-intrinsic-size: auto 160px;` (or `320px`).

**Bilingual EN/AR & RTL Rules:**
- Sync `document.documentElement.lang` (`"en" | "ar"`) and `document.documentElement.dir` (`"ltr" | "rtl"`) via `useSyncExternalStore` inside `LocaleProvider`.
- Always use Tailwind logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`).
- Use `[dir="auto"] { unicode-bidi: plaintext; }` on user-generated mixed-script text.
- **Critical Arabic ligature & smooth geometric font protection (never omit):**
```css
input,
textarea,
select,
button {
  font-family: inherit;
}

:lang(en):not([dir="rtl"]):not(.font-arabic) {
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
}

[dir="rtl"],
[lang="ar"],
.font-arabic,
:lang(ar),
[dir="auto"],
[dir="rtl"] *,
[lang="ar"] *,
.font-arabic *,
:lang(ar) * {
  letter-spacing: 0 !important;
}

[dir="rtl"],
[lang="ar"],
.font-arabic,
:lang(ar) {
  font-family: var(--app-font-arabic, var(--font-arabic)), system-ui, -apple-system, sans-serif !important;
  font-feature-settings: normal !important;
  font-variant-ligatures: contextual common-ligatures !important;
}
```

### Motion & Interaction System
- **Root wrapper:** Always wrap app root in `<LazyMotion features={domAnimation} strict>` and `<MotionConfig reducedMotion="user">`.
- **Signature Easing Curves:**
  - Smooth expo-out (primary default): `[0.22, 1, 0.36, 1]` (`duration: 0.18–0.45s`)
  - Snappy micro-interaction (popovers/selects/drawers): `[0.16, 1, 0.3, 1]` (`duration: 0.16–0.34s`)
  - CSS ultra-smooth token: `cubic-bezier(0.23, 1, 0.32, 1)`
- **Directional Numeric Morph:** Updating counters, steppers, and numeric readouts always use `tabular-nums` with a strictly compositor-only directional roll (`±5px` vertical `translate3d`, `opacity 0.25 → 1`, `scale 0.95 → 1` over `200ms` `[0.22, 1, 0.36, 1]` — zero `filter: blur()`). Keep outer badge pills and input borders static (animate only the inner value span), and skip motion on sub-200ms clocks and `prefers-reduced-motion`.
- **Signature Spring Presets:**
  - Crisp UI controls (segmented radios, modals, active pills): `{ type: "spring", stiffness: 420, damping: 32 }` (or `34`)
  - Magnetic / cursor / floating cards: `{ stiffness: 260, damping: 20, mass: 0.4 }` (or `stiffness: 340, damping: 22, mass: 0.35`)
- **GPU Compositor Rules:**
  - Animate strictly `transform` (`translate3d`, `scale`, `rotate`) and `opacity`.
  - Never apply `will-change` globally or permanently to idle elements; promote only actively scrubbing layers (e.g., scroll progress hairlines or mounted skeleton shimmers).
  - Disable transitions on active drag/range/canvas targets (`[role="slider"], input[type="range"], canvas, [data-no-transition] { transition: none !important; }`).

**Unified Lenis + Framer Motion Provider (`src/components/providers/LenisProvider.tsx`):**
*(Use on marketing, portfolio, and editorial sites.)*
```tsx
"use client";

import { ReactLenis, type LenisRef } from "lenis/react";
import { type ReactNode, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { frame, cancelFrame } from "framer-motion";

export function LenisProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const pathname = usePathname();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const instance = lenisRef.current?.lenis;
    const hash = window.location.hash;
    if (!hash) {
      instance?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    } else {
      const target = document.querySelector(hash) as HTMLElement | null;
      if (target) {
        instance ? instance.scrollTo(target, { immediate: true, force: true }) : target.scrollIntoView();
      }
    }
  }, [pathname]);

  useEffect(() => {
    const update = (data: { timestamp: number }) => {
      lenisRef.current?.lenis?.raf(data.timestamp);
    };
    frame.update(update, true);
    return () => cancelFrame(update);
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
      }}
    >
      {children}
    </ReactLenis>
  );
}
```

---

## 5. Responsive Design & Viewport Standards

> **Core Rule:** Every layout must work seamlessly from `360px` phones through `1536px+` monitors. Always write mobile-first (unprefixed classes for `360px–639px`), then progressively enhance upward using `min-width` breakpoints only.

### 1. Breakpoints (Mobile-First Tailwind v4)
Do not override breakpoints in legacy config files. Use Tailwind v4's standard scale consistently across every project:

| Token | Range / Min-Width | Target Devices | Primary Layout Behavior |
| --- | --- | --- | --- |
| *(base)* | `360px–639px` | Mobile portrait | Default styles: `1` column, `px-4`, compact navbar, stacked key-value tables, bottom sheets |
| `sm` | `>= 640px` (`40rem`) | Large / landscape phones | `2`-column compact grids, relaxed gaps, wider inline controls |
| `md` | `>= 768px` (`48rem`) | Tablet portrait | `md:px-6`, `2`-column splits, full horizontal tables return, expanded header actions |
| `lg` | `>= 1024px` (`64rem`) | Small laptops / tablet landscape | `lg:px-8`, `3`-column or `12`-column desktop grids, full navigation links visible |
| `xl` | `>= 1280px` (`80rem`) | Standard desktop | `max-w-7xl` container reaches full width with balanced side breathing room |
| `2xl` | `>= 1536px` (`96rem`) | Wide / ultrawide monitors | Canvas stays centered; never stretch text measure beyond `max-w-[65ch]` |

### 2. Fluid Typography Scale (`clamp()` + Actual Font Stack)
Paired with **`Google Sans`** (App UI default — Latin + Arabic), **`LINE Seed Sans`** (Editorial/Agency display), and **`JetBrains Mono`** (tabular numbers & telemetry).

Drop these fluid tokens directly into `src/app/globals.css`:

```css
/* Fluid Typography Scale — Mobile-First (360px -> 1536px+) */
.type-h1 {
  font-family: var(--font-sans);
  font-size: clamp(2.125rem, 4.5vw + 1rem, 4.5rem); /* 34px -> 72px */
  line-height: 1.05;
  letter-spacing: -0.04em; /* Latin only; forced 0 in RTL/Arabic */
  font-weight: 700;
  max-width: 20ch;
}

.type-h2 {
  font-family: var(--font-sans);
  font-size: clamp(1.625rem, 3vw + 0.75rem, 3rem); /* 26px -> 48px */
  line-height: 1.15;
  letter-spacing: -0.03em;
  font-weight: 700;
  max-width: 24ch;
}

.type-h3 {
  font-family: var(--font-sans);
  font-size: clamp(1.25rem, 1.5vw + 0.85rem, 1.75rem); /* 20px -> 28px */
  line-height: 1.25;
  letter-spacing: -0.02em;
  font-weight: 600;
}

.type-body {
  font-family: var(--font-sans);
  font-size: clamp(1rem, 0.35vw + 0.92rem, 1.125rem); /* 16px min mobile -> 18px desktop */
  line-height: 1.6;
  max-width: 65ch;
}

.type-caption {
  font-family: var(--font-mono);
  font-size: clamp(0.75rem, 0.2vw + 0.7rem, 0.875rem); /* 12px -> 14px */
  line-height: 1.45;
  font-variant-numeric: tabular-nums;
}

/* Arabic / RTL fluid comfort override */
[dir="rtl"] .type-h1,
[dir="rtl"] .type-h2,
[dir="rtl"] .type-h3,
[lang="ar"] .type-h1,
[lang="ar"] .type-h2,
[lang="ar"] .type-h3 {
  letter-spacing: 0 !important;
  line-height: 1.28;
}

[dir="rtl"] .type-body,
[lang="ar"] .type-body {
  font-family: var(--font-arabic), system-ui, -apple-system, sans-serif !important;
  letter-spacing: 0 !important;
  line-height: 1.7;
}
```

**Copy-Paste Tailwind Equivalents:**
- **H1:** `text-[clamp(2.125rem,4.5vw+1rem,4.5rem)] leading-[1.05] tracking-[-0.04em] font-bold max-w-[20ch]`
- **H2:** `text-[clamp(1.625rem,3vw+0.75rem,3rem)] leading-[1.15] tracking-[-0.03em] font-bold max-w-[24ch]`
- **H3:** `text-[clamp(1.25rem,1.5vw+0.85rem,1.75rem)] leading-[1.25] tracking-[-0.02em] font-semibold`
- **Body:** `text-[clamp(1rem,0.35vw+0.92rem,1.125rem)] leading-[1.6] max-w-[65ch]` *(strict `16px` minimum on mobile)*
- **Caption:** `font-mono tabular-nums text-[clamp(0.75rem,0.2vw+0.7rem,0.875rem)] leading-[1.45]`

### 3. Containers, Spacing Rhythm & Grid Collapsing Rules

**Standard Container Tiers:**
| Context | Copy-Paste Tailwind Class | Max Width |
| --- | --- | --- |
| Full App / Dashboard / Agency Shell | `mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8` | `1280px` |
| Storefront / Tool Workstation Shell | `mx-auto w-full max-w-6xl px-4 md:px-6 lg:px-8` | `1152px` |
| Narrow Reading / Legal / Download Page | `mx-auto w-full max-w-5xl px-4 md:px-6 lg:px-8` | `1024px` |
| Centered Auth / Login Card | `mx-auto w-full max-w-[400px]` *(or `max-w-md`)* | `400px–448px` |
| Long-Form Prose Measure | `max-w-[65ch]` | `~65 chars` |

**Horizontal Padding Scaling:** Always progress `px-4` (`16px`) → `md:px-6` (`24px`) → `lg:px-8` (`32px`).

**Vertical Section Rhythm:**
- Section padding: `py-10 md:py-16 lg:py-20`
- Inter-section vertical stack: `space-y-8 md:space-y-12 lg:space-y-16`
- Card internal padding: `p-4 md:p-6` (bento tiles: `p-5 md:p-7 rounded-[28px]`)

**Grid Collapsing Patterns (Copy-Paste):**
```tsx
{/* 2-Column Split */}
<div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">

{/* 3-Column Bento / Feature Grid */}
<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">

{/* 4-Column Catalog / KPI Grid */}
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">

{/* Asymmetric Product / Workspace Split */}
<div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12">

{/* 12-Column App / Workstation Layout */}
<div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
```
- **Flex / Grid Overflow Guard:** Always add `min-w-0` on flex/grid children containing `truncate`, `overflow-x-auto` code blocks, or scrollable card rails so they shrink properly on narrow screens.

### 4. Mobile Interaction & Hardening Rules

**Next.js `Viewport` Export (`src/app/layout.tsx`):**
```tsx
import type { Viewport } from "next";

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
```

**Production Hardening CSS (`src/app/globals.css`):**
```css
:root {
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
}

/* Zero blue tap flash & crisp touch response */
*,
*::before,
*::after {
  -webkit-tap-highlight-color: transparent;
}

/* Disable accidental text selection on UI chrome; re-enable where deserved */
html {
  user-select: none;
  -webkit-user-select: none;
}

input,
textarea,
code,
pre,
[contenteditable="true"],
.select-text,
.selectable-text {
  user-select: text;
  -webkit-user-select: text;
}

button,
a,
[role="button"],
label {
  touch-action: manipulation;
}

/* Zero horizontal overflow while keeping position: sticky intact */
html,
body {
  overflow-x: clip;
  max-width: 100%;
}

/* Prevent iOS Safari auto-zoom on form focus */
@media screen and (max-width: 767px) {
  input,
  select,
  textarea {
    font-size: 16px !important;
  }
}

/* Responsive media defaults */
img,
video,
picture,
canvas {
  max-width: 100%;
  height: auto;
}
```

**Non-Negotiable Mobile Rules:**
- **Touch targets `>= 44×44px`:** Every clickable button, icon button, close button, toggle, and mobile nav link MUST use at least `min-h-11 min-w-11` (`44px × 44px`).
- **`16px` minimum input font size:** Enforce `text-base` (`16px`) on `<input>`, `<select>`, and `<textarea>` below `768px` so iOS Safari never zooms the viewport on focus.
- **Dynamic viewport units (`dvh`, never `100vh`):** Use `min-h-dvh` for full-height page/hero/app shells and `h-dvh` for fullscreen modals/lightboxes so expanding/collapsing mobile URL bars never clip content or jump layout.
- **Overflow discipline:** Use `overflow-x-clip` (never `overflow-x-hidden` where `position: sticky` is used) on shells/sections. Constrain images/video with `max-w-full` and explicit `aspect-video` / `aspect-square` / `aspect-[4/3]` to prevent CLS. Clamp floating popovers/menus with `max-w-[calc(100vw-2rem)]`.
- **Safe-area insets for notched devices:**
  - Sticky top header: `pt-[max(0.75rem,env(safe-area-inset-top))]`
  - Bottom sheet / mobile nav bar: `pb-[max(0.75rem,env(safe-area-inset-bottom))]`
  - Floating bottom action button: `bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))]`
- **RTL / Arabic Logical Mirroring (always prefer logical utilities over physical ones):**

| Avoid (Physical) | Use Instead (Logical) |
| --- | --- |
| `pl-*` / `pr-*` | `ps-*` / `pe-*` |
| `ml-*` / `mr-*` | `ms-*` / `me-*` |
| `left-*` / `right-*` | `start-*` / `end-*` |
| `text-left` / `text-right` | `text-start` / `text-end` |
| `border-l` / `border-r` | `border-s` / `border-e` |
| `rounded-l-*` / `rounded-r-*` | `rounded-s-*` / `rounded-e-*` |

### 5. Responsive QA Checklist
Verify every page before shipping using DevTools Device Mode at all four target viewports:

| Viewport | Device Profile | Required Checks |
| --- | --- | --- |
| `375×812` | iPhone portrait (notched) | Zero horizontal overflow, compact navbar with no clipped controls, `>= 44×44px` touch targets, `16px` inputs (no iOS zoom), `min-h-dvh` fits cleanly, safe-area top/bottom padding active, tables collapse to stacked cards, modals/drawers scroll cleanly with `scroll-locked` |
| `768×1024` | Tablet portrait | `md:px-6` container padding, `2`-column grids balance cleanly with no orphan gaps, readable `max-w-[65ch]` prose, tables switch cleanly to full horizontal layout |
| `1280×720` | Standard laptop | `lg:px-8` & `max-w-7xl` aligned, full nav visible without wrapping, above-the-fold hero CTA fits within `720px` height, modals centered with comfortable margins |
| `1440×900` | Desktop widescreen | Balanced outer breathing room, `3–4` column grids align evenly, images preserve aspect ratio without distortion, hover/focus states clear |

**Quick Zero-Overflow Console Check (must return `true` at every viewport above):**
```js
document.documentElement.scrollWidth <= window.innerWidth
```
Also toggle `dir="rtl"` / Arabic locale once per page to verify logical utilities (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`) mirror correctly and `Google Sans` renders with unbroken ligatures.

---

## 6. Code & API Conventions

### Component Architecture (Next.js App Router)
- Server Components fetch data, read auth sessions, and wrap async shells (`NavbarShell`, `Footer`) in `<Suspense>`.
- Client Components receive typed, minimal props—never serialize secrets or unnecessary DB columns into client bundles.
- Always export typed `metadata: Metadata` (with `metadataBase`, `title.template`, `openGraph`, `twitter`, `robots`) and `viewport: Viewport` from `src/app/layout.tsx`.
- **Real values only:** Never hardcode dynamic years, counts, stats, or fake telemetry—derive them from real queries, props, `new Date().getFullYear()`, or real Web/Performance APIs.
- For monetary values, store and calculate in **integer minor units** (e.g., `pricePiastres Int`), never floating-point dollars/pounds, and never trust client-submitted totals.

### Database & Cache Patterns

**Prisma Config (`prisma.config.ts`):**
```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
```

**Prisma + Neon Serverless HMR-Safe Singleton (`src/lib/prisma.ts`):**
```ts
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

export const prisma: PrismaClient = getOrCreatePrisma();
```

**Upstash Redis Cache-Aside + HMAC Rate Limiter:**
- Layer an L1 in-memory TTL `Map` (bounded, e.g. `MAX_MEMORY_ENTRIES = 500`) + in-flight request deduplication (`Map<string, Promise<unknown>>`) in front of Upstash Redis (`withCache<T>`) to prevent cache stampedes.
- Hash rate-limit identifiers (IP, email, phone) with HMAC-SHA256 before storing keys in Redis so raw PII is never persisted in Redis.
- Fall back gracefully to bounded in-memory sliding/fixed windows only in local development when Redis env vars are absent.

### Validation, Error Handling & API Response Shapes

**Next.js Route Handlers (`src/lib/validation.ts`):**
```ts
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
}
```
- Always validate request bodies with Zod `.safeParse()`, include honeypot checks on public forms, and support idempotency keys on order/mutation POST routes.
- Return `{ error: "<human-readable message>" }` on non-2xx Next.js API responses.
- For file uploads, validate extension, MIME type, bounded file size, and magic bytes before persisting to object storage.

### Security, `src/proxy.ts` & Deployment Readiness

**Standard `next.config.ts` Security Headers:**
```ts
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
  },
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

export default nextConfig;
```
- When using WebAssembly / SharedArrayBuffer (e.g., client-side media apps), add `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` in `vercel.json`.
- **Next.js `src/proxy.ts`:** Centralize CSRF origin checks on `/api/*`, auth/session redirects, and edge rate limiting (always bypass SSE/WebSocket streaming routes like `/api/chat/stream`).
- **Secret Generation:**
  ```bash
  node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
  ```
- **`.env.example` Convention:** Group by service with clear comments (Site URL, Neon `DATABASE_URL` + `DATABASE_URL_UNPOOLED`/`DIRECT_URL`, Upstash Redis REST URL/TOKEN, Object Storage S3 credentials, Auth secrets).
- **Deployment:**
  - **Vercel (Next.js):** `postinstall: "prisma generate"`, `build: "prisma generate && next build"`.
  - **Docker (Self-Hosted Next.js / Local Infra):** Multi-stage Alpine builds with explicit healthchecks on Postgres and Redis when containerized.

---

## 7. Pre-Flight Checklist for Every New Project

Execute this checklist in order whenever scaffolding a new repository from this blueprint:

1. **Initialize with `pnpm` & latest versions** — install every dependency with `pnpm add <pkg>@latest` / `pnpm add -D <pkg>@latest`, commit `pnpm-lock.yaml`, and add standard scripts (`dev`, `build`, `start`, `lint`, `typecheck`, plus `db:*` if using Postgres).
2. **Configure strict TypeScript** — enable `"strict": true`, `"isolatedModules": true`, and `"@/*": ["./src/*"]`.
3. **Establish folder architecture** — use `src/` App Router layout for Next.js. Never create `pages/` or `middleware.ts`.
4. **Wire Tailwind v4 CSS-first design tokens** — configure `@import "tailwindcss";`, `@custom-variant dark`, `@theme inline`, pure `#000000` dark / `#FFFFFF` light tokens (plus the official `Brand Crimson (#dc2626)` secondary theme via `data-accent="crimson"` on branded builds), single hairline borders, solid elevation tokens, universal tap-highlight removal, and mobile input/scrollbar hygiene in `src/app/globals.css`. No `tailwind.config.js`.
5. **Load fonts properly** — configure `Google_Sans` (`subsets: ["latin", "arabic"]`, wired into `--font-sans` and `input/textarea` inheritance), local `LINE Seed Sans` for brand/editorial sites, and `JetBrains_Mono` in `src/app/layout.tsx`.
6. **Set up Hugeicons wrapper** — install latest `@hugeicons/react` and `@hugeicons/core-free-icons`, create `createHugeIcon` in `src/components/ui/Icons.tsx`.
7. **Mount root providers** — wrap app in `<LazyMotion features={domAnimation} strict>` + `<MotionConfig reducedMotion="user">` + atomic `ThemeProvider` (+ `LenisProvider` for editorial/portfolio sites, + `LocaleProvider` with Arabic ligature protection if bilingual).
8. **Wire data & cache singletons** — add `import "server-only";` to `src/lib/prisma.ts` (`PrismaNeon` HMR-safe singleton) and `prisma.config.ts`; add Upstash Redis cache-aside (`withCache`) and HMAC-hashed rate limiter with dev fallback.
9. **Add security baseline** — configure security headers + `poweredByHeader: false` + `X-Robots-Tag` in `next.config.ts`; create `src/proxy.ts` for CSRF origin validation, auth gating, and edge rate limiting.
10. **Create `.env.example` & verify `.gitignore`** — document every required env var with placeholder values, never expose secrets with `NEXT_PUBLIC_`, and ensure `.env*` (except `.env.example`) is ignored.
11. **Add complete app shell & SEO files** — configure `Metadata` & `Viewport` in `layout.tsx`, plus `error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx`, `robots.ts`, `sitemap.ts`, and `manifest.ts` (or `opengraph-image.tsx` where public-facing).
12. **Verify real data, responsiveness & run checks** — confirm zero fake/hardcoded runtime values, pass the Responsive QA Checklist (`375×812`, `768×1024`, `1280×720`, `1440×900` with `scrollWidth <= innerWidth`), then execute `pnpm typecheck`, `pnpm lint`, and `pnpm build` (and `vitest run` where applicable) with zero errors.

---

## UI/UX Craft, Interaction Principles & Low-End Mobile Performance

Every project built from this blueprint must feel like a native app on flagship displays **and** maintain a locked 60fps without thermal throttling or VRAM bloat on older, low-end mobile phones.

### 1. Native-App Interaction & Craft Rules

#### Origin-Aware Surfaces (Menus, Popovers, Tooltips, Modals)
- **Menus, Popovers & Dropdowns:** Always set `transform-origin` to the exact trigger anchor (`top center` for full-width dropdowns, `top right` / `top left` under RTL for trailing corner popovers) and animate `scale(0.95 → 1)` + `opacity (0 → 1)` + a subtle `4px–6px` `translate3d` nudge. Never pop surfaces in abruptly or slide them from a disconnected viewport corner.
- **Tooltips:** Compute the trigger's horizontal center relative to the clamped tooltip box (`--origin-x`) and anchor `transform-origin` to `var(--origin-x) 100%` when placed above or `var(--origin-x) 0%` when placed below.
- **Modals & Drawers:**
  - **Mobile (`< 640px`):** Render dialogs and sheets as rounded-top bottom sheets (`border-radius: 26px 26px 0 0`, `translate3d(0, 100%, 0) → translate3d(0, 0, 0)`, `env(safe-area-inset-bottom)` padding, subtle top drag handle).
  - **Desktop (`>= 640px`):** Render centered origin-scale dialogs (`scale(0.95) → scale(1)`, `240ms var(--ease-expo)`) or side slide-overs (`>= 768px`).
  - **Dismissal & Focus:** Always support instant backdrop click, `Escape` dismissal, `html.scroll-locked` (paired with `scrollbar-gutter: stable` so the viewport never shifts horizontally), initial focus inside the dialog, and automatic focus restoration to the triggering element on close.

#### Optimistic UI (0ms Perceived Latency with Clean Rollback)
- For routine user mutations (saves, bookmarks, likes, toggles, status updates, cart/list edits, deletes), update the UI **immediately** on interaction using React `useOptimistic` + `useTransition`, commit the request in the background, and automatically roll back with a clear inline error banner/toast if the server rejects or fails.
- Guard against duplicate submissions on the active control (`disabled={isPending}`) without ever freezing the rest of the interface behind a full-screen loading spinner.

#### Snappy, Interruptible Motion & Tactile Feedback
- **Timing Tokens:**
  - Micro-controls, dropdowns, popovers, tooltips, tab swaps: **`120ms–220ms`** (`cubic-bezier(0.22, 1, 0.36, 1)`).
  - Sheets, modals, drawers, full-screen curtains: **`250ms–350ms`** (`cubic-bezier(0.22, 1, 0.36, 1)`).
- **Interruptibility:** Every open/close and toggle transition must reverse cleanly mid-flight on rapid taps (CSS transitions or Framer Motion `AnimatePresence` without locking click handlers).
- **Tactile Press:** Apply subtle press feedback (`active:scale-[0.97]` / `.btn:active { transform: scale(0.97); }`) on interactive controls.

#### Zero-CLS Loading & Perceived Speed
- Route `loading.tsx` skeletons must replicate the exact container width, grid column tracks, card padding, and element heights of the real view so hydration produces **0.00 Cumulative Layout Shift (CLS)**.
- Use Next.js `<Link prefetch>` (or hover/focus prefetch on primary nav links) and `html { scrollbar-gutter: stable; }` to eliminate layout jumps during route transitions and modal scroll locking.

---

### 2. Optical Alignment & Visual Balance Standards (Anti-OCD Precision)

Mathematical centering (`align-items: center`, equal padding, identical nested radii) frequently **looks broken** to the human eye because perception responds to visual weight, negative space, and geometry rather than raw bounding boxes. Every UI built from this blueprint MUST apply these textbook optical rules (Apple HIG · Linear · Stripe · Vercel Geist · Swiss Typography):

| Element / Situation | Mathematical Default (Looks Off) | Required Optical Rule |
| :--- | :--- | :--- |
| **Icon inside a pill button** | Symmetric `padding-inline` on both sides (`0.85rem`) | Shave visual whitespace on the icon side (`margin-inline-start: -0.2rem` for leading icons, `margin-inline-end: -0.2rem` for trailing icons, extra `-0.1rem` trailing trim + `translate: 0 -0.05em` on thin chevrons) with `line-height: 1` and a fixed `6px` (`0.375rem`) icon-to-label gap. |
| **Spacing & button gaps (4pt/8pt Spatial Grid)** | Arbitrary decimal gaps (`0.34rem`, `0.55rem`, `0.85rem`) | Lock all component spacing to strict **4px / 8px spatial rhythm**: `6px` (`0.375rem`) icon-to-label, `8px` (`0.5rem`) sibling buttons, `12px` (`0.75rem`) stacked panels/cards, `16px` (`1rem`) inner padding. |
| **Nested rounded corners** | Reusing the same `border-radius` on parent & child | **Concentric formula:** `R_inner = max(0, R_outer - Padding)`. E.g. `16px` toast + `12px` pad → `8px` badge; `5px` swatch frame + `2.5px` pad → `2.5px` core; `20px` box → `10px` inner card. |
| **Play triangles & asymmetric arrows** | Centering the `24×24` SVG bounding box | Triangles carry visual mass on their flat base and look dragged left. Nudge optically forward (`transform: translateX(0.06em)` via `.hi-play`) or center by inscribed circle / Gaussian blur-blob centroid. |
| **Badges, tags & mono pills** | Plain `display: flex; align-items: center;` | Flexbox centers on the font's full **em-box** (including descender space), making uppercase/mono labels look `1px` too low. Use `line-height: 1` + `@supports (text-box-trim: trim-both) { text-box: trim-both cap alphabetic; }`. |
| **Large display headlines over body text** | `margin-inline-start: 0` on both `4.85rem` H1 and `16px` body | Large type has wider built-in left side-bearings, making headlines appear indented `2–4px` right of the paragraph below. Apply optical left hang (`-0.04em` on hero H1, `-0.025em` on section H2). |
| **Circles vs. squares side-by-side** | Identical `width` and `height` (`6px` dot vs `6px` square) | A circle has `~21.5%` less surface area ($\pi/4 \approx 0.785$) and looks smaller. Scale circular dots/icons up `+8%–12%` (`6.5px` dot) and tuck circular leading glyphs slightly closer to pill edges (`-0.14rem`). |
| **Multi-line checkboxes, radios & toasts** | `align-items: center` on the row | Never vertically center a control against 2–3 wrapped lines. Always use `align-items: flex-start` and align the checkbox/radio/icon to the optical center of **line 1** (`margin-top: 0.12rem–0.18rem`). |
| **Live counters, clocks & hex codes** | Proportional digits | Proportional `1` vs `8` causes horizontal jitter. Enforce `font-variant-numeric: tabular-nums` and `1ch` fixed-width slots on animated digits/hex readouts. |
| **Same-color swatches (`#000` on `#000`)** | Flat fill with no inner edge | Add a whisper-quiet `box-shadow: inset 0 0 0 1px rgba(128, 128, 128, 0.22)` inside framed swatch cores so pure black-on-black or white-on-white chips stay razor-crisp without heavy borders. |
| **Touch target vs. visual icon size** | Shrinking hit area to `16px` or bloating icon chrome | Keep visual glyphs compact (`14px–18px`) while guaranteeing `>= 44×44px` touch hit targets on mobile via transparent padding or minimum container dimensions. |

#### Copy-Paste Optical Alignment CSS (`src/app/globals.css`)
```css
/* 1. Optical icon padding asymmetry in pill buttons */
.btn {
  gap: 0.34rem;
}
.btn:not(.btn-icon) > .hi:first-child,
.btn:not(.btn-icon) > .section-menu-theme-stage:first-child {
  margin-inline-start: -0.2rem;
}
.btn:not(.btn-icon) > .hi:last-child:not(:first-child) {
  margin-inline-end: -0.2rem;
}
.btn:not(.btn-icon) > span > .hi:first-child {
  margin-inline-start: -0.16rem;
}

/* 2. Optical margin hang on large display headlines */
.hero-title { margin-inline-start: -0.04em; }
.section-title { margin-inline-start: -0.025em; }

/* 3. Asymmetric play-triangle centroid nudge */
.hi-play { transform: translateX(0.06em); }

/* 4. Circular-glyph inset & cap-height centering on mono pills/badges */
.status-pill > .status-pill-dot:first-child,
.status-pill > .hi:first-child,
.ui-badge > .hi:first-child {
  margin-inline-start: -0.14rem;
}
@supports (text-box-trim: trim-both) {
  .ui-badge,
  .status-pill,
  .toast-count,
  .section-menu-esc,
  .section-menu-num {
    text-box: trim-both cap alphabetic;
  }
}
```

---

### 3. Low-End & Old-Phone Performance Rules (Locked 60fps)

#### GPU Compositor-Only Motion
- Strictly animate **`transform` (`translate3d`, `scale`, `scaleX`, `rotate`) and `opacity`**.
- Never animate `width`, `height`, `top`, `left`, `margin`, `padding`, `border-radius`, `box-shadow`, or `filter: blur()` on scroll or frequent interactions.
- Drive progress bars and slider fills via `width: 100%; transform-origin: left center; transform: scaleX(ratio)` (mirrored to `right center` under `[dir="rtl"]`).
- Drive accordions/collapsibles via interruptible CSS Grid (`grid-template-rows: 0fr → 1fr`) paired with compositor-only inner `opacity` + `translate3d`.

#### Solid Matte Surfaces
- **Opaque Matte Chrome:** Every floating chrome element (sticky header, full-screen menu, toast deck, tooltips, modals, drawers) uses crisp opaque matte surfaces (`var(--background)`, `var(--surface-1)`, `var(--surface-2)`). Never use `backdrop-filter`, `-webkit-backdrop-filter`, translucent overlay layers, or `inset 0 1px 0` top-edge highlight lines.
- **Single Hairline Borders:** Pair solid surfaces with a **single** `1px solid var(--border)` border and subtle `--elevation-shadow` drop shadow — never stack `border` + `inset` highlight/ring shadows that cause double-border artifacts.
- **No Giant Blur Divs:** Strictly ban giant `blur-3xl` or large `filter: blur(...)` ambient background divs. Keep layouts flat, clean, and sharp.

#### Memory (VRAM), Scroll & Render Hygiene
- **Zero Permanent `will-change` Bloat:** Never apply `will-change: transform` globally or statically to dozens of idle cards/buttons/pills (prevents mobile GPU texture exhaustion and tab crashes). Reserve `will-change` strictly for continuously scrubbing layers (e.g., scroll progress hairlines) or ephemeral mounted shimmer sweeps.
- **Unified Visibility-Aware `rAF` & Passive Listeners:** Attach `{ passive: true }` to all `scroll`, `wheel`, `touchstart`, and `resize` listeners. Consolidate any frame-driven work (FPS telemetry, clocks, scroll effects) into a **single `requestAnimationFrame` loop** that pauses automatically when `document.hidden` is `true` or when the widget leaves the viewport (`IntersectionObserver`). Never read layout (`getBoundingClientRect` / `offsetWidth`) and mutate styles interleaved inside scroll loops.
- **Off-Screen Containment & Media Sizing:** Apply `.section-contain { content-visibility: auto; contain-intrinsic-size: auto 480px; }` on below-the-fold sections and long lists. Give every image/video explicit `width`/`height` or `aspect-*` ratios plus `loading="lazy"` below the fold.
- **Reduced Motion:** Under `@media (prefers-reduced-motion: reduce)`, disable translational/scale animations and swap to instant or minimal opacity feedback without breaking state visibility.

---

### 4. Strictly Forbidden Anti-Patterns

| Anti-Pattern | Why It Breaks Low-End Mobile / Native UX | Required Replacement |
| :--- | :--- | :--- |
| Giant `blur-3xl` / `filter: blur(40px)` background divs | Forces continuous full-screen offscreen GPU raster passes; overheats older phones | Pure CSS `radial-gradient()` ambient light layers |
| `backdrop-filter` / translucent overlays / `inset 0 1px 0` double borders | Visual clutter, double-border edge artifacts, and unnecessary GPU fill-rate cost | Opaque matte `--surface-1` / `--surface-2`, single `1px solid var(--border)`, and clean `--elevation-shadow` |
| Nested blur overlays or blurred modal scrims | Double-pass compositing artifacts and severe frame drops | Solid opaque panels + tint-only `--scrim` modal backdrops |
| Per-frame `filter: blur(...)` on `<main>`, sections, modals, or cards | Re-rasterizes multi-megapixel GPU textures every animation frame | Strictly `transform` (`translate3d`, `scale`) + `opacity` |
| Static `will-change: transform` on dozens of idle elements | Allocates unnecessary GPU VRAM textures; triggers iOS/Android tab reloads | Omit on idle elements; promote only active continuous scrub layers |
| Animating `width`, `height`, `top`, `left`, `padding`, or `box-shadow` | Triggers main-thread Layout + Paint every frame (jank) | `transform: scaleX()` for bars/sliders; CSS Grid `0fr → 1fr` for collapsibles |
| Unthrottled `setInterval` + permanent `rAF` loops running off-screen | Drains mobile battery and saturates CPU while tab is hidden or scrolled away | Single `rAF` loop gated by `IntersectionObserver` + `document.visibilitychange` |
| Blocking routine toggles/saves behind full-screen spinners | Makes UI feel slow, sluggish, and "web-like" | React `useOptimistic` + `useTransition` with duplicate-tap lock & auto-rollback |
| Modals popping centered on phones or menus detaching from triggers | Breaks thumb reach and spatial continuity | Mobile bottom sheets (`< 640px`), desktop origin-scale dialogs, exact trigger `transform-origin` |
| Missing `prefers-reduced-motion` fallbacks | Hurts accessibility and vestibular comfort | Explicit reduced-motion CSS overrides |

---

### 5. Proven Reusable Snippets (Verified in Production Build)

#### A. Solid Matte Elevation & Responsive Bottom-Sheet Modal (`src/app/globals.css`)
```css
:root,
.dark {
  --border-hover: #2e2e34;
  --elevation-shadow:
    0 12px 32px -8px rgba(0, 0, 0, 0.58),
    0 4px 12px -2px rgba(0, 0, 0, 0.36);
}

.light {
  --border-hover: rgba(11, 13, 18, 0.18);
  --elevation-shadow:
    0 12px 28px -8px rgba(11, 13, 18, 0.12),
    0 3px 10px -2px rgba(11, 13, 18, 0.06);
}

/* Single-border solid matte card (no inset double border) */
.toast-card {
  background-color: var(--surface-1);
  border: 1px solid var(--border);
  box-shadow: var(--elevation-shadow);
  border-radius: 16px;
}

/* Origin-aware dropdown (180ms expo-out, strictly transform + opacity) */
.ui-dropdown-menu {
  transform-origin: top center;
  opacity: 0;
  visibility: hidden;
  transform: translate3d(0, -4px, 0) scale(0.96);
  pointer-events: none;
  transition:
    opacity 0.16s var(--ease-expo),
    transform 0.18s var(--ease-expo),
    visibility 0s linear 0.18s;
}
.ui-dropdown-menu.is-open {
  opacity: 1;
  visibility: visible;
  transform: translate3d(0, 0, 0) scale(1);
  pointer-events: auto;
  transition:
    opacity 0.16s var(--ease-expo),
    transform 0.18s var(--ease-expo),
    visibility 0s linear 0s;
}

/* Mobile bottom-sheet modal -> Desktop origin-scale dialog */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: var(--scrim); /* Pure solid tint */
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s var(--ease-snappy), visibility 0s linear 0.28s;
}
.modal-backdrop.is-open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 0.2s var(--ease-snappy), visibility 0s linear 0s;
}
.modal-dialog {
  width: 100%;
  border-radius: 26px 26px 0 0;
  padding: 1.15rem 1.35rem max(1.35rem, env(safe-area-inset-bottom, 0px));
  transform-origin: bottom center;
  transform: translate3d(0, 100%, 0);
  opacity: 0;
  transition: transform 0.28s var(--ease-expo), opacity 0.22s var(--ease-expo);
}
.modal-backdrop.is-open .modal-dialog {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}
@media (min-width: 640px) {
  .modal-backdrop { align-items: center; padding: 1rem; }
  .modal-dialog {
    max-width: 480px;
    border-radius: var(--radius-bento);
    padding: 1.65rem;
    transform-origin: center center;
    transform: translate3d(0, 10px, 0) scale(0.95);
    transition: transform 0.24s var(--ease-expo), opacity 0.2s var(--ease-expo);
  }
  .modal-backdrop.is-open .modal-dialog {
    transform: translate3d(0, 0, 0) scale(1);
  }
}
```

#### B. Optimistic UI Mutation with Duplicate-Submit Lock & Automatic Rollback (React 19)
```tsx
"use client";

import * as React from "react";

export function useOptimisticToggle(
  initial: { saved: boolean; count: number },
  commitToServer: (nextSaved: boolean) => Promise<void>
) {
  const [confirmed, setConfirmed] = React.useState(initial);
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const [optimistic, applyOptimistic] = React.useOptimistic(
    confirmed,
    (curr, nextSaved: boolean) => ({
      saved: nextSaved,
      count: curr.count + (nextSaved ? 1 : -1),
    })
  );

  const toggle = () => {
    if (isPending) return; // Duplicate-submit guard without freezing the page
    const nextSaved = !confirmed.saved;
    setError(null);

    startTransition(async () => {
      applyOptimistic(nextSaved); // 0ms instant UI feedback
      try {
        await commitToServer(nextSaved);
        setConfirmed((prev) => ({
          saved: nextSaved,
          count: prev.count + (nextSaved ? 1 : -1),
        }));
      } catch (err) {
        // React automatically rolls `optimistic` back to `confirmed` when transition ends
        setError(err instanceof Error ? err.message : "Action failed — rolled back.");
      }
    });
  };

  return { state: optimistic, confirmed, isPending, error, toggle };
}
```

#### C. Visibility-Aware Single-`rAF` Loop (Zero Background Battery/CPU Drain)
```tsx
React.useEffect(() => {
  let rafId: number | null = null;
  let isInViewport = true;
  let frames = 0;
  let fpsStartTs = performance.now();
  let lastClockTs = 0;

  const tick = (ts: number) => {
    if (document.hidden || !isInViewport) {
      rafId = null;
      return;
    }
    if (ts - lastClockTs >= 100) {
      setLiveClock(formatClock());
      lastClockTs = ts;
    }
    frames += 1;
    if (ts - fpsStartTs >= 500) {
      setLiveFps(`${Math.round((frames * 1000) / (ts - fpsStartTs))} FPS`);
      frames = 0;
      fpsStartTs = ts;
    }
    rafId = requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (rafId !== null || document.hidden || !isInViewport) return;
    frames = 0;
    fpsStartTs = performance.now();
    lastClockTs = 0;
    rafId = requestAnimationFrame(tick);
  };
  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const onVisibility = () => (document.hidden ? stopLoop() : startLoop());
  document.addEventListener("visibilitychange", onVisibility);

  const io = new IntersectionObserver(
    (entries) => {
      isInViewport = entries[0]?.isIntersecting ?? false;
      if (isInViewport) startLoop();
      else stopLoop();
    },
    { rootMargin: "120px 0px" }
  );
  if (containerRef.current) io.observe(containerRef.current);

  return () => {
    stopLoop();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}, []);
```

#### D. Compositor-Only `scaleX` Bar & Interruptible CSS Grid Collapsible
```css
/* Zero-layout-thrash progress & slider fill */
.progress-fill,
.ui-slider-fill {
  width: 100%;
  transform-origin: left center;
  transform: scaleX(0);
}
[dir="rtl"] .progress-fill,
[dir="rtl"] .ui-slider-fill {
  transform-origin: right center;
}

/* Interruptible accordion/collapsible without height:"auto" JS measurement */
.collapsible-grid {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.26s var(--ease-expo);
}
.collapsible.is-expanded .collapsible-grid {
  grid-template-rows: 1fr;
}
.collapsible-grid-inner {
  overflow: hidden;
  min-height: 0;
}
```

---

### 6. Editorial Layout Chrome, Spring Curtain Reveals & Non-Blocking View Transitions

#### Bare Transparent Floating Header & Page-Push Top-Reveal Menu
- **Transparent Header:** `.site-header` uses `background: transparent; border-bottom: none; pointer-events: none;` (with `pointer-events: auto` on `.site-header-left` / `.site-header-right`) so the middle stays click-through with zero solid bar slicing the top of the page. On mobile scroll (`< 768px`, `.is-scrolled:not(.is-menu-open)`), compact frosted pills float behind only `.brand` and `.header-menu-btn` (`justify-content: center; gap: 0;`).
- **Page-Push Top-Reveal Menu:** The minimal borderless Google Sans navigation (`01`–`07`, sibling hover dim `opacity: 0.32`, `1.5px` accent underline) + single hairline utility bar sits behind `.page-curtain` on `var(--surface-1)` (`z-index: 2` behind `.page-curtain`'s `z-index: 4`).
- **Unified Critically-Damped Spring Engine:** Drive `.page-curtain`, `.footer-reveal` (locked in step at `z-index: 3` while open so opening at the footer never flashes or exposes empty backdrop), `.section-menu-sheet`, and `.page-curtain-scrim` from **one** `requestAnimationFrame` spring integrator (`stiffness: 420`, `damping: 42`, `mass: 1`):
  - Zero CSS `transition` on `transform` for spring-driven elements (eliminates CSS/JS fights and release pauses).
  - Sync `.section-menu-overlay` visibility directly to the spring's `isVisible` frame (never use a hardcoded CSS `visibility` delay).
  - **Touch vs. Desktop:** Touch devices get a 1:1 interruptible drag-up handle with hybrid closer-edge (`50%` midpoint) + fast-flick (`> 400px/s`) snap and `onLostPointerCapture` safety; desktop mouse (`html[data-input="mouse"]`) hides the drag pill and closes directly on click-outside.
  - **Never `scaleX` or `scale` `.page-curtain`:** Keep `.page-curtain` at 1:1 scale during translation (zero page-wide re-rasterization lag and zero vertical drift when scrolled deep).

#### Full-Bleed Curtain-Reveal Footer & Symmetrical `24px` Sheet Edges
- `body`, `.section-menu-overlay`, and `.footer-reveal` share one continuous `var(--surface-1)` canvas underneath `.page-curtain` (`var(--background)`).
- As `--footer-p` progresses `0 → 1`, `.page-curtain` smoothly rounds its bottom corners (`0px → 24px`) with a whisper-thin `1px solid var(--border)` seam matching the top-reveal rounded edge.

#### Non-Blocking View Transitions & Interruptible Tabs
- Always set `pointer-events: none` on `::view-transition`, `::view-transition-group(root)`, `::view-transition-image-pair(root)`, `::view-transition-old(root)`, and `::view-transition-new(root)` so rapid theme/accent clicks pass straight through active circular waves without waiting.
- Call `skipTransition()` synchronously before launching the next `startViewTransition` (with a `try/catch` `flushSync` fallback).
- Use `AnimatePresence mode="popLayout"` (never `mode="wait"`) for interactive tab panes and blur-glide label swaps so rapid clicks never queue.

#### Hero Performance, Watermarks & React 19 Hygiene
- **Zero Display-Headline Blur on Mount:** Use pure GPU masked slide-up (`transform: translate3d(0, 100%, 0)` → `0` inside `overflow: hidden`) instead of animating `filter: blur()` on giant display text during hydration.
- **Locked-Width Inline Copy Chips:** Stack default and copied labels in `display: inline-grid` (`grid-area: 1 / 1`) so clicking inline copy chips never shifts surrounding text or reflows lines.
- **Scoped Watermarks (`z-index: -1`):** Always pair `.section { position: relative; isolation: isolate; }` with `.glyph-watermark { z-index: -1; pointer-events: none; }` positioned top-right so watermarks stay strictly behind cards/code blocks on mobile and desktop; trigger hover spotlight/sheen strictly on exact bounding-box hit-tests over the symbol itself.
- **Rounded-Cap Dividers & Rules:** Standalone horizontal/vertical dividers, section rules, and accent underlines use `height: 1.5px–2px` (or `width: 1.5px`) with `border-radius: var(--radius-full)` (via `::before` / `::after` or divider bars) instead of sharp square `border-top` / `border-bottom` butt ends.
- **React 19 Rules Verified in Production:**
  - Never trigger side effects (e.g. `showToast`) inside a `setState((prev) => ...)` updater—compute `next` first and fire side effects outside the updater.
  - Never call `setState` synchronously inside `useEffect` (`react-hooks/set-state-in-effect`); use DOM refs for ephemeral animation classes.
  - Defer global `document` pointer listeners that mutate DOM attributes/classes (like `MagneticProvider`) by 2 `rAF`s post-mount so they never cause SSR hydration mismatches.

---

## 8. SEO, Metadata & Discoverability Standards

Every production Next.js App Router project MUST ship complete, typed SEO & social metadata:
- **Typed `Metadata` & `Viewport` in `src/app/layout.tsx`:** Always set `metadataBase: new URL(SITE_URL)`, title template (`%s | Brand`), `alternates.canonical`, `openGraph`, `twitter: { card: "summary_large_image" }`, and a separate `Viewport` export with dark/light `themeColor`.
- **Dynamic Social Cards:** Ship `src/app/opengraph-image.tsx` and `src/app/twitter-image.tsx` (`1200×630` `ImageResponse`) so shared URLs render sharp brand typography automatically.
- **Crawlability & App Shell Files:** Always include `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/manifest.ts`, and `src/app/icon.svg`, and enforce `X-Robots-Tag: noindex, nofollow` on non-production previews.
- **Semantic HTML & XSS-Safe JSON-LD:** Enforce one `<h1>` per route, clean heading hierarchy, descriptive `alt` text, and escape `<` as `\u003c` inside `application/ld+json` `<script>` tags.
