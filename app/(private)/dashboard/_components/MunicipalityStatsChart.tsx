"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Clock, CheckCircle, XCircle, FileText, ExternalLink } from "lucide-react";

interface MunicipalityData {
    municipality: string;
    lat: number;
    lng: number;
    total: number;
    pending: number;
    approved: number;
    rejected: number;
}

interface MunicipalityStatsChartProps {
    period: "day" | "week" | "month" | "year";
}

export function MunicipalityStatsChart({ period }: MunicipalityStatsChartProps) {
    const router = useRouter();
    const [data, setData] = useState<MunicipalityData[]>([]);
    const [loading, setLoading] = useState(true);

    const handleRowClick = (municipality: string) => {
        router.push(`/dashboard/municipality/${encodeURIComponent(municipality)}`);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/municipality-stats?period=${period}`,
                    {
                        credentials: "include",
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );

                if (response.ok) {
                    const apiData = await response.json();
                    setData(apiData.filter((item: MunicipalityData) =>
                        item.total > 0 &&
                        item.municipality !== "Others / Unspecified"
                    ));
                }
            } catch (error) {
                console.error("Error fetching municipality stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [period]);

    const totalRequests = data.reduce((sum, item) => sum + item.total, 0);
    const totalPending = data.reduce((sum, item) => sum + item.pending, 0);
    const totalApproved = data.reduce((sum, item) => sum + item.approved, 0);
    const totalRejected = data.reduce((sum, item) => sum + item.rejected, 0);

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
            <div className="mb-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                    Requests by Municipality
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Request statistics from each Tarlac municipality
                </p>
            </div>

            {loading ? (
                <div className="h-[350px] flex items-center justify-center text-zinc-500">
                    <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-400"></div>
                        <span>Loading data...</span>
                    </div>
                </div>
            ) : data.length === 0 ? (
                <div className="h-[350px] flex items-center justify-center text-zinc-500">
                    No data available
                </div>
            ) : (
                <div className="overflow-hidden">
                    <div className="max-h-[350px] overflow-y-auto">
                        <table className="w-full text-sm">
                            <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-800 z-10">
                                <tr className="border-b border-zinc-200 dark:border-zinc-700">
                                    <th className="text-left py-3 px-2 font-semibold text-zinc-700 dark:text-zinc-300">
                                        <div className="flex items-center gap-1.5">
                                            <MapPin className="h-3.5 w-3.5" />
                                            Municipality
                                        </div>
                                    </th>
                                    <th className="text-center py-3 px-2 font-semibold text-zinc-700 dark:text-zinc-300">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <FileText className="h-3.5 w-3.5" />
                                            Total
                                        </div>
                                    </th>
                                    <th className="text-center py-3 px-2 font-semibold text-orange-600 dark:text-orange-400">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <Clock className="h-3.5 w-3.5" />
                                            Pending
                                        </div>
                                    </th>
                                    <th className="text-center py-3 px-2 font-semibold text-green-600 dark:text-green-400">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <CheckCircle className="h-3.5 w-3.5" />
                                            Approved
                                        </div>
                                    </th>
                                    <th className="text-center py-3 px-2 font-semibold text-red-600 dark:text-red-400">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <XCircle className="h-3.5 w-3.5" />
                                            Rejected
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((item, index) => (
                                    <tr
                                        key={item.municipality}
                                        onClick={() => handleRowClick(item.municipality)}
                                        className={`border-b border-zinc-100 dark:border-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors cursor-pointer group ${index === 0 && item.total > 0 ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''
                                            }`}
                                    >
                                        <td className="py-2.5 px-2 text-zinc-900 dark:text-zinc-100 font-medium">
                                            <div className="flex items-center gap-2">
                                                {item.municipality}
                                                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 text-emerald-600 transition-opacity" />
                                            </div>
                                        </td>
                                        <td className="py-2.5 px-2 text-center">
                                            <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold">
                                                {item.total}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-2 text-center">
                                            {item.pending > 0 ? (
                                                <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 font-medium">
                                                    {item.pending}
                                                </span>
                                            ) : (
                                                <span className="text-zinc-400">0</span>
                                            )}
                                        </td>
                                        <td className="py-2.5 px-2 text-center">
                                            {item.approved > 0 ? (
                                                <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium">
                                                    {item.approved}
                                                </span>
                                            ) : (
                                                <span className="text-zinc-400">0</span>
                                            )}
                                        </td>
                                        <td className="py-2.5 px-2 text-center">
                                            {item.rejected > 0 ? (
                                                <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium">
                                                    {item.rejected}
                                                </span>
                                            ) : (
                                                <span className="text-zinc-400">0</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="sticky bottom-0 bg-zinc-100 dark:bg-zinc-800 font-semibold">
                                <tr className="border-t-2 border-zinc-300 dark:border-zinc-600">
                                    <td className="py-3 px-2 text-zinc-900 dark:text-zinc-100">
                                        Total
                                    </td>
                                    <td className="py-3 px-2 text-center text-zinc-900 dark:text-zinc-100">
                                        {totalRequests}
                                    </td>
                                    <td className="py-3 px-2 text-center text-orange-600 dark:text-orange-400">
                                        {totalPending}
                                    </td>
                                    <td className="py-3 px-2 text-center text-green-600 dark:text-green-400">
                                        {totalApproved}
                                    </td>
                                    <td className="py-3 px-2 text-center text-red-600 dark:text-red-400">
                                        {totalRejected}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
