#!/usr/bin/env node

/**
 * Bootstrap script to assign admin role to the first authenticated user.
 * 
 * Usage:
 *   node bootstrap-admin.mjs <user-email>
 * 
 * Example:
 *   node bootstrap-admin.mjs admin@example.com
 * 
 * This will:
 *   1. Query for a user with the given email
 *   2. Assign them "admin" role in userRoles table
 *   3. Verify the role was set
 */

import { ConvexClient } from "convex/browser";
import dotenv from "dotenv";

// Load environment variables from .env.local first, then .env as fallback
dotenv.config({ path: ".env.local" });
dotenv.config();

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!CONVEX_URL) {
  console.error("Error: NEXT_PUBLIC_CONVEX_URL environment variable not set");
  process.exit(1);
}

const client = new ConvexClient(CONVEX_URL);

async function bootstrapAdmin() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: node bootstrap-admin.mjs <user-email>");
    console.error("Example: node bootstrap-admin.mjs admin@example.com");
    process.exit(1);
  }

  try {
    console.log(`🔍 Looking up user with email: ${email}`);

    // Query for user by email (requires a query in myFunctions.ts)
    const users = await client.query("myFunctions:getUserByEmail", { email });

    if (!users || users.length === 0) {
      console.error(`❌ No user found with email: ${email}`);
      console.log(
        "   Make sure the user has signed up and is listed in the users table."
      );
      process.exit(1);
    }

    const user = users[0];
    console.log(`✅ Found user: ${user.email} (ID: ${user._id})`);

    // Assign admin role via mutation
    console.log("🔐 Assigning admin role...");
    await client.mutation("rbac:assignRole", {
      userId: user._id,
      role: "admin",
    });

    console.log(`✅ Admin role assigned!`);

    // Verify
    console.log("🔍 Verifying role...");
    const role = await client.query("rbac:getRole", { userId: user._id });
    console.log(`✅ Verified! User role: ${role}`);

    console.log("\n✨ Bootstrap complete! Admin user is ready.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during bootstrap:", error.message);
    process.exit(1);
  }
}

bootstrapAdmin();
