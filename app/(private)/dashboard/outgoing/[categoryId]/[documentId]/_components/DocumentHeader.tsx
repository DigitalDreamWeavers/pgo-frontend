"use client";

import { Printer, Edit2, ArrowLeft, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface DocumentHeaderProps {
    documentId: string;
    onPrint: () => void;
    onEdit: () => void;
    onDelete: () => void;
    title?: string;
    category?: string;
}

export function DocumentHeader({
    onPrint,
    onEdit,
    onDelete,
    title = "Document Details",
    category,
}: DocumentHeaderProps) {
    const router = useRouter();
    const { accentColorValue } = useAccentColor();

    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-all duration-200 group border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700"
                >
                    <ArrowLeft size={20} className="text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
                </button>
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                            style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                        >
                            Outgoing Document
                        </span>
                        {category && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                                • {category}
                            </span>
                        )}
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-zinc-50 font-cinzel tracking-tight leading-none">
                        {title}
                    </h1>
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
                <button
                    onClick={onPrint}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all shadow-sm active:scale-95"
                >
                    <Printer size={18} />
                    <span className="hidden sm:inline">Print</span>
                </button>

                <button
                    onClick={onEdit}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all shadow-lg shadow-zinc-200 dark:shadow-none active:scale-95"
                    style={{ backgroundColor: accentColorValue }}
                >
                    <Edit2 size={18} />
                    <span>Edit</span>
                </button>

                <button
                    onClick={onDelete}
                    className="p-2.5 rounded-xl border border-red-100 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/20 transition-all active:scale-95"
                    title="Delete Record"
                >
                    <Trash2 size={20} />
                </button>
            </div>
        </div>
    );
}

