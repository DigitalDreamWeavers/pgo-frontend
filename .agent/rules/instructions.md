# Tarlac PGO MVP - AI Coding Instructions

This codebase consists of a **Next.js Frontend** (`pgo-frontend`) and a **Laravel API** (`pgo-backend`). They work together to manage documents, social services, and tracking for the Provincial Governor's Office of Tarlac.

## 🏗️ Architecture & Data Flow
- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Framer Motion, SWR.
- **Backend**: Laravel 12, PostgreSQL, JWT Auth (Cookie-based), Laravel Reverb (WebSockets).
- **API Proxying**: Frontend proxies all `/api/*` requests to the Laravel backend via `next.config.ts` rewrites. This ensures same-origin cookie handling.
- **Data Fetching**: Use SWR with the custom `fetcher` from `@/lib/fetcher`. Avoid raw `fetch` or `axios` in components.

## 🔑 Authentication & Authorization
- **Auth**: Handled via a `token` cookie. The backend `JwtCookieMiddleware` extracts this token for API requests.
- **Department Controls**: Many records are filtered by the user's `department`. Super Admins and the 'receiving' department have broader access.
- **Middleware**: Frontend uses `middleware.ts` for route protection; Backend uses `CheckRole` and `DepartmentAccess` middlewares.

## 📝 Frontend Conventions
- **Forms**: Use `react-hook-form` with `zodResolver`. Define schemas in `@/lib/schemas.ts`.
- **Styling**: Tailwind CSS 4. Use modern, premium aesthetics (gradients, micro-animations, glassmorphism). Use **OKLCH** for color definitions to match the existing design system in `globals.css`.
- **Icons**: Use `lucide-react`.
- **Components**:
    - Place shared UI components in `@/components/ui`.
    - Business-specific components in `app/(private)/dashboard/_components`.
- **Date Handling**: Use `date-fns` and ensure consistency with backend snake_case date fields.

## ⚙️ Backend Conventions
- **Naming**: Use `snake_case` for database columns and API response fields.
- **Controllers**: Located in `app/Http/Controllers/Api`. Use resource-based routing where possible.
- **Validation**: Use Laravel Request validation or inline `$request->validate([...])`.
- **Models**: Located in `app/Models`. Ensure `$fillable` and `$casts` (especially for dates) are correctly set.

## 🚀 Critical Workflows
- **Running Locally**:
    - Frontend: `npm run dev` (defaults to port 3000).
    - Backend: `php artisan serve` (defaults to port 8000).
- **API Updates**: When adding new fields to the backend, update:
    1. Migration and Model.
    2. API Controller response.
    3. `DocumentSchema` (or appropriate schema) in `@/lib/schemas.ts` on the frontend.
- **Real-time**: Leverages Laravel Echo and Pusher/Reverb. Ensure `PUSHER_` environment variables match.

## 📁 Key Files & Directories
- `frontend/lib/fetcher.ts`: Centralized API fetching logic.
- `frontend/lib/schemas.ts`: Source of truth for Zod schemas.
- `backend/routes/api.php`: All API endpoints.
- `backend/app/Http/Controllers/Api/DashboardController.php`: Complex analytics logic.
- `frontend/app/globals.css`: Base design system and Tailwind extensions.
