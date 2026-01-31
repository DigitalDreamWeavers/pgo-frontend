"use client";

import { SelectHTMLAttributes } from "react";
import { FieldError } from "react-hook-form";
import { cn } from "@/lib/utils";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    options: { label: string; value: string }[];
    error?: FieldError;
    containerClassName?: string;
    required?: boolean;
}

export function SelectField({
    label,
    options,
    error,
    containerClassName,
    className,
    required,
    value,
    ...props
}: SelectFieldProps) {
    // Check if current value exists in provided options
    const valueInOptions = options.some(opt => opt.value === value);
    const hasValue = value && value !== "";

    return (
        <div className={cn("flex flex-col gap-1.5", containerClassName)}>
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <select
                className={cn(
                    "w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900",
                    "text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-medium",
                    error && "border-red-500 focus:ring-red-500",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    className
                )}
                value={value}
                {...props}
            >
                <option value="">Select {label}</option>

                {/* Fallback option for when value is set but list not yet loaded */}
                {hasValue && !valueInOptions && (
                    <option value={value as string}>{value as string}</option>
                )}

                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && (
                <p className="text-xs text-red-500 mt-0.5">{error.message}</p>
            )}
        </div>
    );
}
