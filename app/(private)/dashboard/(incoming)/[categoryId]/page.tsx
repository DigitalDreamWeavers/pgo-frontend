"use client";

import { useState, useEffect } from "react";
import { useParams, notFound, useRouter } from "next/navigation";

import { incomingCategories } from "../data";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { toast } from "sonner";

// Shared Components - Updated Paths
import { useCategoryDocuments } from "./_hooks/useCategoryDocuments";
import { useDocumentActions } from "./_hooks/useDocumentActions";
import { CategoryHeader } from "../../_components/category/CategoryHeader"; // Correct import path
import { DocumentsSearchAndFilters } from "../_components/DocumentsSearchAndFilters";
import { DocumentsPagination } from "../_components/DocumentsPagination";
import { DocumentsTable } from "../_components/DocumentsTable";
import { AddDocumentModal } from "../_components/AddDocumentModal";
import { DeleteConfirmationModal } from "../_components/DeleteConfirmationModal";
import { Document } from "../types";
import { DocumentRecord } from "@/lib/schemas";

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params.categoryId as string;
  const router = useRouter();
  const { setCustomBreadcrumbs } = useBreadcrumb();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [user, setUser] = useState<{ department: string; role: string } | null>(null);
  const userDepartment = user?.department || "";
  const userRole = user?.role || "";

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const parsedUser = userStr ? JSON.parse(userStr) : null;
    if (parsedUser) {
      // Use setTimeout to avoid synchronous setState in effect which triggers a lint error
      setTimeout(() => {
        setUser({
          department: parsedUser.department || "",
          role: parsedUser.role || ""
        });
      }, 0);
    }
  }, []);

  // Find category by ID
  const category = incomingCategories.find((cat) => cat.id === categoryId);

  // Access Control: Redirect if user doesn't belong to this category and isn't 'receiving' (Super Admin skips check)
  useEffect(() => {
    if (user && category) {
      const deptLower = userDepartment.toLowerCase();
      const roleLower = userRole.toLowerCase();
      const catNameLower = category.name.toLowerCase();

      const hasAccess =
        roleLower === 'super admin' ||
        deptLower === 'receiving' ||
        catNameLower === deptLower;

      if (!hasAccess) {
        toast.error("You don't have permission to access this category.");
        router.push("/dashboard");
      }
    }
  }, [user, category, router, userDepartment, userRole]);

  // Custom hook for all document-related logic
  const {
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
  } = useCategoryDocuments({ category, refreshTrigger });

  // Reused actions hook
  const { handleStatusChange, handleMarkComplete } = useDocumentActions({
    refreshData: () => setRefreshTrigger(prev => prev + 1)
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

  // Handlers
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
  const handleCancelDelete = () => setDeleteId(null);

  if (!category) {
    notFound();
  }

  return (
    <>
      <CategoryHeader category={category} />

      <DocumentsSearchAndFilters
        searchQuery={tableSearchQuery}
        onSearchChange={setTableSearchQuery}
        onAddDocument={() => {
          setEditingDocument(null);
          setShowAddModal(true);
        }}
        activeFilterCount={activeFilterCount}
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={resetFilters}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
      />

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
        />
      )}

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
        onSuccess={() => setRefreshTrigger((prev) => prev + 1)}
        initialCategory={category.name}
        editData={editingDocument as unknown as DocumentRecord}
        userDepartment={userDepartment}
      />

      <DeleteConfirmationModal
        isOpen={!!deleteId}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </>
  );
}
