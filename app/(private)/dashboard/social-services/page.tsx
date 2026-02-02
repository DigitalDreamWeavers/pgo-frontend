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
import { ServiceType } from "./types";
import { Loader2 } from "lucide-react";
import { DocumentsTable } from "../_components/shared/DocumentsTable";
import { useUser } from "@/hooks/useUser";
import { Document } from "../types";

export default function SocialServicesPage() {
    const { accentColorValue } = useAccentColor();
    const { setCustomBreadcrumbs } = useBreadcrumb();
    const [activeServiceType, setActiveServiceType] = useState<ServiceType>("assistive-devices");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [editingRecord, setEditingRecord] = useState<any>(null);

    const { userRole, userDepartment, isSuperAdmin } = useUser();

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

    // Map services to Document type for DocumentsTable
    const tableDocuments = services.map(service => ({
        ...service,
        // Ensure categorySlug routes to: /dashboard/social-services/[type]/[id]
        categorySlug: `social-services/${activeServiceType}`,
        isOutgoing: false, // This ensures it uses the dashboard/[slug]/[id] route pattern
    })) as unknown as Document[];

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

                <DocumentsTable
                    documents={tableDocuments}
                    columns={activeCategory?.columns || []}
                    sortField={sortField}
                    sortDirection={sortDirection}
                    startIndex={startIndex}
                    onSort={handleSort}
                    onEdit={handleEditClick}
                    onStatusChange={() => { }}
                    onDelete={handleDeleteClick}
                    userDepartment={userDepartment}
                    userRole={userRole}
                    isSuperAdmin={isSuperAdmin}
                    isOutgoing={false}
                />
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
