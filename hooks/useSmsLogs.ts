"use client";

import { useState, useEffect, useCallback } from "react";

export type FilterType = "daily" | "weekly" | "monthly";

export interface SmsLog {
    id: number;
    name: string;
    credit_amount: string;
    status: string;
    initiated_by: string;
    message: string;
    recipient: string;
    user_id: number;
    created_at: string;
    updated_at: string;
}

interface PaginatedResponse {
    data: SmsLog[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface UseSmsLogsReturn {
    logs: SmsLog[];
    isLoading: boolean;
    error: string | null;
    pagination: {
        currentPage: number;
        lastPage: number;
        total: number;
    };
    fetchLogs: (page?: number) => Promise<void>;
}

export function useSmsLogs(filter: FilterType): UseSmsLogsReturn {
    const [logs, setLogs] = useState<SmsLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        lastPage: 1,
        total: 0,
    });

    const fetchLogs = useCallback(async (page = 1) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/sms/logs?filter=${filter}&page=${page}`,
                {
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch SMS logs");
            }

            const data: PaginatedResponse = await response.json();
            setLogs(data.data);
            setPagination({
                currentPage: data.current_page,
                lastPage: data.last_page,
                total: data.total,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            setLogs([]);
        } finally {
            setIsLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchLogs(1);
    }, [fetchLogs]);

    return { logs, isLoading, error, pagination, fetchLogs };
}
