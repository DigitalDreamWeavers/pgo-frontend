"use client";

import { useState, useEffect } from "react";
import { useParams, notFound, useRouter } from "next/navigation";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { outgoingCategories } from "../data";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

// Shared Components & Hooks
import { useCategoryDocuments } from "../../_hooks/useCategoryDocuments";
import { CategoryHeader } from "../../_components/category/CategoryHeader";
import { UnifiedSearchAndFilters } from "@/components/common/UnifiedSearchAndFilters";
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
  const category = outgoingCategories.find((cat) => cat.id === categoryId);

  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<string | null>(null);
  const [documentToEdit, setDocumentToEdit] = useState<any>(null);

  // Access Control: Redirect if user doesn't belong to this category and isn't 'receiving' (Super Admin skips check)
  useEffect(() => {
    if (user && category) {
      const deptLower = userDepartment.toLowerCase();
      const roleLower = userRole.toLowerCase();
      const catNameLower = category.name.toLowerCase();

      const hasAccess =
        roleLower === 'super admin' ||
        deptLower === 'receiving' ||
        catNameLower === deptLower ||
        (deptLower === "social service" && catNameLower === "social services") ||
        (deptLower === "appointment meeting" && catNameLower === "appointment/meeting") ||
        (deptLower === "use of vehicle ambulance" && catNameLower === "use of vehicle and ambulance");

      if (!hasAccess) {
        toast.error("You don't have permission to access this category.");
        router.push("/dashboard/outgoing");
      }
    }
  }, [user, category, router, userDepartment, userRole]);

  // Set breadcrumbs
  useEffect(() => {
    if (category) {
      setCustomBreadcrumbs([
        { label: "Home", href: "/dashboard" },
        { label: "Outgoing", href: "/dashboard/outgoing" },
        { label: category.name },
      ]);
    }

    return () => {
      setCustomBreadcrumbs(null);
    };
  }, [category, setCustomBreadcrumbs]);

  const {
    paginatedDocuments,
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

  if (!category) {
    notFound();
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accentColorValue }} />
        <p className="text-zinc-500 dark:text-zinc-400 animate-pulse font-medium">Loading documents...</p>
      </div>
    );
  }

  const handleEdit = (doc: any) => {
    setDocumentToEdit(doc);
    setIsAddModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDocumentToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (documentToDelete) {
      try {
        await handleDeleteDocument(documentToDelete);
        toast.success("Document deleted successfully");
        setIsDeleteModalOpen(false);
        setDocumentToDelete(null);
      } catch (error: any) {
        toast.error(error.message || "Failed to delete document");
      }
    }
  };

  const handleStatusChange = async (doc: any, newStatus: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/my-department/records/${doc.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ...doc,
          status: newStatus
        })
      });

      if (!response.ok) throw new Error("Failed to update status");

      toast.success(`Status updated to ${newStatus}`);
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      toast.error("Failed to update status");
      console.error(error);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <CategoryHeader category={category} />

      <UnifiedSearchAndFilters
        searchQuery={tableSearchQuery}
        onSearchChange={setTableSearchQuery}
        actions={
          <div className="flex items-center gap-3">
            {/* Add Document Button */}
            {(userRole.toLowerCase() === 'super admin' || (userDepartment.toLowerCase().includes('receiving') && category?.name.toLowerCase() === 'receiving')) && (
              <button
                onClick={() => {
                  setDocumentToEdit(null);
                  setIsAddModalOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium whitespace-nowrap transition-all hover:shadow-lg text-white print:hidden"
                style={{
                  backgroundColor: accentColorValue,
                  borderColor: accentColorValue,
                }}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span>Add Document</span>
              </button>
            )}

            {/* Print Button */}
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:shadow-lg transition-all font-medium whitespace-nowrap print:hidden"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                />
              </svg>
              <span>Print</span>
            </button>
          </div>
        }
        activeFilterCount={activeFilterCount}
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={resetFilters}
      />

      <DocumentsTable
        documents={paginatedDocuments}
        columns={category.columns || []}
        sortField={sortField}
        sortDirection={sortDirection}
        startIndex={startIndex}
        onSort={handleSort}
        onEdit={handleEdit}
        onStatusChange={handleStatusChange}
        onDelete={handleDeleteClick}
        userDepartment={userDepartment}
      />

      <CategoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        startIndex={startIndex}
        endIndex={endIndex}
        totalCount={totalCount}
        activeFilterCount={activeFilterCount}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        accentColorValue={accentColorValue}
      />

      {/* Modals - Shared with Incoming */}
      <AddDocumentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          setRefreshTrigger(prev => prev + 1);
          setIsAddModalOpen(false);
        }}
        initialCategory={category.name}
        editData={documentToEdit}
        userDepartment={userDepartment}
      />

      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
