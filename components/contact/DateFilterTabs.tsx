"use client";

import { motion } from "framer-motion";

export type FilterType = "daily" | "weekly" | "monthly";

interface DateFilterTabsProps {
    activeFilter: FilterType;
    onFilterChange: (filter: FilterType) => void;
    accentColor: string;
}

const filters: { id: FilterType; label: string }[] = [
    { id: "daily", label: "Today" },
    { id: "weekly", label: "This Week" },
    { id: "monthly", label: "This Month" },
];

export function DateFilterTabs({
    activeFilter,
    onFilterChange,
    accentColor,
}: DateFilterTabsProps) {
    return (
        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-xl">
            {filters.map((filter) => (
                <button
                    key={filter.id}
                    onClick={() => onFilterChange(filter.id)}
                    className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeFilter === filter.id
                            ? "text-white"
                            : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                        }`}
                >
                    {activeFilter === filter.id && (
                        <motion.div
                            layoutId="activeFilter"
                            className="absolute inset-0 rounded-lg"
                            style={{ backgroundColor: accentColor }}
                            transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                        />
                    )}
                    <span className="relative z-10">{filter.label}</span>
                </button>
            ))}
        </div>
    );
}
