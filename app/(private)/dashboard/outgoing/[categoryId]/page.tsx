"use client";

import { useState } from "react";
import { useParams, notFound } from "next/navigation";
import { outgoingCategories } from "../data";
import { useOutgoingCategoryDocuments } from "../_hooks/useOutgoingCategoryDocuments";
import { DocumentsTable } from "../../_components/shared/DocumentsTable";
import { DocumentsPagination } from "../../_components/shared/DocumentsPagination";
import { AddOutgoingModal } from "../_components/AddOutgoingModal";
import { UnifiedSearchAndFilters } from "@/components/common/UnifiedSearchAndFilters";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { Loader2 } from "lucide-react";
import { Document } from "../../types";
import { toast } from "sonner";
import { DeleteConfirmationModal } from "../../_components/shared/DeleteConfirmationModal";

export default function OutgoingCategoryPage() {
    const params = useParams();
    // const router = useRouter(); // Unused
    const categoryId = params.categoryId as string;
    const { accentColorValue } = useAccentColor();

    const category = outgoingCategories.find((cat) => cat.id === categoryId);

    const [user, setUser] = useState<{ department: string; role: string } | null>(null);

    useState(() => {
        if (typeof window !== 'undefined') {
            const userStr = localStorage.getItem('user');
            const parsedUser = userStr ? JSON.parse(userStr) : null;
            if (parsedUser) {
                setUser({
                    department: parsedUser.department || "",
                    role: parsedUser.role || ""
                });
            }
        }
    });

    if (!category) {
        notFound();
    }

    const {
        documents,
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
        deleteDocument,
        filters,
        handleFilterChange,
        resetFilters,
        activeFilterCount
    } = useOutgoingCategoryDocuments({ category });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
    };

    const handleConfirmDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await deleteDocument(Number(deleteId));
            toast.success("Document deleted successfully");
            setDeleteId(null);
        } catch (error) {
            toast.error("Failed to delete document");
        } finally {
            setIsDeleting(false);
        }
    };

    // Cast OutgoingDocument to Document for compatibility with DocumentsTable
    // Important: ensure id is handled correctly (string vs number)
    const tableDocuments = documents.map((doc: any) => ({
        ...doc,
        status: doc.status || 'completed', // Default status if missing, or map from backend
        // Add other required fields if missing in OutgoingDocument but required by Document
    })) as unknown as Document[];

    const userRole = user?.role || "";
    const userDepartment = user?.department || "";

    return (
        <>
            <div className="mb-6">
                <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-100 font-cinzel mb-1">
                    {category.name}
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    {category.description}
                </p>
            </div>

            <UnifiedSearchAndFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                actions={
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium whitespace-nowrap transition-all hover:shadow-lg text-white"
                        style={{
                            backgroundColor: accentColorValue,
                            borderColor: accentColorValue,
                        }}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span>Add {category.name}</span>
                    </button>
                }
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetFilters={resetFilters}
                activeFilterCount={activeFilterCount}
            />

            <div className="relative min-h-[400px] mt-6">
                {isLoading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 dark:bg-zinc-900/50 backdrop-blur-[1px] rounded-xl">
                        <div className="flex flex-col items-center gap-3">
                            <Loader2 className="w-10 h-10 animate-spin" style={{ color: accentColorValue }} />
                            <p className="text-sm font-medium text-zinc-500">Loading documents...</p>
                        </div>
                    </div>
                )}

                <DocumentsTable
                    documents={tableDocuments}
                    columns={category.columns}
                    sortField={sortField}
                    sortDirection={sortDirection}
                    startIndex={startIndex}
                    onSort={handleSort}
                    onEdit={() => { }} // TODO: Implement Edit
                    onStatusChange={() => { }} // Outgoing might not have status change same as Incoming
                    onDelete={handleDeleteClick}
                    userDepartment={userDepartment}
                    userRole={userRole}
                />
            </div>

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

            <AddOutgoingModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={refresh}
                category={category.name as any} // Cast to match AddOutgoingModal props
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
