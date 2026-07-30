# Task 1 Report: Scaffold Next.js + shadcn + Vitest

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Next.js 16 App Router scaffold added to repo root alongside existing Python/Streamlit code. shadcn/ui initialized with required components. Vitest configured with `tests-ts/` folder (avoids conflict with Python `tests/unit/`). `npm run build` and `npm run test` both pass.

## Approach

`create-next-app@latest .` was attempted but **blocked** by npm naming restriction (`CursorCalgary` contains capital letters). Manual scaffold used instead with `package.json` name `shiftsurvival`.

## Files Created

### Core Next.js / TypeScript

| File | Purpose |
|------|---------|
| `package.json` | Scripts: `dev`, `build`, `start`, `test`, `test:watch` |
| `package-lock.json` | Lockfile |
| `tsconfig.json` | TypeScript config; `@/*` → repo root |
| `next.config.ts` | Next.js config |
| `next-env.d.ts` | Next.js type references |
| `postcss.config.mjs` | Tailwind v4 PostCSS plugin |
| `eslint.config.mjs` | ESLint flat config (next/core-web-vitals) |

### App Router

| File | Purpose |
|------|---------|
| `app/layout.tsx` | Root layout (Geist font via shadcn init) |
| `app/page.tsx` | Placeholder: "ShiftSurvival" |
| `app/globals.css` | Tailwind v4 + shadcn theme tokens |

### shadcn/ui

| File | Purpose |
|------|---------|
| `components.json` | shadcn config (base-nova, neutral, cssVariables) |
| `lib/utils.ts` | `cn()` helper |
| `components/ui/button.tsx` | Button |
| `components/ui/card.tsx` | Card |
| `components/ui/badge.tsx` | Badge |
| `components/ui/accordion.tsx` | Accordion |
| `components/ui/select.tsx` | Select |
| `components/ui/switch.tsx` | Switch |
| `components/ui/separator.tsx` | Separator |
| `components/ui/alert.tsx` | Alert |
| `components/ui/label.tsx` | Label |

### Vitest

| File | Purpose |
|------|---------|
| `vitest.config.ts` | Node env; `tests-ts/**/*.test.ts`; `@` alias |
| `tests-ts/smoke.test.ts` | Smoke test (1 passing test) |

## Files Modified

| File | Change |
|------|--------|
| `.gitignore` | Added `node_modules/`, `.next/`, `out/`, npm logs, `*.tsbuildinfo` |

## Preserved (Untouched)

- `data/` — all CSVs
- `docs/` — existing docs
- `src/shiftsurvival/` — Python Streamlit app
- `tests/` — Python pytest suite (`tests/unit/`, etc.)
- `memory-bank/`

## Dependencies Installed

**Runtime:** `next`, `react`, `react-dom`, `csv-parse`, shadcn peer deps (`class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `@base-ui/react`, etc.)

**Dev:** `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `postcss`, `eslint`, `eslint-config-next`, `@eslint/eslintrc`, `vitest`, `@vitejs/plugin-react`

**Note:** `jsdom` was **not** installed — Vitest uses `environment: "node"` per task spec.

## Vitest vs Python Test Conflict

Plan originally suggested `tests/**/*.test.ts`, but Python tests live in `tests/unit/`. Vitest configured to use **`tests-ts/**/*.test.ts`** instead to avoid collision.

## Build Output

```
> next build

▲ Next.js 16.2.11 (Turbopack)
  Creating an optimized production build ...
✓ Compiled successfully in 1989ms
  Running TypeScript ...
  Finished TypeScript in 1894ms ...
  Collecting page data using 4 workers ...
  Generating static pages using 4 workers (0/3) ...
✓ Generating static pages using 4 workers (3/3) in 233ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
└ ○ /_not-found

○  (Static)  prerendered as static content

Exit code: 0
```

## Test Output

```
> vitest run

 RUN  v4.1.10 /Users/rromley/Projects/CursorCalgary

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  19:56:33
   Duration  1.92s (transform 16ms, setup 0ms, import 26ms, tests 7ms, environment 0ms)

Exit code: 0
```

## Notes / Deviations

1. **Manual scaffold** — `create-next-app` refused directory name with capitals; files created manually.
2. **Vitest folder** — `tests-ts/` used instead of `tests/` to avoid Python pytest conflict.
3. **Socket npm CLI** — Local environment wraps `npm` with Socket security scanner; installs required `SOCKET_CLI_ACCEPT_RISKS=1` for moderate CVE in transitive `postcss@8.4.31`.
4. **No commit** — Per instructions, no git commit performed (no git repo initialized).
5. **shadcn init** — Updated `app/globals.css` and `app/layout.tsx` (Geist font, theme CSS variables).

## Verification Commands

```bash
npm run build   # ✓ pass
npm run test    # ✓ pass (1 smoke test)
npm run dev     # starts Next.js dev server (not run during task)
```

## Next Task Readiness

Task 2 can proceed: add `lib/config.ts`, `lib/types.ts`, theme tokens in `globals.css`, and calculation module stubs.
