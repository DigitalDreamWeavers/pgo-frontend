"use client";

import { Construction, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SocialServicePage() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-8 text-center space-y-6">
                <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto text-amber-600 dark:text-amber-500">
                    <Construction size={40} strokeWidth={1.5} />
                </div>

                <div className="space-y-2">
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
                        Social Services
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        This module is currently under construction. We are working hard to bring this feature to you soon.
                    </p>
                </div>

                <div className="pt-4">
                    <button
                        onClick={() => router.back()}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                </div>

                <div className="text-xs text-zinc-400 dark:text-zinc-500 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                    Estimated Completion: Coming Soon
                </div>
            </div>
        </div>
    );
}
