"use client";

import { Document } from "../../types";
import { getStatusColor, getPriorityColor } from "../../utils/documentUtils";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { ColumnDef } from "../../(incoming)/data"; // Adjust path if needed or move data to shared
import { useRouter, useParams, usePathname } from "next/navigation";
import { MoreHorizontal, Edit2, Trash2, RefreshCcw, ChevronRight, Printer } from "lucide-react";
import { useState, useRef } from "react";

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
    userDepartment: string;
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
    userDepartment,
}: DocumentsTableProps) {
    const { accentColorValue } = useAccentColor();
    const router = useRouter();
    const params = useParams();
    const pathname = usePathname();
    const categoryId = params.categoryId as string;
    const isOutgoing = pathname.includes('/outgoing'); // Basic check if in outgoing tab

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
            const statusColor = getStatusColor(value as any);
            return (
                <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${statusColor}`}
                >
                    {value}
                </span>
            );
        }

        if (column.key === 'priority') {
            const priorityColor = getPriorityColor(value as any);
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

    const STATUS_OPTIONS = [
        "pending",
        "on process",
        "served",
        "for releasing",
        "approved",
        "disapproved",
    ];

    const RowActions = ({ doc }: { doc: Document }) => {
        const [isOpen, setIsOpen] = useState(false);
        const [showStatusPicker, setShowStatusPicker] = useState(false);
        const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
        const triggerRef = useRef<HTMLButtonElement>(null);

        const toggleMenu = (e: React.MouseEvent) => {
            e.stopPropagation();
            if (!isOpen && triggerRef.current) {
                const rect = triggerRef.current.getBoundingClientRect();
                setMenuPosition({
                    top: rect.bottom + window.scrollY,
                    left: rect.right + window.scrollX,
                });
            }
            setIsOpen(!isOpen);
            setShowStatusPicker(false);
        };

        const handleAction = (e: React.MouseEvent, action: () => void) => {
            e.stopPropagation();
            action();
            setIsOpen(false);
        };

        const handlePrint = (e: React.MouseEvent) => {
            e.stopPropagation();
            // Placeholder for print functionality
            // In a real app, this might open a print preview, generate a PDF, or trigger window.print()
            // For now, we'll just show a toast or rely on existing print infrastructure if any.
            import("sonner").then(({ toast }) => {
                toast.info(`Preparing print for Document: ${doc.code || doc.id}`);
                // window.print(); // Example
            });
        };

        // If it's the Outgoing tab, show only the print button
        if (isOutgoing) {
            return (
                <div className="flex justify-end pr-2 print:hidden">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/dashboard/outgoing/${categoryId}/${doc.id}`);
                        }}
                        className="p-2.5 rounded-xl text-zinc-500 hover:text-white transition-all hover:bg-zinc-900 dark:hover:bg-zinc-100 dark:hover:text-zinc-900 border border-zinc-200 dark:border-zinc-800 group/print"
                        title="View Details"
                        style={{
                            backgroundColor: 'transparent',
                            borderColor: 'transparent'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = accentColorValue;
                            e.currentTarget.style.borderColor = accentColorValue;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.borderColor = 'transparent';
                        }}
                    >
                        <ChevronRight size={18} className="group-hover/print:scale-110 transition-transform" />
                    </button>
                </div>
            );
        }

        // If it's the Outgoing tab, we only show actions if we decide to allow it.
        // Given the previous requirement of "Read-Only", we might hide the whole Action column or just disable buttons.
        // However, the user said "follow the same UI", which includes the Action column in the screenshot.
        // I will show it but maybe restrict functionality.

        const showHeaderActions = !isOutgoing || isReceiving;

        return (
            <div className="flex justify-end">
                <button
                    ref={triggerRef}
                    onClick={toggleMenu}
                    className={`p-2 rounded-xl transition-all ${isOpen
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-inner'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                        }`}
                >
                    <MoreHorizontal size={20} />
                </button>

                {isOpen && (
                    <>
                        <div
                            className="fixed inset-0 z-[100] bg-black/5 dark:bg-black/20"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsOpen(false);
                            }}
                        />

                        <div
                            className="fixed z-[110] w-64 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-visible divide-y divide-zinc-100 dark:divide-zinc-800 animate-in fade-in zoom-in duration-200"
                            style={{
                                top: `${menuPosition.top + 8}px`,
                                left: `${menuPosition.left - 256}px`,
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="p-1.5">
                                <button
                                    onClick={(e) => handleAction(e, () => onEdit(doc))}
                                    disabled={isOutgoing}
                                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all group/btn disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg group-hover/btn:bg-zinc-200 dark:group-hover/btn:bg-zinc-700 transition-colors font-bold">
                                        <Edit2 size={16} className="text-zinc-500 dark:text-zinc-400" />
                                    </div>
                                    <span>Edit Document</span>
                                </button>

                                {isReceiving && (
                                    <div className="relative group/status">
                                        <button
                                            onMouseEnter={() => setShowStatusPicker(true)}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setShowStatusPicker(!showStatusPicker);
                                            }}
                                            disabled={isOutgoing}
                                            className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all group/btn disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg group-hover/btn:bg-zinc-200 dark:group-hover/btn:bg-zinc-700 transition-colors font-bold">
                                                    <RefreshCcw size={16} className="text-zinc-500 dark:text-zinc-400" />
                                                </div>
                                                <span>Change Status</span>
                                            </div>
                                            <ChevronRight size={14} className={`text-zinc-400 transition-transform ${showStatusPicker ? 'rotate-90' : ''}`} />
                                        </button>

                                        {showStatusPicker && !isOutgoing && (
                                            <div className="absolute right-full top-0 mr-2 w-48 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden p-1.5 animate-in fade-in slide-in-from-right-2 duration-200">
                                                <div className="px-3 py-1.5 border-b border-zinc-100 dark:border-zinc-800 mb-1">
                                                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Select Status</span>
                                                </div>
                                                {STATUS_OPTIONS.map((status) => (
                                                    <button
                                                        key={status}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onStatusChange(doc, status);
                                                            setIsOpen(false);
                                                            setShowStatusPicker(false);
                                                        }}
                                                        className="w-full text-left px-3 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all flex items-center gap-2.5 group/opt"
                                                    >
                                                        <div className={`w-2 h-2 rounded-full ring-2 ring-offset-2 ring-transparent group-hover/opt:ring-zinc-200 dark:group-hover/opt:ring-zinc-700 transition-all ${getStatusColor(status as any).split(' ')[0].replace('bg-', 'bg-').replace('-100', '-500')}`} />
                                                        <span className="capitalize">{status}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {isReceiving && (
                                <div className="p-1.5">
                                    <button
                                        onClick={(e) => handleAction(e, () => onDelete(doc.id))}
                                        disabled={isOutgoing}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all group/btn disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <div className="p-2 bg-red-100/50 dark:bg-red-900/30 rounded-lg group-hover/btn:bg-red-100 dark:group-hover/btn:bg-red-900/50 transition-colors text-red-600 dark:text-red-400 font-bold">
                                            <Trash2 size={16} />
                                        </div>
                                        <span>Delete Record</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        );
    };

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden print:border-none print:shadow-none print:rounded-none print:bg-transparent">
            <div className="overflow-x-auto">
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
                                    onClick={() => router.push(`${isOutgoing ? '/dashboard/outgoing' : '/dashboard'}/${categoryId}/${document.id}`)}
                                    className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer group/row print:border-b print:border-zinc-100"
                                >
                                    {columns.map((column) => (
                                        <td key={column.key} className="px-4 sm:px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm text-zinc-700 dark:text-zinc-300 print:text-black">
                                                {renderCellValue(document, column, index)}
                                            </span>
                                        </td>
                                    ))}
                                    <td className="px-4 sm:px-6 py-4 text-right print:!hidden">
                                        <RowActions doc={document} />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length + 1} className="px-4 sm:px-6 py-12 text-center text-zinc-500">
                                    No documents found matching your search.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
