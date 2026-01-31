import { useState, useMemo } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { Document, DocumentFilters } from "../../../types";
import { CategoryCard } from "../../data";

interface UseCategoryDocumentsProps {
    category?: CategoryCard;
    refreshTrigger?: number;
}

export function useCategoryDocuments({ category }: UseCategoryDocumentsProps) {
    const [tableSearchQuery, setTableSearchQuery] = useState("");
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
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
    const url = category
        ? category.id === 'receiving'
            ? `${baseUrl}/receiving-records`
            : `${baseUrl}/my-department/records?category=${encodeURIComponent(category.name)}`
        : null;

    const { data, error, isLoading, mutate } = useSWR(url, fetcher);

    // Map backend fields to frontend Document interface
    const documents = useMemo(() => {
        if (!data?.records?.data) return [];
        return (data.records.data as any[]).map((record: any) => ({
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
            action_taken: record.action_taken,
            category: record.category,
            approvedAmount: record.amount_approved,
            remarksHistory: record.remarks_history || [],
            ...record
        }));
    }, [data]);

    // Filtering and Sorting Logic
    const filteredAndSortedDocuments = useMemo(() => {
        let filtered = documents.filter((doc: Document) => {
            const query = tableSearchQuery.toLowerCase();
            if (query) {
                const searchableFields = category?.columns?.map(col => String(doc[col.key as keyof Document] || '').toLowerCase()) || [];
                const matchesSearch = searchableFields.some(field => field.includes(query));
                if (!matchesSearch) return false;
            }

            const matchesStatus = filters.status.length === 0 || filters.status.includes(String(doc.status || ''));
            const matchesPriority = filters.priority.length === 0 || filters.priority.includes(String(doc.priority || ''));
            const matchesMunicipality = !filters.municipality || String(doc.municipality || '').toLowerCase() === filters.municipality.toLowerCase();
            const matchesBarangay = !filters.barangay || String(doc.barangay || '').toLowerCase() === filters.barangay.toLowerCase();

            let matchesDateRange = true;
            if (filters.dateFrom || filters.dateTo) {
                const docDate = (doc as any).dateSubmittedRaw || (doc.dateReceived ? new Date(doc.dateReceived) : null);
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

            return matchesStatus && matchesPriority && matchesMunicipality && matchesBarangay && matchesDateRange;
        });

        if (sortField) {
            filtered = [...filtered].sort((a, b) => {
                const aValue = a[sortField as keyof Document];
                const bValue = b[sortField as keyof Document];

                if (['dateSubmittedRaw', 'dateReceived', 'dateServedProcess'].includes(sortField)) {
                    const aDate = sortField === 'dateSubmittedRaw' ? aValue as unknown as Date : new Date(aValue as string);
                    const bDate = sortField === 'dateSubmittedRaw' ? bValue as unknown as Date : new Date(bValue as string);
                    const comparison = aDate.getTime() - bDate.getTime();
                    return sortDirection === "asc" ? comparison : -comparison;
                }

                if (typeof aValue === 'number' && typeof bValue === 'number') {
                    return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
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
    const totalPages = Math.ceil(filteredAndSortedDocuments.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredAndSortedDocuments.length);
    const paginatedDocuments = filteredAndSortedDocuments.slice(startIndex, startIndex + itemsPerPage);

    const activeFilterCount = useMemo(() => {
        return filters.status.length +
            filters.priority.length +
            (filters.dateFrom ? 1 : 0) +
            (filters.dateTo ? 1 : 0) +
            (filters.municipality ? 1 : 0) +
            (filters.barangay ? 1 : 0);
    }, [filters]);

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection(sortDirection === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDirection("asc");
        }
    };

    const handleFilterChange = (type: keyof DocumentFilters, value: any) => {
        if (type === "status" || type === "priority") {
            setFilters((prev) => ({
                ...prev,
                [type]: prev[type].includes(value)
                    ? prev[type].filter((item) => item !== value)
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
        setTableSearchQuery("");
    };

    const [isDeleting, setIsDeleting] = useState(false);
    const handleDeleteDocument = async (id: string) => {
        setIsDeleting(true);
        try {
            const response = await fetch(`${baseUrl}/receiving-records/${id}`, {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || errorData.error || "Failed to delete document");
            }

            await mutate();
            return true;
        } catch (error) {
            console.error("Error deleting document:", error);
            throw error;
        } finally {
            setIsDeleting(false);
        }
    };

    return {
        documents,
        isLoading,
        error: error || null,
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
        totalCount: filteredAndSortedDocuments.length,
        activeFilterCount,
        refresh: () => mutate(),
    };
}
