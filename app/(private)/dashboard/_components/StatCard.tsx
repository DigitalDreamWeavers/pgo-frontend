"use client";

import { useAccentColor } from "@/contexts/AccentColorContext";

interface StatCardProps {
    title: string;
    value: number | string;
    icon: React.ReactNode;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color?: string;
}

export function StatCard({ title, value, icon, trend, color }: StatCardProps) {
    const { accentColorValue } = useAccentColor();
    const bgColor = color || accentColorValue || "#10b981";

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                        {title}
                    </p>
                    <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                        {value}
                    </p>
                    {trend && (
                        <div className="flex items-center mt-2">
                            <span
                                className={`text-sm font-medium ${trend.isPositive
                                        ? "text-green-600 dark:text-green-400"
                                        : "text-red-600 dark:text-red-400"
                                    }`}
                            >
                                {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}%
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-500 ml-2">
                                vs last month
                            </span>
                        </div>
                    )}
                </div>
                <div
                    className="flex items-center justify-center w-12 h-12 rounded-lg"
                    style={{ backgroundColor: bgColor + "20", color: bgColor }}
                >
                    {icon}
                </div>
            </div>
        </div>
    );
}
