"use client";

import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";

import { incomingCategories } from "../data";
import { DocumentsTable } from "../_components/DocumentsTable";
import { AddDocumentModal } from "../_components/AddDocumentModal";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";

// Modular Imports
import { useCategoryDocuments } from "./_hooks/useCategoryDocuments";
import { CategoryHeader } from "./_components/CategoryHeader";
import { CategoryFilters } from "./_components/CategoryFilters";
import { CategoryPagination } from "./_components/CategoryPagination";

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params.categoryId as string;
  const { accentColorValue } = useAccentColor();
  const { setCustomBreadcrumbs } = useBreadcrumb();

  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Find category by ID
  const category = incomingCategories.find((cat) => cat.id === categoryId);

  // Custom hook for all document-related logic
  const {
    setDocuments,
    isLoading,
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
        { label: "Incoming", href: "/dashboard/incoming" },
        { label: category.name },
      ]);
    }
    return () => setCustomBreadcrumbs(null);
  }, [category, setCustomBreadcrumbs]);

  // Handlers
  const handleDelete = (documentId: string) => setDeleteConfirmId(documentId);
  const handleConfirmDelete = (documentId: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));
    setDeleteConfirmId(null);
  };
  const handleCancelDelete = () => setDeleteConfirmId(null);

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
      />

      {category?.columns && (
        <DocumentsTable
          documents={paginatedDocuments}
          columns={category.columns}
          sortField={sortField}
          sortDirection={sortDirection}
          startIndex={startIndex}
          deleteConfirmId={deleteConfirmId}
          onSort={handleSort}
          onDelete={handleDelete}
          onConfirmDelete={handleConfirmDelete}
          onCancelDelete={handleCancelDelete}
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
        onClose={() => setShowAddModal(false)}
        onSuccess={() => setRefreshTrigger((prev) => prev + 1)}
        initialCategory={category.name}
      />
    </>
  );
}
