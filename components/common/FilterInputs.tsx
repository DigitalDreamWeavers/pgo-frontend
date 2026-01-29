"use client";

import React from "react";

interface FilterCheckboxGroupProps {
    title: string;
    options: string[];
    selectedValues: string[];
    onChange: (value: string) => void;
    accentColor: string;
    getLabel?: (value: string) => string;
}

export function FilterCheckboxGroup({
    title,
    options,
    selectedValues,
    onChange,
    accentColor,
    getLabel,
}: FilterCheckboxGroupProps) {
    return (
        <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                {title}
            </label>
            <div className="space-y-2">
                {options.map((option) => (
                    <label key={option} className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={selectedValues.includes(option)}
                            onChange={() => onChange(option)}
                            className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 focus:ring-2 transition-all"
                            style={
                                {
                                    accentColor: accentColor,
                                    "--tw-ring-color": accentColor,
                                } as React.CSSProperties
                            }
                        />
                        <span className="text-sm text-zinc-700 dark:text-zinc-300 capitalize">
                            {getLabel ? getLabel(option) : option}
                        </span>
                    </label>
                ))}
            </div>
        </div>
    );
}

interface FilterDateInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    accentColor: string;
}

export function FilterDateInput({
    label,
    value,
    onChange,
    accentColor,
}: FilterDateInputProps) {
    return (
        <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                {label}
            </label>
            <input
                type="date"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 transition-all"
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
            />
        </div>
    );
}
