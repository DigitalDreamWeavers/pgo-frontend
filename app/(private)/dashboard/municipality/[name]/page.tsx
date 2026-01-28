"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Clock, CheckCircle, XCircle, FileText, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

interface Record {
    id: number;
    control_no: string;
    date: string;
    name: string;
    organization_barangay: string;
    municipality_address: string;
    category: string;
    department: string;
    status: string;
    particulars: string;
    contact: string;
    created_at: string;
}

interface Summary {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
}

interface Filters {
    barangays: string[];
    departments: string[];
    categories: string[];
}

interface PaginatedRecords {
    data: Record[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface ApiResponse {
    municipality: string;
    summary: Summary;
    filters: Filters;
    records: PaginatedRecords;
}

export default function MunicipalityDetailPage() {
    const params = useParams();
    const router = useRouter();
    const municipalityName = decodeURIComponent(params.name as string);

    const [data, setData] = useState<ApiResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    // Filters
    const [statusFilter, setStatusFilter] = useState("all");
    const [barangayFilter, setBarangayFilter] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: currentPage.toString(),
                per_page: "15",
            });

            if (statusFilter !== "all") params.append("status", statusFilter);
            if (barangayFilter) params.append("barangay", barangayFilter);
            if (departmentFilter) params.append("department", departmentFilter);
            if (categoryFilter) params.append("category", categoryFilter);

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/municipality/${encodeURIComponent(municipalityName)}/records?${params}`,
                {
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.ok) {
                const apiData = await response.json();
                setData(apiData);
            }
        } catch (error) {
            console.error("Error fetching municipality records:", error);
        } finally {
            setLoading(false);
        }
    }, [municipalityName, currentPage, statusFilter, barangayFilter, departmentFilter, categoryFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const getStatusBadge = (status: string) => {
        const statusLower = status?.toLowerCase() || "";
        if (["pending", "on process"].includes(statusLower)) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400">
                    <Clock className="h-3 w-3" />
                    {status}
                </span>
            );
        }
        if (["approved", "served", "for releasing"].includes(statusLower)) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                    <CheckCircle className="h-3 w-3" />
                    {status}
                </span>
            );
        }
        if (statusLower === "disapproved") {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400">
                    <XCircle className="h-3 w-3" />
                    {status}
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                {status || "Unknown"}
            </span>
        );
    };

    const filteredRecords = data?.records.data.filter((record) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            record.name?.toLowerCase().includes(query) ||
            record.control_no?.toLowerCase().includes(query) ||
            record.organization_barangay?.toLowerCase().includes(query) ||
            record.particulars?.toLowerCase().includes(query)
        );
    }) || [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                        <ArrowLeft className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2">
                            <MapPin className="h-5 w-5 text-emerald-600" />
                            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                                {municipalityName}
                            </h1>
                        </div>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                            Tarlac Province • All requests from this municipality
                        </p>
                    </div>
                </div>
                <Link
                    href="/dashboard"
                    className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                    Back to Dashboard
                </Link>
            </div>

            {/* Summary Cards */}
            {data && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 mb-1">
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">Total Requests</span>
                        </div>
                        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{data.summary.total}</p>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                        <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 mb-1">
                            <Clock className="h-4 w-4" />
                            <span className="text-sm">Pending</span>
                        </div>
                        <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{data.summary.pending}</p>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                        <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
                            <CheckCircle className="h-4 w-4" />
                            <span className="text-sm">Approved</span>
                        </div>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">{data.summary.approved}</p>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-1">
                            <XCircle className="h-4 w-4" />
                            <span className="text-sm">Rejected</span>
                        </div>
                        <p className="text-2xl font-bold text-red-600 dark:text-red-400">{data.summary.rejected}</p>
                    </div>
                </div>
            )}

            {/* Filters & Search */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                <div className="flex items-center gap-2 mb-4 text-zinc-700 dark:text-zinc-300">
                    <Filter className="h-4 w-4" />
                    <span className="font-medium">Filters</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Search */}
                    <div className="relative lg:col-span-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Search by name, control no, barangay..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="on process">On Process</option>
                        <option value="approved">Approved</option>
                        <option value="served">Served</option>
                        <option value="for releasing">For Releasing</option>
                        <option value="disapproved">Disapproved</option>
                    </select>

                    {/* Department Filter */}
                    <select
                        value={departmentFilter}
                        onChange={(e) => { setDepartmentFilter(e.target.value); setCurrentPage(1); }}
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                    >
                        <option value="">All Departments</option>
                        {data?.filters.departments.map((dept) => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>

                    {/* Category Filter */}
                    <select
                        value={categoryFilter}
                        onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                    >
                        <option value="">All Categories</option>
                        {data?.filters.categories.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Records Table */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="h-96 flex items-center justify-center text-zinc-500">
                        <div className="flex flex-col items-center gap-2">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-400"></div>
                            <span>Loading records...</span>
                        </div>
                    </div>
                ) : filteredRecords.length === 0 ? (
                    <div className="h-96 flex items-center justify-center text-zinc-500">
                        No records found
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-zinc-50 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700">
                                    <tr>
                                        <th className="text-left py-3 px-4 font-semibold text-zinc-700 dark:text-zinc-300">Control No.</th>
                                        <th className="text-left py-3 px-4 font-semibold text-zinc-700 dark:text-zinc-300">Requester</th>
                                        <th className="text-left py-3 px-4 font-semibold text-zinc-700 dark:text-zinc-300">Barangay</th>
                                        <th className="text-left py-3 px-4 font-semibold text-zinc-700 dark:text-zinc-300">Category</th>
                                        <th className="text-left py-3 px-4 font-semibold text-zinc-700 dark:text-zinc-300">Department</th>
                                        <th className="text-left py-3 px-4 font-semibold text-zinc-700 dark:text-zinc-300">Status</th>
                                        <th className="text-left py-3 px-4 font-semibold text-zinc-700 dark:text-zinc-300">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRecords.map((record) => (
                                        <tr
                                            key={record.id}
                                            className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                                        >
                                            <td className="py-3 px-4 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                                                {record.control_no || "-"}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="text-zinc-900 dark:text-zinc-100 font-medium">
                                                    {record.name || "-"}
                                                </div>
                                                {record.contact && (
                                                    <div className="text-xs text-zinc-500">{record.contact}</div>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                                                {record.organization_barangay || "-"}
                                            </td>
                                            <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                                                {record.category || "-"}
                                            </td>
                                            <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                                                {record.department || "-"}
                                            </td>
                                            <td className="py-3 px-4">
                                                {getStatusBadge(record.status)}
                                            </td>
                                            <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">
                                                {record.date || record.created_at?.split(" ")[0] || "-"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {data && data.records.last_page > 1 && (
                            <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-200 dark:border-zinc-700">
                                <div className="text-sm text-zinc-600 dark:text-zinc-400">
                                    Showing page {data.records.current_page} of {data.records.last_page} ({data.records.total} total)
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => setCurrentPage((p) => Math.min(data.records.last_page, p + 1))}
                                        disabled={currentPage === data.records.last_page}
                                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
