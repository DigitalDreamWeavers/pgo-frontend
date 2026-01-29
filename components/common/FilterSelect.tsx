"use client";

import React from "react";

interface FilterSelectProps {
    label: string;
    value: string;
    options: { label: string; value: string }[];
    onChange: (value: string) => void;
    accentColor: string;
    placeholder?: string;
    disabled?: boolean;
}

export function FilterSelect({
    label,
    value,
    options,
    onChange,
    accentColor,
    placeholder = "Select...",
    disabled = false,
}: FilterSelectProps) {
    return (
        <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                {label}
            </label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed appearance-none"
                style={
                    {
                        "--tw-ring-color": accentColor,
                    } as React.CSSProperties
                }
                onFocus={(e) => {
                    e.currentTarget.style.borderColor = accentColor;
                }}
                onBlur={(e) => {
                    e.currentTarget.style.borderColor = "";
                }}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );
}
