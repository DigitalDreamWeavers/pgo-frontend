import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Document, DocumentFilters } from "../../types";
import { CategoryCard } from "../../data";

interface UseCategoryDocumentsProps {
    category?: CategoryCard;
    refreshTrigger: number;
}

export function useCategoryDocuments({ category, refreshTrigger }: UseCategoryDocumentsProps) {
    const router = useRouter();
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
    const [documents, setDocuments] = useState<Document[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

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

                    if (response.status === 401) {
                        localStorage.removeItem('user');
                        router.push('/signin');
                        return;
                    }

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
                    action_taken: record.action_taken,
                    category: record.category,
                    approvedAmount: record.amount_approved,
                    remarksHistory: record.remarks_history || [],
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

    // Filtering and Sorting Logic
    const filteredAndSortedDocuments = useMemo(() => {
        let filtered = documents.filter((doc) => {
            const query = tableSearchQuery.toLowerCase();
            if (query) {
                const searchableFields = category?.columns?.map(col => String(doc[col.key] || '').toLowerCase()) || [];
                const matchesSearch = searchableFields.some(field => field.includes(query));
                if (!matchesSearch) return false;
            }

            const matchesStatus = filters.status.length === 0 || filters.status.includes(String(doc.status || ''));
            const matchesPriority = filters.priority.length === 0 || filters.priority.includes(String(doc.priority || ''));
            const matchesMunicipality = !filters.municipality || String(doc.municipality || '').toLowerCase() === filters.municipality.toLowerCase();
            const matchesBarangay = !filters.barangay || String(doc.barangay || '').toLowerCase() === filters.barangay.toLowerCase();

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

            return matchesStatus && matchesPriority && matchesMunicipality && matchesBarangay && matchesDateRange;
        });

        if (sortField) {
            filtered = [...filtered].sort((a, b) => {
                const aValue = a[sortField];
                const bValue = b[sortField];

                if (['dateSubmittedRaw', 'dateReceived', 'dateServedProcess'].includes(sortField)) {
                    const aDate = sortField === 'dateSubmittedRaw' ? aValue as Date : new Date(aValue as string);
                    const bDate = sortField === 'dateSubmittedRaw' ? bValue as Date : new Date(bValue as string);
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

    // Reset to page 1 when filters or search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [tableSearchQuery, filters, sortField, sortDirection]);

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
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/receiving-records/${id}`, {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || errorData.message || "Failed to delete document");
            }

            setDocuments(prev => prev.filter(doc => doc.id !== id));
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
        setDocuments,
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
        totalCount: filteredAndSortedDocuments.length,
        activeFilterCount,
    };
}
