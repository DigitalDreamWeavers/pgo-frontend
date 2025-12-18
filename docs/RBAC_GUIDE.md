# Role-Based Access Control (RBAC) System

## Overview
The application implements a three-tier role system with automatic admin privileges for all pages.

## Roles
- **Admin**: Full access to all pages and features, including user management
- **User**: Standard access to most features (read/write own data)
- **Viewer**: Read-only access to permitted features

## How Admin Access Works

### 1. Backend (Convex Queries)
Admin users bypass role checks in protected queries:
- See `convex/rbac.ts` - `getCurrentUser` query
- See `convex/myFunctions.ts` - `getAllUsersWithRoles` query (admin-only)

### 2. Frontend (Page Protection)
Pages can be wrapped with `RoleGate` component for role-based access:

```tsx
import { RoleGate } from "@/components/auth";

export default function AdminOnlyPage() {
  return (
    <RoleGate allowedRoles={["admin"]}>
      <YourPageContent />
    </RoleGate>
  );
}
```

**Admin users automatically bypass all RoleGate restrictions** - they can access any page regardless of `allowedRoles`.

### 3. Middleware Protection
See `middleware.ts` - All `/dashboard/*` routes require authentication.
Role-specific checks happen at the page/component level.

## Usage Examples

### Protect a Page (Admin-Only)
```tsx
<RoleGate allowedRoles={["admin"]}>
  <UserManagementPage />
</RoleGate>
```

### Protect a Page (Multiple Roles)
```tsx
<RoleGate allowedRoles={["admin", "user"]}>
  <EditDocumentPage />
</RoleGate>
```
Note: Admins can still access even if not in the list.

### Custom Redirect
```tsx
<RoleGate allowedRoles={["user"]} redirectTo="/dashboard">
  <RestrictedContent />
</RoleGate>
```

### Custom Fallback UI
```tsx
<RoleGate 
  allowedRoles={["viewer"]} 
  fallback={<div>Access restricted</div>}
>
  <ViewOnlyContent />
</RoleGate>
```

## Components

### `RoleGate` Component
Location: `components/auth/RoleGate.tsx`

Props:
- `allowedRoles`: Array of roles permitted to access the content
- `fallback?`: Custom UI to show when access is denied
- `redirectTo?`: Path to redirect to when access is denied
- `children`: Content to protect

## Backend Role Checks

### Query Example (Admin-Only)
```typescript
export const adminOnlyQuery = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const role = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (!role || role.role !== "admin") {
      throw new Error("Admin access required");
    }

    // Admin-only logic here
  },
});
```

### Mutation Example (Role-Based Write)
```typescript
export const updateDocument = mutation({
  args: { docId: v.id("documents"), content: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const role = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    // Admins can edit any document
    if (role?.role === "admin") {
      await ctx.db.patch(args.docId, { content: args.content });
      return;
    }

    // Users can only edit their own documents
    const doc = await ctx.db.get(args.docId);
    if (doc?.userId === userId) {
      await ctx.db.patch(args.docId, { content: args.content });
    } else {
      throw new Error("Permission denied");
    }
  },
});
```

## Admin Bootstrap

To assign the first admin user:
```bash
node bootstrap-admin.mjs admin@example.com
```

This script allows unauthenticated role assignment only when no admins exist in the system.

## Key Features
✅ Admin users have universal access to all pages  
✅ Role checks happen both client-side (UX) and server-side (security)  
✅ Graceful loading states and error messages  
✅ Bootstrap script for initial admin setup  
✅ Reusable `RoleGate` component for easy page protection  
