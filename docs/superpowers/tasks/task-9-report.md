# Task 9 Report: Theme + Layout + Brand Header + Worker Controls

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Implemented the utility-survival visual foundation and dashboard shell for the Next.js rewrite. Cool-slate semantic tokens replace the default shadcn palette (no purple). IBM Plex Sans + IBM Plex Mono load via `next/font`. `BrandHeader` and `WorkerControls` compose on the home page with URL-driven `?worker=` and `?demo=` state.

## Files Modified / Created

| File | Change |
|------|--------|
| `app/globals.css` | Utility-survival theme: cool slate base, `--warning` / `--success` / `--destructive` semantic tokens |
| `app/layout.tsx` | IBM Plex Sans (body) + IBM Plex Mono via `next/font/google` |
| `components/dashboard/brand-header.tsx` | Server component: dominant title, tagline, worker profile line |
| `components/dashboard/worker-controls.tsx` | Client component: shadcn Select + Switch in full Card composition; updates URL |
| `app/page.tsx` | Temporary composition: loads `loadDataStore`, resolves search params, renders header + controls |

## Theme

- **Background:** cool slate (`oklch` hue ~240)
- **Danger:** red destructive token (`oklch` hue ~25)
- **Warning / success:** amber and green semantic tokens for future panel status styling
- **No purple gradients** — sidebar-primary uses slate blue, not violet

## Worker Controls Behavior

- **Worker Select:** `router.push(\`/?worker=${id}&demo=${demo ? "1" : "0"}\`)`
- **Demo Switch:** same pattern; `demo !== "0"` defaults to demo mode on `/`
- **Invalid worker ID:** falls back to `DEFAULT_WORKER_ID` (`W-0001`)

## Build Output

```
> next build
✓ Compiled successfully
Route (app)
┌ ƒ /
└ ○ /_not-found

Exit code: 0
```

## Deviations / Notes

- `WorkerControls` wrapped in shadcn `Card` with `CardHeader` / `CardContent` per project shadcn rules (flex + gap, semantic colors).
- Task 10 will add `buildDashboard` payload panels below these controls.
- Manual dev check: `npm run dev` → toggle worker/demo and confirm URL updates.
