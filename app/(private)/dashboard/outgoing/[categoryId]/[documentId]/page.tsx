"use client";

import { useParams, useRouter } from "next/navigation";
import { useOutgoingDocumentDetail } from "../../_hooks/useOutgoingDocumentDetail";
import { Loader2, ArrowLeft, FileText, Calendar, Wallet, Truck, User } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { format } from "date-fns";
import { useEffect } from "react";
import { outgoingCategories } from "../../data";

export default function OutgoingDocumentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const categoryId = params.categoryId as string;
    const documentId = params.documentId as string;
    const { accentColorValue } = useAccentColor();
    const { setCustomBreadcrumbs } = useBreadcrumb();

    const category = outgoingCategories.find(c => c.id === categoryId);
    const { document, isLoading } = useOutgoingDocumentDetail(documentId);

    useEffect(() => {
        if (document) {
            setCustomBreadcrumbs([
                { label: "Home", href: "/dashboard" },
                { label: "Outgoing", href: "/dashboard/outgoing" },
                { label: category?.name || "Details", href: `/dashboard/outgoing/${categoryId}` },
                { label: documentId },
            ]);
        }
        return () => setCustomBreadcrumbs(null);
    }, [document, categoryId, setCustomBreadcrumbs, category, documentId]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
            </div>
        );
    }

    if (!document) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
                <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <FileText className="w-8 h-8 text-zinc-400" />
                </div>
                <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">Document Not Found</h3>
                <p className="text-zinc-500">The document you are looking for does not exist or you don't have permission.</p>
                <button
                    onClick={() => router.back()}
                    className="px-4 py-2 text-sm font-medium text-white rounded-lg transition-opacity hover:opacity-90"
                    style={{ backgroundColor: accentColorValue }}
                >
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                >
                    <ArrowLeft size={20} className="text-zinc-500" />
                </button>
                <div>
                    <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 font-cinzel">
                        Document Details
                    </h1>
                    <p className="text-sm text-zinc-500">View outgoing document information</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                            <FileText size={20} className="text-zinc-400" />
                            Particulars
                        </h2>
                        <div className="prose dark:prose-invert">
                            <p className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                                {document.particulars || "No particulars provided."}
                            </p>
                        </div>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InfoCard
                            icon={<Calendar size={18} />}
                            label="Date"
                            value={document.date ? format(new Date(document.date), "PPP") : "-"}
                        />
                        <InfoCard
                            icon={<User size={18} />}
                            label="Category"
                            value={document.category}
                            capitalize
                        />
                        {document.amount && (
                            <InfoCard
                                icon={<Wallet size={18} />}
                                label="Amount"
                                value={`₱${parseFloat(document.amount).toLocaleString()}`}
                            />
                        )}
                        {document.vehicle && (
                            <InfoCard
                                icon={<Truck size={18} />}
                                label="Vehicle"
                                value={document.vehicle}
                            />
                        )}
                        {document.driver && (
                            <InfoCard
                                icon={<User size={18} />}
                                label="Driver"
                                value={document.driver}
                            />
                        )}
                        {document.recipient && (
                            <InfoCard
                                icon={<User size={18} />}
                                label="Recipient"
                                value={document.recipient}
                            />
                        )}
                        {document.type && (
                            <InfoCard
                                icon={<FileText size={18} />}
                                label="Type"
                                value={document.type}
                            />
                        )}
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <h3 className="text-sm font-medium text-zinc-500 mb-4 uppercase tracking-wider">
                            Created By
                        </h3>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 font-bold">
                                {document.user?.first_name?.[0]}{document.user?.last_name?.[0]}
                            </div>
                            <div>
                                <p className="font-medium text-zinc-900 dark:text-zinc-100">
                                    {document.user?.first_name} {document.user?.last_name}
                                </p>
                                <p className="text-xs text-zinc-500">
                                    {document.user?.department}
                                </p>
                            </div>
                        </div>
                    </div>

                    {document.file_path && (
                        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                            <h3 className="text-sm font-medium text-zinc-500 mb-4 uppercase tracking-wider">
                                Attachment
                            </h3>
                            <a
                                href={`${process.env.NEXT_PUBLIC_STORAGE_URL}/${document.file_path}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors group"
                            >
                                <div className="p-2 bg-white dark:bg-zinc-700 rounded-lg shadow-sm group-hover:scale-105 transition-transform">
                                    <FileText size={18} className="text-blue-500" />
                                </div>
                                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate">
                                    View Document
                                </span>
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function InfoCard({ icon, label, value, capitalize = false }: { icon: React.ReactNode, label: string, value: string | React.ReactNode, capitalize?: boolean }) {
    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-start gap-4">
            <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-500">
                {icon}
            </div>
            <div>
                <p className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-1">
                    {label}
                </p>
                <p className={`font-medium text-zinc-900 dark:text-zinc-100 ${capitalize ? 'capitalize' : ''}`}>
                    {value}
                </p>
            </div>
        </div>
    );
}
