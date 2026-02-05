<!-- Copilot / AI agent guidance for quick onboarding into this repo -->
# Tarlac PGO — AI Coding Instructions

Purpose: Help AI coding assistants be productive quickly in this Next.js frontend (paired with a Laravel API).

- Big picture:
  - Frontend: Next.js 16 (App Router), TypeScript, Tailwind CSS; lives in `app/` and `components/`.
  - Backend: Laravel API (proxied); frontend expects same-origin API at `/api/*` (see [next.config.ts](next.config.ts)).

- Key integrations and patterns:
  - API proxy: frontend rewrites `/api/:path*` to the Laravel backend in [next.config.ts](next.config.ts).
  - Cookie-based auth: frontend relies on a `token` cookie and `middleware.ts` for route gating.
  - Central fetch helper: Prefer `@/lib/fetcher.ts` (handles `/api` prefix + `credentials: include`) for SWR.
  - ENV usage: some modules use `process.env.NEXT_PUBLIC_API_URL` directly; when cookies/sessions are required prefer `/api` + `fetcher`.

- Conventions to follow (code examples):
  - Forms: use `react-hook-form` + `zod` schemas in [lib/schemas.ts](lib/schemas.ts).
  - File uploads / Laravel: use `FormData` and method-spoofing `_method='PUT'` as in [services/documentService.ts](services/documentService.ts).
  - Always include credentials when calling backend endpoints that use session/cookie auth (see `credentials: "include"` in `fetcher` and services).
  - Backend responses are snake_case; frontend schemas and mapping often normalize fields (see `DocumentRecord` in [lib/schemas.ts](lib/schemas.ts)).

- Developer workflows & commands:
  - Install + dev server: `npm install` then `npm run dev` (frontend on :3000).
  - Build: `npm run build`; production start: `npm run start`. There is also `npm run live:build` which runs `pm2 reload 1` after build.
  - Backend (Laravel): run locally with `php artisan serve` (typical default :8000) so the proxy works.

- What to check when changing APIs:
  1. Update backend migration/controller/response.
  2. Update frontend Zod schema in [lib/schemas.ts](lib/schemas.ts).
  3. Update usages in `services/` or `hooks/` (many call `process.env.NEXT_PUBLIC_API_URL` directly).
  4. Prefer using `@/lib/fetcher.ts` or adjust calls to include `credentials: include` when switching to the `/api` proxy.

- Helpful files to inspect first:
  - [lib/fetcher.ts](lib/fetcher.ts) — central fetch behavior.
  - [next.config.ts](next.config.ts) — API proxy rules.
  - [middleware.ts](middleware.ts) — route protection and cookie expectations.
  - [services/documentService.ts](services/documentService.ts) — example of FormData + Laravel quirks.
  - [lib/schemas.ts](lib/schemas.ts) — Zod schemas used across forms.

If anything above is unclear or you'd like more examples (e.g., typical API response shapes or a short checklist for adding a new API-backed page), tell me which area to expand.
