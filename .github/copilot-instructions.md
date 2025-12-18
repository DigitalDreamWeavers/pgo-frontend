# Tarlac PGO MVP - AI Coding Instructions

## Project Overview

This is a full-stack web application built with **Convex** (backend/database), **Next.js 16** (frontend), **React 19**, and **Convex Auth** (authentication). The system uses TypeScript throughout with Tailwind CSS for styling.

**Two parallel projects exist:**

- `tarlac-pgo-mvp` - Convex-based backend with authentication (primary)
- `tarlac-pgo` - Standalone Next.js dashboard with AI assistant features

## Architecture

### Backend Stack (Convex)

- **Database**: Convex real-time database with schema validation via `v` validators
- **Auth**: Convex Auth with Password provider (configured in `convex/auth.ts`)
- **Functions**: Query/Mutation/Action patterns using `_generated/server`
- **HTTP Routes**: Registered via `convex/http.ts`, auth routes auto-added by `auth.addHttpRoutes()`

Key files:

- [`convex/schema.ts`](convex/schema.ts) - Defines tables with `authTables` spread
- [`convex/myFunctions.ts`](convex/myFunctions.ts) - Query/Mutation examples
- [`convex/auth.ts`](convex/auth.ts) - Password authentication setup

### Frontend Stack (Next.js + React)

- **Framework**: Next.js 16 with App Router (`app/` directory)
- **Styling**: Tailwind CSS 4 + PostCSS
- **State Management**: Convex React client + Context API
- **Auth Provider**: `ConvexAuthNextjsProvider` wraps app at root

Key files:

- [`app/layout.tsx`](app/layout.tsx) - Root layout with auth providers
- [`components/ConvexClientProvider.tsx`](components/ConvexClientProvider.tsx) - Client-side auth setup
- `app/signin/` - Login page
- `app/server/` - Protected routes example

### Dashboard Project (Standalone)

- `tarlac-pgo` is a Next.js dashboard with embedded AI assistant
- Uses OpenAI integration for chat functionality
- localStorage-based pseudo-auth for demo purposes
- Components in `app/dashboard/components/` include KPI cards, charts, and analytics

## Critical Development Workflows

### Local Development

```bash
# Start both frontend and backend in parallel
npm run dev  # Runs `npm-run-all --parallel dev:frontend dev:backend`

# Or individually:
npm run dev:frontend    # Next.js at http://localhost:3000
npm run dev:backend     # Convex at http://localhost:3210
```

### Database Setup

```bash
# One-time setup on fresh clone
npm run predev          # Runs Convex setup + setup.mjs initialization
```

### Building & Deployment

```bash
npm run build           # Next.js build only
npm run start           # Production server
npm run lint            # ESLint on all files except convex/_generated/
```

## Convex Function Patterns

### Query Example

```typescript
export const listNumbers = query({
  args: { count: v.number() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const data = await ctx.db.query("numbers").order("desc").take(args.count);
    return data.map((item) => item.value);
  },
});
```

### Mutation Example

```typescript
export const addNumber = mutation({
  args: { value: v.number() },
  handler: async (ctx, args) => {
    await ctx.db.insert("numbers", { value: args.value });
  },
});
```

### Key Rules

- **Always use new function syntax** with explicit `args`, `returns`, `handler`
- **Validators required**: Use `v.number()`, `v.string()`, `v.array()`, `v.object()`, etc.
- **Authentication**: Get user via `getAuthUserId(ctx)` (returns `null` if not authenticated)
- **Return type hint**: Specify `returns: v.type()` for all functions
- Use `v.null()` for null returns, never `undefined`

## Project Conventions

### File Organization

- `convex/` - Backend logic only (queries, mutations, actions, schema)
- `app/` - Frontend pages and layouts using Next.js App Router
- `components/` - Reusable React components (client-side unless "use server" directive)
- `lib/` - Utility functions
- Public assets in `public/` directory

### Naming Conventions

- Components: PascalCase (e.g., `KPICard.tsx`)
- Functions/variables: camelCase
- Database tables: lowercase (e.g., `numbers`, `authTables` from Convex Auth)
- Convex functions: camelCase exports

### Styling Approach

- Tailwind CSS classes directly in JSX
- No separate CSS files except `globals.css`
- Responsive design: Use `sm:`, `lg:`, `dark:` prefixes
- Font system: Geist Sans/Mono from next/font

## Integration Points

### Convex Client in React

```typescript
// From _generated/api, call functions directly:
import { api } from "@/convex/_generated/api";
const { data } = useQuery(api.myFunctions.listNumbers, { count: 10 });
```

### Authentication Flow

1. User signs in at `/signin` using Convex Auth Password provider
2. Token stored client-side via `ConvexAuthNextjsProvider`
3. Protected pages/functions call `getAuthUserId(ctx)` to verify
4. Client checks auth state via `useAuth()` hook from Convex Auth

### HTTP Endpoints

- All HTTP routes configured in `convex/http.ts`
- Auth endpoints automatically added via `auth.addHttpRoutes(http)`
- Accessible at `https://<convex-url>/api/<path>`

## External Dependencies to Know

- `@convex-dev/auth` - Full-stack authentication for Convex
- `convex/react` - React hooks for querying Convex functions
- `next/font` - Automatic font optimization
- `openai` - Used in dashboard project for AI assistant chat
- `framer-motion` - Dashboard animations
- `lucide-react` - Icon library

## Testing & Linting

- ESLint configured with Next.js preset
- Convex-generated files excluded from linting
- No test setup configured yet—add Jest/Vitest if needed
- Type checking via TypeScript in IDE

## Common Pitfalls to Avoid

1. **Mixing `use client` and `use server`**: Convex functions are always server-side; mark React components with `"use client"` when using hooks
2. **Forgetting auth checks**: Always validate `getAuthUserId()` before accessing user-specific data
3. **Unvalidated arguments**: All Convex function args must have explicit `v.` validators
4. **Missing return type hints**: Always specify `returns:` in Convex functions
5. **Using `undefined`**: Convex doesn't support `undefined`; use `null` instead

## Quick Reference: Starting a New Feature

1. **If adding backend logic**: Create query/mutation in `convex/myFunctions.ts` with validators
2. **If adding UI**: Create component in `app/` or `components/` with `"use client"` directive
3. **If adding database table**: Update `convex/schema.ts` with `defineTable()` entry
4. **If protecting a route**: Check `getAuthUserId()` in query or redirect in component
5. **Run `npm run dev`** to test both frontend and backend simultaneously
