import { useAccentColor } from "@/contexts/AccentColorContext";

export function LoadingState() {
    const { accentColorValue } = useAccentColor();
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="relative w-16 h-16">
                <div className="absolute top-0 left-0 w-full h-full border-4 border-zinc-200 dark:border-zinc-800 rounded-full"></div>
                <div
                    className="absolute top-0 left-0 w-full h-full border-4 border-t-transparent rounded-full animate-spin"
                    style={{ borderTopColor: accentColorValue }}
                ></div>
            </div>
        </div>
    );
}

import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function NotFoundState() {
    const router = useRouter();
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
            <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full">
                <AlertCircle size={48} className="text-zinc-400" />
            </div>
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Document Not Found</h2>
            <p className="text-zinc-500 dark:text-zinc-400">The document you are looking for does not exist or you don't have permission to view it.</p>
            <button
                onClick={() => router.back()}
                className="px-6 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 font-medium hover:opacity-90 transition-opacity"
            >
                Go Back
            </button>
        </div>
    );
}
