"use client";

import { ThemeToggle } from "@/components/common";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccentColor } from "@/contexts/AccentColorContext";

export default function SignInForm() {
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { accentColorValue } = useAccentColor();

  const heading = flow === "signIn" ? "Sign In" : "Create Account";
  const subheading =
    flow === "signIn" ? "Enter your credentials to continue" : "Create your account to get started";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include", // Essential for HttpOnly cookies
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to sign in");
      }

      // User data is returned, token is now in a secure HttpOnly cookie
      localStorage.setItem("user", JSON.stringify(data.user));
      console.log("Logged in user:", data.user);

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-12 lg:p-16 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm relative">
      <div className="w-full max-w-md">
        {/* Theme Toggle - Top Right */}
        <div className="absolute top-4 right-4 md:top-6 md:right-6">
          <ThemeToggle />
        </div>

        {/* Logo/Title */}
        <div className="text-center md:text-left mb-8 md:mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">{heading}</h1>
          <p className="text-zinc-600 dark:text-zinc-400">{subheading}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              name="email"
              required
              autoComplete="email"
              disabled={isLoading}
              className="w-full px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                "--tw-ring-color": accentColorValue,
                borderColor: undefined,
              } as React.CSSProperties & { "--tw-ring-color": string }}
              onFocus={(e) => (e.target.style.borderColor = accentColorValue)}
              onBlur={(e) => (e.target.style.borderColor = "")}
              placeholder="you@example.com"
            />
          </div>

          {/* Password Field */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              name="password"
              required
              minLength={8}
              autoComplete="current-password"
              disabled={isLoading}
              className="w-full px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                "--tw-ring-color": accentColorValue,
                borderColor: undefined,
              } as React.CSSProperties & { "--tw-ring-color": string }}
              onFocus={(e) => (e.target.style.borderColor = accentColorValue)}
              onBlur={(e) => (e.target.style.borderColor = "")}
              placeholder="••••••••"
            />
            {flow === "signUp" && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Password must be at least 8 characters</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl text-white font-medium transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
            style={{
              backgroundColor: accentColorValue,
              filter: isLoading ? "brightness(0.9)" : "brightness(1)",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(0.85)")}
            onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
          >
            {/* Progress Bar Overlay */}
            {isLoading && (
              <div
                className="absolute animate-progress-bar"
                style={{ backgroundColor: `${accentColorValue}dd` }}
              />
            )}
            <span className="relative z-10">{isLoading ? "Authenticating..." : flow === "signIn" ? "Sign In" : "Sign Up"}</span>
          </button>
        </form>

        {/* Divider */}
        <div className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-700">
          <div className="flex flex-row gap-2 text-sm justify-center">
            <span className="text-zinc-600 dark:text-zinc-400">{flow === "signIn" ? "Don't have an account?" : "Already have an account?"}</span>
            <button
              type="button"
              onClick={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
              className="font-medium underline decoration-2 underline-offset-2 hover:no-underline cursor-pointer transition-colors"
              style={{ color: accentColorValue }}
            >
              {flow === "signIn" ? "Sign up" : "Sign in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
