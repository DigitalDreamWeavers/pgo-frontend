"use client";

import { ThemeToggle } from "@/components/common";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { SignUpSchema } from "@/lib/schemas";

export default function SignUpForm() {
    const [serverError, setServerError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const router = useRouter();
    const { accentColorValue } = useAccentColor();

    const departments = [
        "IT",
        "Receiving",
        "Social Service",
        "Barangay Affairs",
        "Financial Assistance",
        "Use Of Facilities",
        "Appointment Meeting",
        "Use of Vehicle Ambulance",
        "Other Request"
    ];

    const roles = [
        { label: "Super Admin", value: "super admin" },
        { label: "Admin", value: "admin" },
        { label: "User", value: "user" }
    ];

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<z.infer<typeof SignUpSchema>>({
        resolver: zodResolver(SignUpSchema),
        defaultValues: {
            role: "",
            department: "",
        }
    });

    async function onSubmit(data: z.infer<typeof SignUpSchema>) {
        setServerError(null);
        setSuccess(null);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || result.error || "Failed to sign up");
            }

            setSuccess("Account created successfully! Redirecting to sign in...");
            setTimeout(() => {
                router.push("/signin");
            }, 2000);
        } catch (err: unknown) {
            setServerError(err instanceof Error ? err.message : "An unexpected error occurred");
        }
    }

    return (
        <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-12 lg:p-16 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm relative overflow-y-auto max-h-[90vh] md:max-h-none">
            <div className="w-full max-w-md">
                {/* Theme Toggle - Top Right */}
                <div className="absolute top-4 right-4 md:top-6 md:right-6">
                    <ThemeToggle />
                </div>

                {/* Logo/Title */}
                <div className="text-center md:text-left mb-6 md:mb-8">
                    <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Create Account</h1>
                    <p className="text-zinc-600 dark:text-zinc-400">Join our platform to get started</p>
                </div>

                {/* Message Display */}
                {serverError && (
                    <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 transition-all">
                        {serverError}
                    </div>
                )}
                {success && (
                    <div role="alert" className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 transition-all">
                        {success}
                    </div>
                )}

                {/* Signup Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {/* First Name */}
                        <div>
                            <label htmlFor="first_name" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                                First Name
                            </label>
                            <input
                                id="first_name"
                                type="text"
                                disabled={isSubmitting}
                                className={`w-full px-4 py-2 rounded-xl border ${errors.first_name ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50`}
                                style={!errors.first_name ? { "--tw-ring-color": accentColorValue } as React.CSSProperties : {}}
                                placeholder="John"
                                {...register("first_name")}
                            />
                            {errors.first_name && <p className="text-xs text-red-500 mt-1">{errors.first_name.message}</p>}
                        </div>
                        {/* Last Name */}
                        <div>
                            <label htmlFor="last_name" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                                Last Name
                            </label>
                            <input
                                id="last_name"
                                type="text"
                                disabled={isSubmitting}
                                className={`w-full px-4 py-2 rounded-xl border ${errors.last_name ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50`}
                                style={!errors.last_name ? { "--tw-ring-color": accentColorValue } as React.CSSProperties : {}}
                                placeholder="Doe"
                                {...register("last_name")}
                            />
                            {errors.last_name && <p className="text-xs text-red-500 mt-1">{errors.last_name.message}</p>}
                        </div>
                    </div>

                    {/* Email Field */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                            Email Address
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            disabled={isSubmitting}
                            className={`w-full px-4 py-2 rounded-xl border ${errors.email ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50`}
                            style={!errors.email ? { "--tw-ring-color": accentColorValue } as React.CSSProperties : {}}
                            placeholder="you@example.com"
                            {...register("email")}
                        />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Role Field */}
                        <div>
                            <label htmlFor="role" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                                Role
                            </label>
                            <select
                                id="role"
                                disabled={isSubmitting}
                                className={`w-full px-4 py-2 rounded-xl border ${errors.role ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 appearance-none`}
                                style={!errors.role ? { "--tw-ring-color": accentColorValue } as React.CSSProperties : {}}
                                {...register("role")}
                            >
                                <option value="" disabled>Select Role</option>
                                {roles.map((role) => (
                                    <option key={role.value} value={role.value}>{role.label}</option>
                                ))}
                            </select>
                            {errors.role && <p className="text-xs text-red-500 mt-1">{errors.role.message}</p>}
                        </div>

                        {/* Department Field */}
                        <div>
                            <label htmlFor="department" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                                Department
                            </label>
                            <select
                                id="department"
                                disabled={isSubmitting}
                                className={`w-full px-4 py-2 rounded-xl border ${errors.department ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 appearance-none`}
                                style={!errors.department ? { "--tw-ring-color": accentColorValue } as React.CSSProperties : {}}
                                {...register("department")}
                            >
                                <option value="" disabled>Select Dept</option>
                                {departments.map((dept) => (
                                    <option key={dept} value={dept.toLowerCase()}>{dept}</option>
                                ))}
                            </select>
                            {errors.department && <p className="text-xs text-red-500 mt-1">{errors.department.message}</p>}
                        </div>
                    </div>

                    {/* Password Fields */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                disabled={isSubmitting}
                                className={`w-full px-4 py-2 rounded-xl border ${errors.password ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50`}
                                style={!errors.password ? { "--tw-ring-color": accentColorValue } as React.CSSProperties : {}}
                                placeholder="••••••••"
                                {...register("password")}
                            />
                            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
                        </div>
                        <div>
                            <label htmlFor="password_confirmation" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                                Confirm
                            </label>
                            <input
                                id="password_confirmation"
                                type="password"
                                disabled={isSubmitting}
                                className={`w-full px-4 py-2 rounded-xl border ${errors.password_confirmation ? 'border-red-500 focus:ring-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-50`}
                                style={!errors.password_confirmation ? { "--tw-ring-color": accentColorValue } as React.CSSProperties : {}}
                                placeholder="••••••••"
                                {...register("password_confirmation")}
                            />
                            {errors.password_confirmation && <p className="text-xs text-red-500 mt-1">{errors.password_confirmation.message}</p>}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 mt-4 rounded-xl text-white font-medium transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
                        style={{
                            backgroundColor: accentColorValue,
                            filter: isSubmitting ? "brightness(0.9)" : "brightness(1)",
                        }}
                    >
                        <span className="relative z-10">{isSubmitting ? "Creating Account..." : "Sign Up"}</span>
                    </button>
                </form>

                {/* Divider */}
                <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-700">
                    <div className="flex flex-row gap-2 text-sm justify-center">
                        <span className="text-zinc-600 dark:text-zinc-400">Already have an account?</span>
                        <Link
                            href="/signin"
                            className="font-medium underline decoration-2 underline-offset-2 hover:no-underline cursor-pointer transition-colors"
                            style={{ color: accentColorValue }}
                        >
                            Sign in
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
