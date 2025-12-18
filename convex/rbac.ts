import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const roleValidator = v.union(
  v.literal("admin"),
  v.literal("user"),
  v.literal("viewer")
);

export const getRole = query({
  args: { userId: v.id("users") },
  returns: v.union(v.literal("admin"), v.literal("user"), v.literal("viewer"), v.null()),
  handler: async (ctx, args) => {
    const roleDoc = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
    return roleDoc ? roleDoc.role : null;
  },
});

// Fetch the current authenticated user's profile and role
export const getCurrentUser = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id("users"),
      email: v.union(v.string(), v.null()),
      role: v.union(v.literal("admin"), v.literal("user"), v.literal("viewer"), v.null()),
    })
  ),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const userDoc = await ctx.db.get(userId);
    const roleDoc = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    return {
      _id: userId,
      email: userDoc?.email ?? null,
      role: roleDoc?.role ?? null,
    };
  },
});

export const assignRole = mutation({
  args: { userId: v.id("users"), role: roleValidator },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Bootstrap allowance: if there is no admin yet, allow this call without auth
    const adminSample = await ctx.db
      .query("userRoles")
      .filter((q) => q.eq(q.field("role"), "admin"))
      .take(1);
    const hasAdmin = adminSample.length > 0;

    if (!hasAdmin) {
      // proceed without auth (first admin setup)
    } else {
      const callerId = await getAuthUserId(ctx);
      if (!callerId) {
        throw new Error("Not authenticated");
      }

      const callerRoleDoc = await ctx.db
        .query("userRoles")
        .withIndex("by_userId", (q) => q.eq("userId", callerId))
        .unique();

      if (!callerRoleDoc || callerRoleDoc.role !== "admin") {
        throw new Error("Not authorized");
      }
    }

    const existing = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.replace(existing._id, {
        userId: args.userId,
        role: args.role,
      });
    } else {
      await ctx.db.insert("userRoles", {
        userId: args.userId,
        role: args.role,
      });
    }

    return null;
  },
});
