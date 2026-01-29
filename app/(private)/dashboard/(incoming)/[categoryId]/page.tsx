"use client";

import { useState, useEffect } from "react";
import { useParams, notFound, useRouter } from "next/navigation";

import { incomingCategories } from "../data";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { toast } from "sonner";

// Shared Components
import { useCategoryDocuments } from "../../_hooks/useCategoryDocuments";
import { CategoryHeader } from "../../_components/category/CategoryHeader";
import { CategoryFilters } from "../../_components/category/CategoryFilters";
import { CategoryPagination } from "../../_components/category/CategoryPagination";
import { DocumentsTable } from "../../_components/category/DocumentsTable";
import { AddDocumentModal } from "../../_components/category/AddDocumentModal";
import { DeleteConfirmationModal } from "../../_components/category/DeleteConfirmationModal";

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params.categoryId as string;
  const router = useRouter();
  const { accentColorValue } = useAccentColor();
  const { setCustomBreadcrumbs } = useBreadcrumb();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [user, setUser] = useState<{ department: string; role: string } | null>(null);
  const userDepartment = user?.department || "";
  const userRole = user?.role || "";

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const parsedUser = userStr ? JSON.parse(userStr) : null;
    if (parsedUser) {
      setUser({
        department: parsedUser.department || "",
        role: parsedUser.role || ""
      });
    }
  }, []);

  // Find category by ID
  const category = incomingCategories.find((cat) => cat.id === categoryId);
  const isReceivingCategory = categoryId === 'receiving';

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
    isLoading,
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
  const handleEditClick = (document: any) => {
    setEditingDocument(document);
    setShowAddModal(true);
  };

  const handleStatusChange = async (document: any, newStatus: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/my-department/records/${document.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      toast.success("Status updated successfully");
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const handleMarkComplete = async (document: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/receiving-records/${document.id}/complete`, {
        method: "PUT",
        headers: {
          "Accept": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to mark as completed");
      }

      toast.success("Record marked as completed (Final Log)");
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      toast.error(err.message || "Failed to complete final logging");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await handleDeleteDocument(deleteId);
      toast.success("Document deleted successfully");
      setDeleteId(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete document");
    }
  };
  const handleCancelDelete = () => setDeleteId(null);

  if (!category) {
    notFound();
  }

  return (
    <>
      <CategoryHeader category={category} />

      <CategoryFilters
        searchQuery={tableSearchQuery}
        onSearchChange={setTableSearchQuery}
        onAddClick={() => setShowAddModal(true)}
        activeFilterCount={activeFilterCount}
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={resetFilters}
        accentColorValue={accentColorValue}
        userDepartment={userDepartment}
        isReceivingCategory={isReceivingCategory}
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

      <CategoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        startIndex={startIndex}
        endIndex={endIndex}
        totalCount={totalCount}
        activeFilterCount={activeFilterCount}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={(items) => {
          setItemsPerPage(items);
          setCurrentPage(1);
        }}
        accentColorValue={accentColorValue}
      />

      <AddDocumentModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingDocument(null);
        }}
        onSuccess={() => setRefreshTrigger((prev) => prev + 1)}
        initialCategory={category.name}
        editData={editingDocument}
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
