"use client";

import React from "react";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { HeartHandshake } from "lucide-react";

export default function SocialServicePage() {
    const { setCustomBreadcrumbs } = useBreadcrumb();

    React.useEffect(() => {
        setCustomBreadcrumbs([
            { label: "Home", href: "/dashboard" },
            { label: "Social Services" },
        ]);
        return () => setCustomBreadcrumbs(null);
    }, [setCustomBreadcrumbs]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="p-4 bg-red-100 dark:bg-red-900/20 rounded-2xl mb-6">
                <HeartHandshake size={48} className="text-red-500" />
            </div>
            <h1 className="text-3xl font-black text-zinc-900 dark:text-zinc-50 mb-2 uppercase tracking-tighter">
                Social Services System
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 max-w-md font-medium leading-relaxed">
                This is a separate module that is currently under development.
                It will feature specialized tools for social services and community outreach.
            </p>
        </div>
    );
}
