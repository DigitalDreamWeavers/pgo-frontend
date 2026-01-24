"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, notFound } from "next/navigation";

import { incomingCategories, CategoryCard } from "../data";
import { Document } from "../types";
import { DocumentsTable } from "../_components/DocumentsTable";
import { DocumentsSearchAndFilters } from "../_components/DocumentsSearchAndFilters";
import { DocumentsPagination } from "../_components/DocumentsPagination";
import { AddDocumentModal } from "../_components/AddDocumentModal";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";

interface Filters {
  status: string[];
  priority: string[];
  dateFrom: string;
  dateTo: string;
}

export default function CategoryPage() {
  const [tableSearchQuery, setTableSearchQuery] = useState("");
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [filters, setFilters] = useState<Filters>({
    status: [],
    priority: [],
    dateFrom: "",
    dateTo: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const params = useParams();
  const categoryId = params.categoryId as string;
  const { accentColorValue } = useAccentColor();
  const { setCustomBreadcrumbs } = useBreadcrumb();

  const [isLoading, setIsLoading] = useState(true);

  // Find category by ID
  const category = incomingCategories.find((cat) => cat.id === categoryId);

  // Initialize documents from API when category changes or refreshed
  useEffect(() => {
    const fetchDocuments = async () => {
      if (!category) return;

      setIsLoading(true);
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/my-department/records?category=${encodeURIComponent(category.name)}`, {
          credentials: 'include',
          headers: {
            'Accept': 'application/json'
          }
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || errorData.message || `Failed to fetch documents (Status: ${response.status})`);
        }

        const data = await response.json();
        // Map backend fields to frontend Document interface if necessary
        const mappedDocs = (data.records.data || []).map((record: any) => ({
          id: record.id.toString(),
          no: record.id,
          code: record.control_no,
          dateReceived: record.date ? new Date(record.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }) : '',
          particulars: record.particulars,
          status: record.status || 'pending',
          municipality: record.municipality_address,
          barangay: record.organization_barangay,
          requitioner: record.name,
          contactNumber: record.contact,
          approvedAmount: record.amount_approved,
          dateServedProcess: record.processed_at ? new Date(record.processed_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }) : '',
          priority: 'medium', // Default priority if not in DB
          ...record
        }));

        setDocuments(mappedDocs);
      } catch (error) {
        console.error("Error fetching documents:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocuments();
  }, [category, refreshTrigger]);

  // Sorting logic
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Document deletion handlers
  const handleDelete = (documentId: string) => {
    setDeleteConfirmId(documentId);
  };

  const handleConfirmDelete = (documentId: string) => {
    setDocuments(prevDocs => prevDocs.filter(doc => doc.id !== documentId));
    setDeleteConfirmId(null);
  };

  const handleCancelDelete = () => {
    setDeleteConfirmId(null);
  };

  // Filter and sort documents - must be called before conditional returns
  const filteredAndSortedDocuments = useMemo(() => {
    let filtered = documents.filter((doc) => {
      // Text search across all column values
      const query = tableSearchQuery.toLowerCase();
      if (!query) return true;

      const searchableFields = category?.columns?.map(col => String(doc[col.key] || '').toLowerCase()) || [];
      const matchesSearch = searchableFields.some(field => field.includes(query));

      // Status filter
      const matchesStatus =
        filters.status.length === 0 || filters.status.includes(String(doc.status || ''));

      // Priority filter
      const matchesPriority =
        filters.priority.length === 0 || filters.priority.includes(String(doc.priority || ''));

      // Date range filter
      let matchesDateRange = true;
      if (filters.dateFrom || filters.dateTo) {
        const docDate = doc.dateSubmittedRaw || (doc.dateReceived ? new Date(doc.dateReceived) : null);
        if (docDate) {
          if (filters.dateFrom) {
            const fromDate = new Date(filters.dateFrom);
            fromDate.setHours(0, 0, 0, 0);
            matchesDateRange = matchesDateRange && docDate >= fromDate;
          }
          if (filters.dateTo) {
            const toDate = new Date(filters.dateTo);
            toDate.setHours(23, 59, 59, 999);
            matchesDateRange = matchesDateRange && docDate <= toDate;
          }
        }
      }

      return (
        matchesSearch && matchesStatus && matchesPriority && matchesDateRange
      );
    });

    // Sort
    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        const aValue = a[sortField];
        const bValue = b[sortField];

        // Handle different data types
        if (sortField === 'dateSubmittedRaw' || sortField === 'dateReceived' || sortField === 'dateServedProcess') {
          const aDate = sortField === 'dateSubmittedRaw' ? aValue as Date : new Date(aValue as string);
          const bDate = sortField === 'dateSubmittedRaw' ? bValue as Date : new Date(bValue as string);
          const comparison = aDate.getTime() - bDate.getTime();
          return sortDirection === "asc" ? comparison : -comparison;
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          const comparison = aValue - bValue;
          return sortDirection === "asc" ? comparison : -comparison;
        }

        const aStr = String(aValue || '').toLowerCase();
        const bStr = String(bValue || '').toLowerCase();
        const comparison = aStr.localeCompare(bStr);
        return sortDirection === "asc" ? comparison : -comparison;
      });
    }

    return filtered;
  }, [documents, tableSearchQuery, filters, sortField, sortDirection, category?.columns]);

  // Pagination calculations
  const totalPages = Math.ceil(
    filteredAndSortedDocuments.length / itemsPerPage
  );
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedDocuments = filteredAndSortedDocuments.slice(
    startIndex,
    endIndex
  );

  // Reset to page 1 when filters or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [tableSearchQuery, filters, sortField, sortDirection]);

  // Count active filters - must be called before conditional returns
  const activeFilterCount = useMemo(() => {
    return (
      filters.status.length +
      filters.priority.length +
      (filters.dateFrom ? 1 : 0) +
      (filters.dateTo ? 1 : 0)
    );
  }, [filters]);

  // Set breadcrumbs
  useEffect(() => {
    if (category) {
      setCustomBreadcrumbs([
        { label: "Home", href: "/dashboard" },
        { label: "Incoming", href: "/dashboard/incoming" },
        { label: category.name },
      ]);
    }

    return () => {
      setCustomBreadcrumbs(null);
    };
  }, [category, setCustomBreadcrumbs]);

  // Handle document deletion
  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== docId));
    setDeleteConfirmId(null);
  };

  if (!category) {
    notFound();
  }

  const handleFilterChange = (type: keyof Filters, value: any) => {
    if (type === "status" || type === "priority") {
      setFilters((prev) => ({
        ...prev,
        [type]: prev[type].includes(value)
          ? prev[type].filter((item) => item !== value)
          : [...prev[type], value],
      }));
    } else {
      setFilters((prev) => ({
        ...prev,
        [type]: value,
      }));
    }
  };

  const resetFilters = () => {
    setFilters({
      status: [],
      priority: [],
      dateFrom: "",
      dateTo: "",
    });
    setTableSearchQuery("");
  };

  const getStatusColor = (status: Document["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400";
      case "in-progress":
        return "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400";
      case "pending":
        return "bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400";
      case "rejected":
        return "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400";
      default:
        return "bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-400";
    }
  };

  const getPriorityColor = (priority: Document["priority"]) => {
    switch (priority) {
      case "high":
        return "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400";
      case "medium":
        return "bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400";
      case "low":
        return "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400";
      default:
        return "bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-400";
    }
  };

  return (
    <>
      {/* Page Header */}
      <div className="mb-4">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          {category.name}
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          {category.description}
        </p>
      </div>

      {/* Table Search and Filters Bar */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 dark:text-zinc-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={tableSearchQuery}
              onChange={(e) => setTableSearchQuery(e.target.value)}
              placeholder="Search documents..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
            />
          </div>

          {/* Add Document Button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium whitespace-nowrap transition-all hover:shadow-lg text-white"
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

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:shadow-lg transition-all font-medium whitespace-nowrap"
            style={{
              borderColor: activeFilterCount > 0 ? accentColorValue : undefined,
              color: activeFilterCount > 0 ? accentColorValue : undefined,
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
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
              />
            </svg>
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-500 text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Reset Filters Button */}
          {activeFilterCount > 0 && (
            <button
              onClick={resetFilters}
              className="px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all font-medium whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Status
                </label>
                <div className="space-y-2">
                  {(
                    [
                      "pending",
                      "in-progress",
                      "completed",
                      "rejected",
                    ]
                  ).map((status) => (
                    <label
                      key={status}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={filters.status.includes(status)}
                        onChange={() => handleFilterChange("status", status)}
                        className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
                        style={{
                          accentColor: accentColorValue,
                        }}
                      />
                      <span className="text-sm text-zinc-700 dark:text-zinc-300 capitalize">
                        {status.replace("-", " ")}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Priority Filter */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Priority
                </label>
                <div className="space-y-2">
                  {["low", "medium", "high"].map(
                    (priority) => (
                      <label
                        key={priority}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filters.priority.includes(priority)}
                          onChange={() =>
                            handleFilterChange("priority", priority)
                          }
                          className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
                          style={{
                            accentColor: accentColorValue,
                          }}
                        />
                        <span className="text-sm text-zinc-700 dark:text-zinc-300 capitalize">
                          {priority}
                        </span>
                      </label>
                    )
                  )}
                </div>
              </div>

              {/* Date From */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Date From
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) =>
                    handleFilterChange("dateFrom", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
              </div>

              {/* Date To */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Date To
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange("dateTo", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Documents Table */}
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

      {/* Pagination Footer */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden mt-4">
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Showing{" "}
                <span className="font-medium">
                  {paginatedDocuments.length > 0 ? startIndex + 1 : 0}-
                  {Math.min(endIndex, filteredAndSortedDocuments.length)}
                </span>{" "}
                of{" "}
                <span className="font-medium">
                  {filteredAndSortedDocuments.length}
                </span>{" "}
                documents
                {activeFilterCount > 0 && (
                  <span className="ml-2">(Filtered)</span>
                )}
              </p>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="ml-4 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
                style={{
                  accentColor: accentColorValue,
                }}
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${currentPage === pageNum
                          ? "text-white"
                          : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          }`}
                        style={
                          currentPage === pageNum
                            ? { backgroundColor: accentColorValue }
                            : {}
                        }
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Add Document Modal */}
      <AddDocumentModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => setRefreshTrigger((prev) => prev + 1)}
        initialCategory={category.name}
      />
    </>
  );
}
