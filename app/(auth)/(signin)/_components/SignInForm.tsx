"use client";

import { ThemeToggle } from "@/components/common";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { SignInSchema } from "@/lib/schemas";

export default function SignInForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const router = useRouter();
  const { accentColorValue } = useAccentColor();

  const heading = "Sign In";
  const subheading = "Enter your credentials to continue";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof SignInSchema>>({
    resolver: zodResolver(SignInSchema),
  });

  async function onSubmit(data: z.infer<typeof SignInSchema>) {
    setServerError(null);

    try {
      const response = await fetch(`/api/login`, {
        method: "POST",
        credentials: "include", // ✅ send cookies
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Failed to sign in");
      }

      // User data is returned, token is now in a secure HttpOnly cookie
      localStorage.setItem("user", JSON.stringify(result.user));
      console.log("Logged in user:", result.user);

      // Wait a brief moment to ensure cookie is set before redirecting
      await new Promise(resolve => setTimeout(resolve, 100));
      router.push("/dashboard");
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : "An unexpected error occurred");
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
        {serverError && (
          <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300">
            {serverError}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              disabled={isSubmitting}
              className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
              style={!errors.email ? {
                "--tw-ring-color": accentColorValue,
                borderColor: undefined,
              } as React.CSSProperties & { "--tw-ring-color": string } : {}}
              {...(() => {
                const { onBlur, ...rest } = register("email");
                return {
                  ...rest,
                  onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                    onBlur(e);
                    if (!errors.email) {
                      e.target.style.borderColor = "";
                    }
                  }
                };
              })()}
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          {/* Password Field */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              disabled={isSubmitting}
              className={`w-full px-4 py-3 rounded-xl border ${errors.password ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
              style={!errors.password ? {
                "--tw-ring-color": accentColorValue,
                borderColor: undefined,
              } as React.CSSProperties & { "--tw-ring-color": string } : {}}
              {...(() => {
                const { onBlur, ...rest } = register("password");
                return {
                  ...rest,
                  onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                    onBlur(e);
                    if (!errors.password) {
                      e.target.style.borderColor = "";
                    }
                  }
                };
              })()}
            />
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl text-white font-medium transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
            style={{
              backgroundColor: accentColorValue,
              filter: isSubmitting ? "brightness(0.9)" : "brightness(1)",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(0.85)")}
            onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
          >
            {/* Progress Bar Overlay */}
            {isSubmitting && (
              <div
                className="absolute animate-progress-bar"
                style={{ backgroundColor: `${accentColorValue}dd` }}
              />
            )}
            <span className="relative z-10">{isSubmitting ? "Authenticating..." : "Sign In"}</span>
          </button>
        </form>

        {/* Divider */}
        <div className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-700">
          <div className="flex flex-row gap-2 text-sm justify-center">
            <span className="text-zinc-600 dark:text-zinc-400">Don&apos;t have an account?</span>
            <Link
              href="/signup"
              className="font-medium underline decoration-2 underline-offset-2 hover:no-underline cursor-pointer transition-colors"
              style={{ color: accentColorValue }}
            >
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
