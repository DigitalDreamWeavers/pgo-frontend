"use strict";

import { useMemo, useState } from "react";
import {
    Search,
    ChevronLeft,
    ChevronRight,
    Eye,
    FileEdit,
    Trash2,
    Loader2
} from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface Column<T> {
    key: keyof T | string;
    label: string;
    render?: (item: T) => React.ReactNode;
}

interface OutgoingTableProps<T> {
    data: T[];
    columns: Column<T>[];
    title: string;
    onAdd: () => void;
    isLoading?: boolean;
}

export function OutgoingTable<T extends { id: string | number }>({
    data,
    columns,
    title,
    onAdd,
    isLoading = false,
}: OutgoingTableProps<T>) {
    const { accentColorValue } = useAccentColor();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Filter data based on search
    const filteredData = useMemo(() => {
        if (!searchQuery) return data;
        const lowerQuery = searchQuery.toLowerCase();
        return data.filter((item) =>
            Object.values(item).some((val) =>
                String(val).toLowerCase().includes(lowerQuery)
            )
        );
    }, [data, searchQuery]);

    // Pagination
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredData.slice(start, start + itemsPerPage);
    }, [filteredData, currentPage]);

    return (
        <div className="space-y-4">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <h2 className="text-2xl font-semibold text-zinc-800 dark:text-zinc-100 font-cinzel">
                    {title}
                </h2>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-initial min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                            type="text"
                            placeholder="Search documents..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:focus:ring-zinc-700"
                        />
                    </div>
                    <button
                        onClick={onAdd}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-transform active:scale-95 shadow-lg shadow-zinc-200/50 dark:shadow-black/20"
                        style={{ backgroundColor: accentColorValue }}
                    >
                        <span>+ Add Document</span>
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-medium border-b border-zinc-200 dark:border-zinc-800">
                            <tr>
                                {columns.map((col, idx) => (
                                    <th key={idx} className="px-6 py-4 whitespace-nowrap">
                                        {col.label}
                                    </th>
                                ))}
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={columns.length + 1} className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 className="w-8 h-8 animate-spin" style={{ color: accentColorValue }} />
                                            <p className="text-sm text-zinc-500 font-medium">Loading documents...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedData.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length + 1} className="px-6 py-8 text-center text-zinc-500">
                                        No documents found.
                                    </td>
                                </tr>
                            ) : (
                                paginatedData.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="group hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                                    >
                                        {columns.map((col, colIdx) => (
                                            <td key={colIdx} className="px-6 py-4 text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                                                {col.render ? col.render(item) : String(item[col.key as keyof T] || "-")}
                                            </td>
                                        ))}
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-1 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors" title="View">
                                                    <Eye size={16} />
                                                </button>
                                                <button className="p-1 hover:text-blue-500 transition-colors" title="Edit">
                                                    <FileEdit size={16} />
                                                </button>
                                                <button className="p-1 hover:text-red-500 transition-colors" title="Delete">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <p className="text-sm text-zinc-500">
                        Showing <span className="font-medium text-zinc-700 dark:text-zinc-300">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-zinc-700 dark:text-zinc-300">{Math.min(currentPage * itemsPerPage, filteredData.length)}</span> of <span className="font-medium text-zinc-700 dark:text-zinc-300">{filteredData.length}</span> results
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 disabled:opacity-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 disabled:opacity-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
