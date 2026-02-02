"use client";

import { LucideIcon } from "lucide-react";

interface DocumentInfoCardProps {
    title: string;
    icon: LucideIcon;
    content?: string;
    placeholder?: string;
}

export function DocumentInfoCard({
    title,
    icon: Icon,
    content,
    placeholder = "No information provided."
}: DocumentInfoCardProps) {
    return (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden group">
            {/* Decorative background element */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-zinc-50 dark:bg-zinc-800/30 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

            <div className="flex items-center gap-3 mb-8 relative">
                <div className="p-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-zinc-500 group-hover:rotate-6 transition-transform duration-300">
                    <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-cinzel tracking-tight">
                    {title}
                </h3>
            </div>

            <div className="relative">
                {content ? (
                    <div className="prose prose-zinc dark:prose-invert max-w-none">
                        <p className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300 leading-relaxed text-lg italic font-medium font-outfit">
                            "{content}"
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 px-6 rounded-2xl bg-zinc-50 dark:bg-zinc-800/30 border-2 border-dashed border-zinc-200 dark:border-zinc-800">
                        <p className="text-zinc-400 font-medium italic">
                            {placeholder}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
