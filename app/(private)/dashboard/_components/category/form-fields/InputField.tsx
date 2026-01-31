"use client";

import { InputHTMLAttributes } from "react";
import { FieldError } from "react-hook-form";
import { cn } from "@/lib/utils";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: FieldError;
    containerClassName?: string;
    required?: boolean;
}

export function InputField({
    label,
    error,
    containerClassName,
    className,
    required,
    ...props
}: InputFieldProps) {
    return (
        <div className={cn("flex flex-col gap-1.5", containerClassName)}>
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <input
                className={cn(
                    "w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900",
                    "text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-medium",
                    "placeholder:text-zinc-400 dark:placeholder:text-zinc-600",
                    error && "border-red-500 focus:ring-red-500",
                    className
                )}
                {...props}
            />
            {error && (
                <p className="text-xs text-red-500 mt-0.5">{error.message}</p>
            )}
        </div>
    );
}
