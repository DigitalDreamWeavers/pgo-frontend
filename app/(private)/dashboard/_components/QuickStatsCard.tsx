"use client";

import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { motion } from "framer-motion";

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

    const isPositive = trend > 0;
    const isNeutral = trend === 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="group relative overflow-hidden bg-white dark:bg-zinc-800 p-6 rounded-2xl shadow-sm hover:shadow-xl border border-zinc-200 dark:border-zinc-700 transition-all duration-300"
        >
            {/* Subtle background gradient on hover */}
            <div
                className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none"
                style={{ background: `linear-gradient(135deg, ${accentColorValue}, transparent)` }}
            />

            <div className="flex items-center justify-between mb-4 relative z-10">
                <div
                    className="p-3 rounded-xl transition-colors duration-300"
                    style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                >
                    <Icon className="w-6 h-6" />
                </div>
                <div
                    className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${isNeutral
                            ? "text-zinc-500 bg-zinc-100 dark:text-zinc-400 dark:bg-zinc-800"
                            : isPositive
                                ? "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20"
                                : "text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-900/20"
                        }`}
                >
                    {isNeutral ? (
                        <Minus className="w-3.5 h-3.5" />
                    ) : isPositive ? (
                        <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                        <TrendingDown className="w-3.5 h-3.5" />
                    )}
                    <span>{Math.abs(trend)}%</span>
                </div>
            </div>

            <div className="relative z-10">
                <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    {title}
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
                        {value.toLocaleString()}
                    </p>
                </div>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2 flex items-center gap-1">
                    <span>vs. last period</span>
                </p>
            </div>
        </motion.div>
    );
}
