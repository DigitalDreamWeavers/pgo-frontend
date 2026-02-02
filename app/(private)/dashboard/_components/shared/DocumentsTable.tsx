"use client";

import { Document, ColumnDef } from "../../types";
import { getStatusColor, getPriorityColor } from "../../utils/documentUtils";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useRouter, useParams, usePathname } from "next/navigation";
import { DocumentsRowActions } from "./DocumentsRowActions";
import { Priority } from "@/lib/constants";

interface DocumentsTableProps {
    documents: Document[];
    columns: ColumnDef[];
    sortField: string | null;
    sortDirection: "asc" | "desc";
    startIndex: number;
    onSort: (field: string) => void;
    onEdit: (document: Document) => void;
    onStatusChange: (document: Document, newStatus: string) => void;
    onDelete: (documentId: string) => void;
    onMarkComplete?: (document: Document) => void;
    userDepartment: string;
    userRole?: string;
    isSuperAdmin?: boolean;
    isOutgoing?: boolean;
}

export function DocumentsTable({
    documents,
    columns,
    sortField,
    sortDirection,
    startIndex,
    onSort,
    onEdit,
    onStatusChange,
    onDelete,
    onMarkComplete,
    userDepartment,
    userRole,
    isSuperAdmin = false,
    isOutgoing = false,
}: DocumentsTableProps) {
    const { accentColorValue } = useAccentColor();
    const router = useRouter();
    const params = useParams();
    const categoryId = params.categoryId as string;

    const isReceiving = userDepartment.toLowerCase() === 'receiving';

    const SortIcon = ({ field }: { field: string }) => {
        if (sortField !== field) return null;
        return (
            <svg
                className={`w-4 h-4 ${sortDirection === "desc" ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                style={{ color: accentColorValue }}
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 15l7-7 7 7"
                />
            </svg>
        );
    };

    const renderCellValue = (doc: Document, column: ColumnDef, index: number) => {
        if (column.key === 'no') {
            return startIndex + index + 1;
        }

        const value = doc[column.key];

        if (column.key === 'status') {
            const statusColor = getStatusColor(value);
            return (
                <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${statusColor}`}
                >
                    {value}
                </span>
            );
        }

        if (column.key === 'priority') {
            const priorityColor = getPriorityColor(value as Priority);
            return (
                <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${priorityColor}`}
                >
                    {value}
                </span>
            );
        }

        if (column.key === 'remarks') {
            const latestRemark = doc.remarksHistory && doc.remarksHistory.length > 0
                ? doc.remarksHistory[doc.remarksHistory.length - 1]
                : null;

            const displayRemark = latestRemark ? latestRemark.remark : (value || '-');

            return (
                <div className="flex flex-col gap-1 py-1 min-w-[150px]">
                    <span className="text-zinc-900 dark:text-zinc-100 font-medium line-clamp-2 leading-relaxed">
                        {displayRemark}
                    </span>
                    {latestRemark && (
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-700/50 uppercase tracking-tight">
                                {latestRemark.user?.department || 'System'}
                            </span>
                            <span className="text-[10px] text-zinc-400 font-medium tracking-tight">
                                {new Date(latestRemark.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    )}
                </div>
            );
        }

        if (column.key === 'approvedAmount' && typeof value === 'number') {
            return `₱${value.toLocaleString()}`;
        }

        return value || '-';
    };





    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm print:border-none print:shadow-none print:rounded-none print:bg-transparent">
            <div className="overflow-x-auto rounded-xl">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 print:bg-transparent print:border-b-2 print:border-zinc-400">
                            {columns.map((column) => (
                                <th key={column.key} className="px-4 sm:px-6 py-4 text-left">
                                    {/* Web view: Interactive button */}
                                    <div className="print:hidden">
                                        <button
                                            onClick={() => onSort(column.key)}
                                            className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wide hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                                        >
                                            {column.label}
                                            <SortIcon field={column.key} />
                                        </button>
                                    </div>
                                    {/* Print view: Static text */}
                                    <div className="hidden print:block text-[11px] font-bold text-black uppercase tracking-wider">
                                        {column.label}
                                    </div>
                                </th>
                            ))}
                            <th className="px-4 sm:px-6 py-4 text-right print:!hidden">
                                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wide">
                                    Actions
                                </span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 print:divide-zinc-200">
                        {documents.length > 0 ? (
                            documents.map((document, index) => (
                                <tr
                                    key={document.id}
                                    onClick={() => {
                                        const isDocOutgoing = document.isOutgoing || isOutgoing;
                                        const slug = document.categorySlug || categoryId;
                                        const detailPath = isDocOutgoing
                                            ? `/dashboard/outgoing/${slug}/${document.id}`
                                            : `/dashboard/${slug}/${document.id}`;
                                        router.push(detailPath);
                                    }}
                                    className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer group/row print:border-b print:border-zinc-100"
                                >
                                    {columns.map((column) => (
                                        <td key={column.key} className="px-4 sm:px-6 py-4">
                                            <span className="text-sm text-zinc-700 dark:text-zinc-300 print:text-black">
                                                {renderCellValue(document, column, index)}
                                            </span>
                                        </td>
                                    ))}
                                    <td className="px-4 sm:px-6 py-4 text-right print:!hidden">
                                        <DocumentsRowActions
                                            doc={document}
                                            onEdit={onEdit}
                                            onStatusChange={onStatusChange}
                                            onDelete={onDelete}
                                            onMarkComplete={onMarkComplete}
                                            isReceiving={isReceiving}
                                            isSuperAdmin={isSuperAdmin}
                                        />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length + 1} className="px-4 sm:px-6 py-12 text-center">
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                        No documents found matching your search.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
