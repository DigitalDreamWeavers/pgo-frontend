"use client";

import { FileText, Download, ExternalLink, Calendar, User as UserIcon } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { format } from "date-fns";

interface DocumentSidebarProps {
    document: any;
}

export function DocumentSidebar({ document }: DocumentSidebarProps) {
    const { accentColorValue } = useAccentColor();
    const storageUrl = process.env.NEXT_PUBLIC_STORAGE_URL;

    return (
        <div className="space-y-6">
            {/* Created By Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-8 -mr-6 -mt-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-full transition-transform group-hover:scale-110 duration-500" />

                <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-6 relative">
                    Source Information
                </h3>

                <div className="relative flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300 font-bold text-xl shadow-inner group-hover:rotate-3 transition-transform duration-300">
                        {document.user?.first_name?.[0]}{document.user?.last_name?.[0]}
                    </div>
                    <div>
                        <p className="font-bold text-zinc-900 dark:text-zinc-100 text-lg leading-tight">
                            {document.user?.first_name} {document.user?.last_name}
                        </p>
                        <p className="text-sm text-zinc-500 font-medium">
                            {document.user?.department || "Department Not Set"}
                        </p>
                    </div>
                </div>

                <div className="space-y-3 relative">
                    <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                        <Calendar size={16} className="text-zinc-400" />
                        <span className="font-medium">Created {format(new Date(document.created_at), "MMM d, yyyy")}</span>
                    </div>
                </div>
            </div>

            {/* Attachment Card */}
            {document.file_path && (
                <div className="bg-white dark:bg-zinc-900 rounded-3xl p-1 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden group">
                    <div className="p-5">
                        <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4">
                            Attached Document
                        </h3>

                        <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 mb-4 transition-colors group-hover:border-zinc-200 dark:group-hover:border-zinc-700">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-white dark:bg-zinc-700 rounded-xl shadow-sm">
                                    <FileText size={24} className="text-blue-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                                        {document.file_path.split('/').pop()}
                                    </p>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-tight">
                                        Electronic Copy
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <a
                                href={`${storageUrl}/${document.file_path}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 text-xs font-bold transition-all hover:bg-zinc-800 dark:hover:bg-white active:scale-95 shadow-md shadow-zinc-200 dark:shadow-none"
                            >
                                <ExternalLink size={14} />
                                View
                            </a>
                            <a
                                href={`${storageUrl}/${document.file_path}`}
                                download
                                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800 active:scale-95"
                            >
                                <Download size={14} />
                                Download
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
