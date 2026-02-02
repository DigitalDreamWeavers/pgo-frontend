"use client";

import { Loader2, FileText, ArrowLeft, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAccentColor } from "@/contexts/AccentColorContext";

export function LoadingState() {
    const { accentColorValue } = useAccentColor();

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 animate-in fade-in duration-500">
            <div className="relative">
                <div
                    className="w-16 h-16 rounded-full border-4 border-zinc-100 dark:border-zinc-800"
                    style={{ borderTopColor: accentColorValue }}
                />
                <Loader2
                    className="w-16 h-16 animate-spin absolute top-0 left-0"
                    style={{ color: accentColorValue }}
                />
            </div>
            <div className="text-center">
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2 font-cinzel">
                    Retrieving Document
                </h3>
                <p className="text-zinc-500 text-sm font-medium">
                    Please wait while we fetch the details...
                </p>
            </div>
        </div>
    );
}

export function NotFoundState() {
    const router = useRouter();
    const { accentColorValue } = useAccentColor();

    return (
        <div className="max-w-md mx-auto flex flex-col items-center justify-center min-h-[60vh] gap-8 text-center animate-in zoom-in duration-300">
            <div className="relative">
                <div className="absolute inset-0 bg-red-500/10 blur-3xl rounded-full" />
                <div className="relative p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl">
                    <FileText className="w-16 h-16 text-zinc-300 dark:text-zinc-700" />
                    <div className="absolute -bottom-2 -right-2 p-2 bg-red-100 dark:bg-red-900/30 rounded-xl border-4 border-white dark:border-zinc-900">
                        <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                    </div>
                </div>
            </div>

            <div className="space-y-3">
                <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-cinzel">
                    Document Not Found
                </h3>
                <p className="text-zinc-500 font-medium">
                    The document you are looking for does not exist or has been removed from the system.
                </p>
            </div>

            <button
                onClick={() => router.back()}
                className="flex items-center gap-2 px-8 py-3 rounded-2xl text-white font-bold transition-all shadow-lg active:scale-95"
                style={{ backgroundColor: accentColorValue }}
            >
                <ArrowLeft size={18} />
                Return to Previous Page
            </button>
        </div>
    );
}
