import { useState, useEffect, useMemo } from "react";
import { ServiceType, SocialService, AssistiveDevice, HospitalBill, MedicineRequest } from "../types";
import { toast } from "sonner";

interface UseSocialServicesProps {
    serviceType: ServiceType;
}

export function useSocialServices({ serviceType }: UseSocialServicesProps) {
    const [services, setServices] = useState<SocialService[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortField, setSortField] = useState<string>("");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isDeleting, setIsDeleting] = useState(false);

    // Filters state - matching DocumentFilters interface
    const [filters, setFilters] = useState({
        status: [] as string[],
        priority: [] as string[],
        dateFrom: "",
        dateTo: "",
        municipality: "",
        district: "",
        delivery: "",
    });

    // Fetch services data
    const fetchServices = async () => {
        setIsLoading(true);
        try {
            // Use relative path to leverage Next.js rewrite proxy and handle cookies correctly
            const response = await fetch(`/api/social-services/${serviceType}`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch services');
            }

            const data = await response.json();
            // Laravel pagination returns { data: [], total, per_page, etc }
            setServices(data.data || data);
        } catch (error) {
            console.error("Error fetching services:", error);
            toast.error("Failed to load services");
            setServices([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
        setCurrentPage(1); // Reset pagination when service type changes
    }, [serviceType]);

    // Filter and search logic
    const filteredServices = useMemo(() => {
        let filtered = [...services];

        // Apply search
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter((service) =>
                Object.values(service).some((value) =>
                    String(value).toLowerCase().includes(query)
                )
            );
        }

        // Apply filters
        if (filters.status.length > 0) {
            filtered = filtered.filter(
                (service: any) => filters.status.includes(service.status?.toLowerCase() || "")
            );
        }
        if (filters.municipality) {
            filtered = filtered.filter(
                (service: any) => service.municipality?.toLowerCase().includes(filters.municipality.toLowerCase())
            );
        }
        if (filters.district) {
            filtered = filtered.filter(
                (service: any) => service.district?.toLowerCase().includes(filters.district.toLowerCase())
            );
        }
        if (filters.delivery) {
            filtered = filtered.filter(
                (service: any) => service.delivery?.toLowerCase().includes(filters.delivery.toLowerCase())
            );
        }
        if (filters.dateFrom || filters.dateTo) {
            filtered = filtered.filter((service: any) => {
                const serviceDate = service.date_requested || service.date_request_received || service.date;
                if (!serviceDate) return true;

                const date = new Date(serviceDate);
                if (filters.dateFrom && date < new Date(filters.dateFrom)) return false;
                if (filters.dateTo && date > new Date(filters.dateTo)) return false;
                return true;
            });
        }
        return filtered;
    }, [services, searchQuery, filters]);

    // Sorting logic
    const sortedServices = useMemo(() => {
        if (!sortField) return filteredServices;

        return [...filteredServices].sort((a: any, b: any) => {
            const aValue = a[sortField] || "";
            const bValue = b[sortField] || "";

            if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
            if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
            return 0;
        });
    }, [filteredServices, sortField, sortDirection]);

    // Pagination logic
    const totalPages = Math.ceil(sortedServices.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, sortedServices.length);
    const paginatedServices = sortedServices.slice(startIndex, endIndex);

    // Handlers
    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection(sortDirection === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDirection("asc");
        }
    };

    const handleFilterChange = (filterKey: string, value: string | string[]) => {
        if (filterKey === "status" || filterKey === "priority") {
            // Toggle filter value in array
            setFilters((prev) => {
                const currentValues = prev[filterKey] as string[];
                const newValues = currentValues.includes(value as string)
                    ? currentValues.filter((v) => v !== value)
                    : [...currentValues, value as string];
                return { ...prev, [filterKey]: newValues };
            });
        } else {
            setFilters((prev) => ({ ...prev, [filterKey]: value }));
        }
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setFilters({
            status: [],
            priority: [],
            dateFrom: "",
            dateTo: "",
            municipality: "",
            district: "",
            delivery: "",
        });
        setSearchQuery("");
        setCurrentPage(1);
    };

    const activeFilterCount =
        filters.status.length +
        filters.priority.length +
        (filters.municipality ? 1 : 0) +
        (filters.district ? 1 : 0) +
        (filters.delivery ? 1 : 0) +
        (filters.dateFrom ? 1 : 0) +
        (filters.dateTo ? 1 : 0);

    const deleteService = async (id: string) => {
        setIsDeleting(true);
        try {
            // Use relative path to leverage Next.js rewrite proxy and handle cookies correctly
            const response = await fetch(`/api/social-services/${serviceType}/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Failed to delete record');
            }

            // Remove from local state
            setServices((prev) => prev.filter((service) => service.id !== id));
            toast.success("Record deleted successfully");
        } catch (error) {
            console.error("Error deleting service:", error);
            toast.error("Failed to delete record");
            throw error;
        } finally {
            setIsDeleting(false);
        }
    };

    const refresh = () => {
        fetchServices();
    };

    return {
        services: paginatedServices,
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
        totalCount: sortedServices.length,
        deleteService,
        isDeleting,
        filters,
        handleFilterChange,
        resetFilters,
        activeFilterCount,
    };
}

