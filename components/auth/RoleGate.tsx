"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface RoleGateProps {
  children: React.ReactNode;
  allowedRoles: ("admin" | "user" | "viewer")[];
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export function RoleGate({ children, allowedRoles, fallback, redirectTo }: RoleGateProps) {
  const userInfo = useQuery(api.rbac.getCurrentUser, {});
  const router = useRouter();

  useEffect(() => {
    if (userInfo === null) {
      // Not authenticated - let middleware handle redirect
      return;
    }

    if (userInfo && !allowedRoles.includes(userInfo.role as "admin" | "user" | "viewer") && userInfo.role !== "admin") {
      // Non-admin without required role
      if (redirectTo) {
        router.push(redirectTo);
      }
    }
  }, [userInfo, allowedRoles, redirectTo, router]);

  // Loading state
  if (userInfo === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-900 dark:border-zinc-100" />
          <p className="mt-4 text-zinc-600 dark:text-zinc-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (userInfo === null) {
    return null; // Middleware will redirect
  }

  // Admin always has access
  if (userInfo.role === "admin") {
    return <>{children}</>;
  }

  // Check if user has required role
  if (allowedRoles.includes(userInfo.role as "admin" | "user" | "viewer")) {
    return <>{children}</>;
  }

  // Access denied
  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-red-600 dark:text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          Access Denied
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400 mb-6">
          You don&apos;t have permission to access this page. Required role:{" "}
          <span className="font-semibold">{allowedRoles.join(", ")}</span>
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="px-6 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
