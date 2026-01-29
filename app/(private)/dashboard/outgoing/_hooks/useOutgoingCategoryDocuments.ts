import { useState, useMemo } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { OutgoingDocument } from "../types";
import { OutgoingCategoryCard } from "../data";
import { DocumentFilters } from "../../types";

interface UseOutgoingCategoryDocumentsProps {
    category?: OutgoingCategoryCard;
}

export function useOutgoingCategoryDocuments({ category }: UseOutgoingCategoryDocumentsProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [sortField, setSortField] = useState<string | null>(null);
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
    const [filters, setFilters] = useState<DocumentFilters>({
        status: [],
        priority: [],
        dateFrom: "",
        dateTo: "",
        municipality: "",
        barangay: "",
    });

    const activeFilterCount = useMemo(() => {
        return filters.status.length +
            filters.priority.length +
            (filters.dateFrom ? 1 : 0) +
            (filters.dateTo ? 1 : 0) +
            (filters.municipality ? 1 : 0) +
            (filters.barangay ? 1 : 0);
    }, [filters]);

    const handleFilterChange = (type: keyof DocumentFilters, value: any) => {
        if (type === "status" || type === "priority") {
            setFilters((prev: any) => ({
                ...prev,
                [type]: prev[type].includes(value)
                    ? prev[type].filter((item: any) => item !== value)
                    : [...prev[type], value],
            }));
        } else {
            setFilters((prev) => ({ ...prev, [type]: value }));
        }
    };

    const resetFilters = () => {
        setFilters({
            status: [],
            priority: [],
            dateFrom: "",
            dateTo: "",
            municipality: "",
            barangay: ""
        });
        setSearchQuery("");
    };

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
    // Adjust endpoint as needed. Previous implementation used /outgoing?category=...
    const url = category
        ? `${baseUrl}/outgoing?category=${category.backendCategory}`
        : null;

    const { data, error, isLoading, mutate } = useSWR(url, fetcher);

    const documents = useMemo(() => {
        if (!data) return [];
        // Handle different data structures if necessary, similar to original useOutgoingDocuments
        if (Array.isArray(data)) return data;
        if (data.data && Array.isArray(data.data)) return data.data;
        if (data.records?.data && Array.isArray(data.records.data)) return data.records.data;
        return [];
    }, [data]);

    // Client-side filtering and sorting (since backend might not support all features yet)
    const filteredAndSortedDocuments = useMemo(() => {
        let filtered = documents.filter((doc: OutgoingDocument) => {
            if (!searchQuery) return true;
            const query = searchQuery.toLowerCase();
            const searchableFields = category?.columns.map(col => String(doc[col.key] || '').toLowerCase()) || [];
            return searchableFields.some(field => field.includes(query));
        });

        if (sortField) {
            filtered = [...filtered].sort((a, b) => {
                const aValue = a[sortField];
                const bValue = b[sortField];

                if (aValue === bValue) return 0;

                const comparison = (aValue > bValue) ? 1 : -1;
                return sortDirection === "asc" ? comparison : -comparison;
            });
        }

        return filtered;
    }, [documents, searchQuery, sortField, sortDirection, category]);

    // Pagination
    const totalPages = Math.ceil(filteredAndSortedDocuments.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedDocuments = filteredAndSortedDocuments.slice(startIndex, startIndex + itemsPerPage);
    const endIndex = Math.min(startIndex + itemsPerPage, filteredAndSortedDocuments.length);

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection(sortDirection === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDirection("asc");
        }
    };

    const deleteDocument = async (id: number) => {
        try {
            await fetch(`${baseUrl}/outgoing/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: { "Accept": "application/json" },
            });
            await mutate();
        } catch (error) {
            console.error("Failed to delete", error);
            throw error;
        }
    };

    return {
        documents: paginatedDocuments, // Return paginated
        allDocuments: documents,
        isLoading,
        error,
        refresh: mutate,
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
        totalCount: filteredAndSortedDocuments.length,
        deleteDocument,
        filters,
        handleFilterChange,
        resetFilters,
        activeFilterCount,
    };
}
