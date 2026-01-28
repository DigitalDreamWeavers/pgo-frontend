"use client";

import { SmsLog } from "@/hooks/useSmsLogs";
import { MessageSquare, CheckCircle2, XCircle, Clock } from "lucide-react";

interface SmsLogsTableProps {
    logs: SmsLog[];
    isLoading: boolean;
    accentColor: string;
}

function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function truncateMessage(message: string, maxLength = 50): string {
    if (message.length <= maxLength) return message;
    return message.slice(0, maxLength) + "...";
}

function StatusBadge({ status }: { status: string }) {
    const isApproved = status.toLowerCase() === "approved";

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${isApproved
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                }`}
        >
            {isApproved ? (
                <CheckCircle2 size={12} />
            ) : (
                <XCircle size={12} />
            )}
            {status}
        </span>
    );
}

function LoadingSkeleton() {
    return (
        <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/30 rounded-xl animate-pulse"
                >
                    <div className="w-10 h-10 bg-zinc-200 dark:bg-zinc-700 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-1/3" />
                        <div className="h-3 bg-zinc-200 dark:bg-zinc-700 rounded w-2/3" />
                    </div>
                    <div className="h-6 w-16 bg-zinc-200 dark:bg-zinc-700 rounded-full" />
                </div>
            ))}
        </div>
    );
}

function EmptyState({ accentColor }: { accentColor: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            <div
                className="p-4 rounded-2xl mb-4"
                style={{ backgroundColor: `${accentColor}15` }}
            >
                <MessageSquare size={32} style={{ color: accentColor }} />
            </div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                No messages sent
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xs">
                Messages you send will appear here. Try sending an SMS using the button in the header.
            </p>
        </div>
    );
}

export function SmsLogsTable({ logs, isLoading, accentColor }: SmsLogsTableProps) {
    if (isLoading) {
        return <LoadingSkeleton />;
    }

    if (logs.length === 0) {
        return <EmptyState accentColor={accentColor} />;
    }

    return (
        <div className="space-y-2">
            {/* Desktop Table Header */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                <div className="col-span-3">Recipient</div>
                <div className="col-span-4">Message</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1 text-right">Cost</div>
                <div className="col-span-2 text-right">Date</div>
            </div>

            {/* Log Items */}
            <div className="space-y-2">
                {logs.map((log) => (
                    <div
                        key={log.id}
                        className="bg-zinc-50 dark:bg-zinc-800/30 rounded-xl p-4 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors"
                    >
                        {/* Desktop View */}
                        <div className="hidden md:grid grid-cols-12 gap-4 items-center">
                            <div className="col-span-3">
                                <p className="font-medium text-zinc-900 dark:text-zinc-100 text-sm">
                                    {log.recipient}
                                </p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                    {log.name}
                                </p>
                            </div>
                            <div className="col-span-4">
                                <p className="text-sm text-zinc-700 dark:text-zinc-300">
                                    {truncateMessage(log.message)}
                                </p>
                            </div>
                            <div className="col-span-2">
                                <StatusBadge status={log.status} />
                            </div>
                            <div className="col-span-1 text-right">
                                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    ₱{Number(log.credit_amount).toFixed(2)}
                                </span>
                            </div>
                            <div className="col-span-2 text-right">
                                <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-end gap-1">
                                    <Clock size={12} />
                                    {formatDate(log.created_at)}
                                </span>
                            </div>
                        </div>

                        {/* Mobile View */}
                        <div className="md:hidden space-y-3">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="font-medium text-zinc-900 dark:text-zinc-100 text-sm">
                                        {log.recipient}
                                    </p>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        {log.name}
                                    </p>
                                </div>
                                <StatusBadge status={log.status} />
                            </div>
                            <p className="text-sm text-zinc-700 dark:text-zinc-300">
                                {truncateMessage(log.message, 80)}
                            </p>
                            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                                <span className="flex items-center gap-1">
                                    <Clock size={12} />
                                    {formatDate(log.created_at)}
                                </span>
                                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                                    ₱{Number(log.credit_amount).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
