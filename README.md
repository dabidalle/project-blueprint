# Blueprint.md (`project-blueprint`)

Canonical Next.js App Router engineering standard, high-contrast minimalist design system, and interactive UI component playground built directly from [`blueprint.md`](./blueprint.md).

## Stack

- **Next.js App Router** (`next@latest`, React 19, strict TypeScript)
- **Tailwind CSS v4** CSS-first (`@import "tailwindcss"`, `@theme inline`)
- **Framer Motion** (`LazyMotion` + `domMax` for swipeable toasts, `MotionConfig reducedMotion="user"`)
- **Hugeicons** (`@hugeicons/react` + `@hugeicons/core-free-icons`, `strokeWidth={1.8}`)
- **Typography:** `Google Sans` (Latin + Arabic), local `LINE Seed Sans`, `Inter`, and `JetBrains Mono` via `next/font`

## Getting Started

```bash
pnpm install
pnpm dev
```

## Scripts

```bash
pnpm dev        # Start local Next.js dev server
pnpm typecheck  # Strict TypeScript check (tsc --noEmit)
pnpm lint       # ESLint check
pnpm build      # Production build (Vercel-ready)
```

## Using `blueprint.md`

Drop [`blueprint.md`](./blueprint.md) into the root of any new repository—or copy/download it directly from the deployed site at `/blueprint.md`.
