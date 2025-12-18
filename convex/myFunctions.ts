import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";

// Write your Convex functions in any file inside this directory (`convex`).
// See https://docs.convex.dev/functions for more.

// Helper: Get user by email (used for bootstrap and admin panels)
export const getUserByEmail = query({
  args: { email: v.string() },
  returns: v.array(v.object({ _id: v.id("users"), email: v.union(v.string(), v.null()) })),
  handler: async (ctx, args) => {
    const users = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .collect();
    return users.map((u) => ({ _id: u._id, email: u.email ?? null }));
  },
});

// Helper: Get all users with their roles (for admin panels)
export const getAllUsersWithRoles = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("users"),
      email: v.union(v.string(), v.null()),
      role: v.union(v.literal("admin"), v.literal("user"), v.literal("viewer"), v.null()),
    })
  ),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if caller is admin
    const callerRole = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (!callerRole || callerRole.role !== "admin") {
      throw new Error("Forbidden: admin only");
    }

    const users = await ctx.db.query("users").collect();
    const rolesMap = new Map();

    for (const user of users) {
      const roleDoc = await ctx.db
        .query("userRoles")
        .withIndex("by_userId", (q) => q.eq("userId", user._id))
        .unique();
      rolesMap.set(user._id, roleDoc?.role ?? null);
    }

    return users.map((u) => ({
      _id: u._id,
      email: u.email ?? null,
      role: rolesMap.get(u._id) ?? null,
    }));
  },
});

// You can read data from the database via a query:
export const listNumbers = query({
  // Validators for arguments.
  args: {
    count: v.number(),
  },

  // Query implementation.
  handler: async (ctx, args) => {
    //// Read the database as many times as you need here.
    //// See https://docs.convex.dev/database/reading-data.
    const numbers = await ctx.db
      .query("numbers")
      // Ordered by _creationTime, return most recent
      .order("desc")
      .take(args.count);
    const userId = await getAuthUserId(ctx);
    const user = userId === null ? null : await ctx.db.get(userId);
    return {
      viewer: user?.email ?? null,
      numbers: numbers.reverse().map((number) => number.value),
    };
  },
});

// You can write data to the database via a mutation:
export const addNumber = mutation({
  // Validators for arguments.
  args: {
    value: v.number(),
  },

  // Mutation implementation.
  handler: async (ctx, args) => {
    //// Insert or modify documents in the database here.
    //// Mutations can also read from the database like queries.
    //// See https://docs.convex.dev/database/writing-data.

    const id = await ctx.db.insert("numbers", { value: args.value });

    console.log("Added new document with id:", id);
    // Optionally, return a value from your mutation.
    // return id;
  },
});

// Example: role-protected write (admin only)
export const addNumberAdminOnly = mutation({
  args: { value: v.number() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const role = await ctx.runQuery(api.rbac.getRole, { userId });
    if (role !== "admin") {
      throw new Error("Forbidden: admin role required");
    }

    await ctx.db.insert("numbers", { value: args.value });
    return null;
  },
});

// Example: role-protected read (viewer or higher)
export const listNumbersForViewer = query({
  args: { count: v.number() },
  returns: v.object({ viewer: v.union(v.null(), v.string()), numbers: v.array(v.number()) }),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const role = await ctx.runQuery(api.rbac.getRole, { userId });
    if (role !== "admin" && role !== "user" && role !== "viewer") {
      throw new Error("Forbidden: viewer role required");
    }

    const numbers = await ctx.db
      .query("numbers")
      .order("desc")
      .take(args.count);

    const user = await ctx.db.get(userId);
    return {
      viewer: user?.email ?? null,
      numbers: numbers.reverse().map((number) => number.value),
    };
  },
});

// You can fetch data from and send data to third-party APIs via an action:
export const myAction = action({
  // Validators for arguments.
  args: {
    first: v.number(),
    second: v.string(),
  },

  // Action implementation.
  handler: async (ctx, args) => {
    //// Use the browser-like `fetch` API to send HTTP requests.
    //// See https://docs.convex.dev/functions/actions#calling-third-party-apis-and-using-npm-packages.
    // const response = await ctx.fetch("https://api.thirdpartyservice.com");
    // const data = await response.json();

    //// Query data by running Convex queries.
    const data = await ctx.runQuery(api.myFunctions.listNumbers, {
      count: 10,
    });
    console.log(data);

    //// Write data by running Convex mutations.
    await ctx.runMutation(api.myFunctions.addNumber, {
      value: args.first,
    });
  },
});
