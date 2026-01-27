"use client";

import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface QuickStatsCardProps {
    title: string;
    value: number;
    trend: number;
    icon: LucideIcon;
    loading?: boolean;
}

export function QuickStatsCard({
    title,
    value,
    trend,
    icon: Icon,
    loading,
}: QuickStatsCardProps) {
    const { accentColorValue } = useAccentColor();

    if (loading) {
        return (
            <div className="bg-white dark:bg-zinc-800 p-6 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-700 animate-pulse">
                <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-zinc-200 dark:bg-zinc-700 rounded-lg" />
                    <div className="w-12 h-4 bg-zinc-200 dark:bg-zinc-700 rounded" />
                </div>
                <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-1/2 mb-2" />
                <div className="h-8 bg-zinc-200 dark:bg-zinc-700 rounded w-3/4" />
            </div>
        );
    }

    const isPositive = trend >= 0;

    return (
        <div className="bg-white dark:bg-zinc-800 p-6 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-700 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
                <div
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                >
                    <Icon className="w-6 h-6" />
                </div>
                <div
                    className={`flex items-center gap-1 text-sm font-semibold px-2 py-1 rounded-full ${isPositive
                            ? "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20"
                            : "text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-900/20"
                        }`}
                >
                    <span>{isPositive ? "↑" : "↓"} {Math.abs(trend)}%</span>
                </div>
            </div>
            <div>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    {title}
                </p>
                <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mt-1" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
                    {value.toLocaleString()}
                </p>
            </div>
        </div>
    );
}
