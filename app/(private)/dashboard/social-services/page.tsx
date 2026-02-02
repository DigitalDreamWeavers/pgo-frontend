"use client";

import { useState, useEffect } from "react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { useSocialServices } from "./_hooks/useSocialServices";
import { AddSocialServiceModal } from "./_components/AddSocialServiceModal";
import { DocumentsPagination } from "../_components/shared/DocumentsPagination";
import { UnifiedSearchAndFilters } from "@/components/common/UnifiedSearchAndFilters";
import { DeleteConfirmationModal } from "../_components/shared/DeleteConfirmationModal";
import { serviceCategories } from "./data";
import { ServiceType, ServiceCategory } from "./types";
import { DocumentFilters } from "../types";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function SocialServicesPage() {
    const { accentColorValue } = useAccentColor();
    const { setCustomBreadcrumbs } = useBreadcrumb();
    const [activeServiceType, setActiveServiceType] = useState<ServiceType>("assistive-devices");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [editingRecord, setEditingRecord] = useState<any>(null);

    const activeCategory = serviceCategories.find((cat) => cat.id === activeServiceType);

    const {
        services,
        isLoading,
        refresh,
        searchQuery,
        setSearchQuery,
        handleSort,
        sortField,
        sortDirection,
        currentPage,
        setCurrentPage,
        itemsPerPage,
        setItemsPerPage,
        totalPages,
        startIndex,
        endIndex,
        totalCount,
        deleteService,
        isDeleting,
        filters,
        handleFilterChange,
        resetFilters,
        activeFilterCount,
    } = useSocialServices({ serviceType: activeServiceType });

    useEffect(() => {
        setCustomBreadcrumbs([
            { label: "Home", href: "/dashboard" },
            { label: "Social Services" },
        ]);
        return () => setCustomBreadcrumbs(null);
    }, [setCustomBreadcrumbs]);

    const handleServiceTypeChange = (type: ServiceType) => {
        setActiveServiceType(type);
        setCurrentPage(1);
    };

    const handleAddClick = () => {
        setEditingRecord(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (record: any) => {
        setEditingRecord(record);
        setIsModalOpen(true);
    };

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
    };

    const handleConfirmDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteService(deleteId);
            setDeleteId(null);
        } catch (error) {
            // Error already handled in hook
        }
    };

    return (
        <>
            <div className="mb-6">
                <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-100 font-cinzel mb-1">
                    Social Services
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Manage and track social assistance programs
                </p>
            </div>

            {/* Service Type Tabs */}
            <div className="mb-6 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex gap-4 overflow-x-auto pb-px">
                    {serviceCategories.map((category) => (
                        <button
                            key={category.id}
                            onClick={() => handleServiceTypeChange(category.id)}
                            className={`px-6 py-3 text-sm font-medium transition-all whitespace-nowrap rounded-t-lg ${activeServiceType === category.id
                                ? "border-b-2 text-zinc-900 dark:text-zinc-100"
                                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
                                }`}
                            style={{
                                borderBottomColor: activeServiceType === category.id ? accentColorValue : "transparent",
                            }}
                        >
                            <span className="mr-2">{category.icon}</span>
                            {category.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Service Description */}
            {activeCategory && (
                <div className="mb-6 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">{activeCategory.description}</p>
                </div>
            )}

            {/* Search and Filters */}
            <UnifiedSearchAndFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                actions={
                    <button
                        onClick={handleAddClick}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium whitespace-nowrap transition-all hover:shadow-lg text-white"
                        style={{
                            backgroundColor: accentColorValue,
                            borderColor: accentColorValue,
                        }}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span>Add Record</span>
                    </button>
                }
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetFilters={resetFilters}
                activeFilterCount={activeFilterCount}
            />

            {/* Table */}
            <div className="relative min-h-[400px] mt-6">
                {isLoading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 dark:bg-zinc-900/50 backdrop-blur-[1px] rounded-xl">
                        <div className="flex flex-col items-center gap-3">
                            <Loader2 className="w-10 h-10 animate-spin" style={{ color: accentColorValue }} />
                            <p className="text-sm font-medium text-zinc-500">Loading records...</p>
                        </div>
                    </div>
                )}

                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider w-16">
                                        #
                                    </th>
                                    {activeCategory?.columns.map((column) => (
                                        <th
                                            key={column.key}
                                            className={`px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider ${column.width || ""}`}
                                        >
                                            {column.sortable ? (
                                                <button
                                                    onClick={() => handleSort(column.key)}
                                                    className="flex items-center gap-1 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
                                                >
                                                    {column.label}
                                                    <SortIcon field={column.key} sortField={sortField} sortDirection={sortDirection} />
                                                </button>
                                            ) : (
                                                column.label
                                            )}
                                        </th>
                                    ))}
                                    <th className="px-4 py-3 text-right text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider w-24">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                                {services.length === 0 ? (
                                    <tr>
                                        <td colSpan={activeCategory?.columns.length || 1 + 2} className="px-4 py-12 text-center text-zinc-500 dark:text-zinc-400">
                                            No records found
                                        </td>
                                    </tr>
                                ) : (
                                    services.map((service: any, index) => (
                                        <tr
                                            key={service.id}
                                            className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors cursor-pointer"
                                            onClick={() => handleEditClick(service)}
                                        >
                                            <td className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                                                {startIndex + index + 1}
                                            </td>
                                            {activeCategory?.columns.map((column) => (
                                                <td key={column.key} className="px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100">
                                                    <div className="truncate max-w-xs" title={service[column.key]}>
                                                        {column.key === "status" ? (
                                                            <span
                                                                className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${service[column.key]?.toLowerCase() === "received"
                                                                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                                                    : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                                                    }`}
                                                            >
                                                                {service[column.key] || "-"}
                                                            </span>
                                                        ) : (
                                                            service[column.key] || "-"
                                                        )}
                                                    </div>
                                                </td>
                                            ))}
                                            <td className="px-4 py-3 text-sm text-right">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteClick(service.id);
                                                    }}
                                                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Pagination */}
            <DocumentsPagination
                currentPage={currentPage}
                totalPages={totalPages}
                itemsPerPage={itemsPerPage}
                startIndex={startIndex}
                endIndex={endIndex}
                totalItems={totalCount}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(items) => {
                    setItemsPerPage(items);
                    setCurrentPage(1);
                }}
            />

            {/* Modals */}
            <AddSocialServiceModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingRecord(null);
                }}
                onSuccess={refresh}
                serviceType={activeServiceType}
                editData={editingRecord}
            />

            <DeleteConfirmationModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </>
    );
}

// Sort Icon Component
function SortIcon({ field, sortField, sortDirection }: { field: string; sortField: string | null; sortDirection: "asc" | "desc" }) {
    if (sortField !== field) {
        return (
            <svg className="w-4 h-4 opacity-0 group-hover:opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
            </svg>
        );
    }

    return sortDirection === "asc" ? (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
    ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
    );
}
