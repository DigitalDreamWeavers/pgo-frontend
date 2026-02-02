"use client";

import { useState, useEffect } from "react";
import { useParams, notFound, useRouter } from "next/navigation";

import { incomingCategories } from "../data";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { toast } from "sonner";

// Shared Components - Updated Paths
import { useCategoryDocuments } from "./_hooks/useCategoryDocuments";
import { useDocumentActions } from "./_hooks/useDocumentActions";
import { CategoryHeader } from "../../_components/category/CategoryHeader";
import { UnifiedSearchAndFilters } from "@/components/common/UnifiedSearchAndFilters";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { DocumentsPagination } from "../../_components/shared/DocumentsPagination";
import { DocumentsTable } from "../../_components/shared/DocumentsTable";
import { AddDocumentModal } from "../_components/AddDocumentModal";
import { DeleteConfirmationModal } from "../../_components/shared/DeleteConfirmationModal";
import { Document } from "../../types";
import { DocumentRecord } from "@/lib/schemas";
import { Loader2 } from "lucide-react";

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params.categoryId as string;
  const router = useRouter();
  const { setCustomBreadcrumbs } = useBreadcrumb();
  const { accentColorValue } = useAccentColor();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [user, setUser] = useState<{ department: string; role: string } | null>(null);

  // Find category by ID
  const category = incomingCategories.find((cat) => cat.id === categoryId);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const parsedUser = userStr ? JSON.parse(userStr) : null;
    if (parsedUser) {
      setTimeout(() => {
        setUser({
          department: parsedUser.department || "",
          role: parsedUser.role || ""
        });
      }, 0);
    }
  }, []);

  // Access Control: Redirect if user doesn't belong to this category and isn't 'receiving' (Super Admin skips check)
  useEffect(() => {
    if (user && category) {
      const deptLower = (user.department || "").toLowerCase();
      const roleLower = (user.role || "").toLowerCase();
      const catNameLower = category.name.toLowerCase();

      const hasAccess =
        roleLower === 'super admin' ||
        deptLower === 'receiving' ||
        catNameLower === deptLower ||
        category.id === "receiving";

      if (!hasAccess) {
        toast.error("You don't have permission to access this category.");
        router.push("/dashboard");
      }
    }
  }, [user, category, router]);

  // Custom hook for all document-related logic
  const {
    isLoading,
    refresh,
    isDeleting,
    handleDeleteDocument,
    tableSearchQuery,
    setTableSearchQuery,
    filters,
    handleFilterChange,
    resetFilters,
    sortField,
    sortDirection,
    handleSort,
    paginatedDocuments,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    totalPages,
    startIndex,
    endIndex,
    totalCount,
    activeFilterCount,
  } = useCategoryDocuments({ category, refreshTrigger: 0 });

  // Reused actions hook
  const { handleStatusChange, handleMarkComplete } = useDocumentActions({
    refreshData: refresh
  });

  // Set breadcrumbs
  useEffect(() => {
    if (category) {
      setCustomBreadcrumbs([
        { label: "Home", href: "/dashboard" },
        { label: category.name },
      ]);
    }
    return () => setCustomBreadcrumbs(null);
  }, [category, setCustomBreadcrumbs]);

  const handleDeleteClick = (documentId: string) => setDeleteId(documentId);

  const handleEditClick = (document: Document) => {
    setEditingDocument(document);
    setShowAddModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await handleDeleteDocument(deleteId);
      toast.success("Document deleted successfully");
      setDeleteId(null);
    } catch (err) {
      const error = err as Error;
      toast.error(error.message || "Failed to delete document");
    }
  };

  if (!category) {
    notFound();
  }

  const userRole = user?.role || "";
  const userDepartment = user?.department || "";
  const canAdd = userRole.toLowerCase() === 'super admin' || userDepartment.toLowerCase().includes('receiving');

  return (
    <>
      <CategoryHeader category={category} />

      <UnifiedSearchAndFilters
        searchQuery={tableSearchQuery}
        onSearchChange={setTableSearchQuery}
        actions={
          canAdd ? (
            <button
              onClick={() => {
                setEditingDocument(null);
                setShowAddModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium whitespace-nowrap transition-all hover:shadow-lg text-white"
              style={{
                backgroundColor: accentColorValue,
                borderColor: accentColorValue,
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Document</span>
            </button>
          ) : null
        }
        activeFilterCount={activeFilterCount}
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={resetFilters}
      />

      <div className="relative min-h-[400px]">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 dark:bg-zinc-900/50 backdrop-blur-[1px] rounded-xl">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-10 h-10 animate-spin" style={{ color: accentColorValue }} />
              <p className="text-sm font-medium text-zinc-500">Loading documents...</p>
            </div>
          </div>
        )}

        {category?.columns && (
          <DocumentsTable
            documents={paginatedDocuments}
            columns={category.columns}
            sortField={sortField}
            sortDirection={sortDirection}
            startIndex={startIndex}
            onSort={handleSort}
            onEdit={handleEditClick}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteClick}
            onMarkComplete={handleMarkComplete}
            userDepartment={userDepartment}
            userRole={userRole}
            isOutgoing={false}
          />
        )}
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

      <AddDocumentModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingDocument(null);
        }}
        onSuccess={refresh}
        initialCategory={category.name}
        editData={editingDocument as unknown as DocumentRecord}
        userDepartment={userDepartment}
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
