"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function Home() {
  const { isAuthenticated } = useConvexAuth();
  const { viewer } =
    useQuery(api.myFunctions.listNumbers, { count: 1 }) ?? {};

  return (
    <div className="min-h-dvh bg-[#f8f8f8] dark:bg-zinc-950">
      <header className="sticky top-0 z-10 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-row justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Convex Logo" width={32} height={32} />
            <div className="w-px h-8 bg-zinc-300 dark:bg-zinc-600"></div>
            <Image
              src="/y.png"
              alt="Next.js Logo"
              width={32}
              height={32}
              className="dark:hidden"
            />
            <Image
              src="/nextjs-icon-dark-background.svg"
              alt="Next.js Logo"
              width={32}
              height={32}
              className="hidden dark:block"
            />
          </div>
          <h1 className="font-semibold text-zinc-800 dark:text-zinc-200">
            Tarlac PGO MVP
          </h1>
        </div>
        <AuthButton />
      </header>

      <main className="p-8 flex items-center justify-center">
        <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8 shadow-sm text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
            Welcome {viewer ?? (isAuthenticated ? "User" : "Guest")}!
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mt-2">
            {isAuthenticated
              ? "You're signed in. Head to your dashboard to continue."
              : "Sign in to access your dashboard and features."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-lg px-5 py-3 text-sm font-medium transition-all shadow-sm hover:shadow-md"
            >
              <span>Open Dashboard</span>
            </Link>
            {!isAuthenticated && (
              <Link
                href="/signin"
                className="inline-flex items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-lg px-5 py-3 text-sm font-medium transition-all shadow-sm hover:shadow-md"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function AuthButton() {
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const router = useRouter();
  if (!isAuthenticated) return null;
  return (
    <button
      className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md"
      onClick={() =>
        void signOut().then(() => {
          router.push("/signin");
        })
      }
    >
      Sign out
    </button>
  );
}
