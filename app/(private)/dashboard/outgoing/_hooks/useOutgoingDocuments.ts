import useSWR from "swr";
import { useMemo, useEffect } from "react";
import { fetcher } from "@/lib/fetcher";

export interface OutgoingRecord {
    id: number;
    category: "legal_docs" | "memo" | "fuel_requests";
    date: string;
    particulars?: string;
    type?: string;
    recipient?: string;
    vehicle?: string;
    driver?: string;
    amount?: string;
    
    file_path?: string;
    created_at: string;
    updated_at: string;
    user?: {
        id: number;
        name: string;
        department: string;
    };
}

interface UseOutgoingDocumentsReturn {
    documents: OutgoingRecord[];
    isLoading: boolean;
    error: Error | null;
    addDocument: (formData: FormData) => Promise<void>;
    deleteDocument: (id: number) => Promise<void>;
    refresh: () => Promise<void>;
}

export function useOutgoingDocuments(category?: string): UseOutgoingDocumentsReturn {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
    const endpoint = category ? `/outgoing?category=${category}` : "/outgoing";
    const url = `${baseUrl}${endpoint}`;

    const { data, error, isLoading, mutate: boundMutate } = useSWR(url, fetcher);

    // Map backend data to OutgoingRecord array robustly
    const documents = useMemo(() => {
        if (!data) return [];

        // Handle directly returned array
        if (Array.isArray(data)) return data;

        // Handle Laravel pagination object
        if (data.data && Array.isArray(data.data)) return data.data;

        // Handle case where it's wrapped in { records: { data: [] } } like Incoming
        if (data.records?.data && Array.isArray(data.records.data)) return data.records.data;

        console.warn("[useOutgoingDocuments] Unexpected data structure:", data);
        return [];
    }, [data]);

    useEffect(() => {
        if (data) {
            console.log(`[useOutgoingDocuments] URL: ${url}`, {
                data,
                extractedDocuments: documents
            });
        }
    }, [data, documents, url]);

    const addDocument = async (formData: FormData) => {
        try {
            console.log("[useOutgoingDocuments] Adding document...", Object.fromEntries(formData.entries()));
            const response = await fetch(`${baseUrl}/outgoing`, {
                method: "POST",
                body: formData,
                credentials: "include",
                headers: {
                    "Accept": "application/json",
                },
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                console.error("[useOutgoingDocuments] Add failed:", errData);
                throw new Error(errData.message || "Failed to add document");
            }

            console.log("[useOutgoingDocuments] Add successful, mutating...");
            await boundMutate();
        } catch (err) {
            console.error("Failed to add document:", err);
            throw err as Error;
        }
    };

    const deleteDocument = async (id: number) => {
        try {
            const response = await fetch(`${baseUrl}/outgoing/${id}`, {
                method: "DELETE",
                credentials: "include",
                headers: {
                    "Accept": "application/json",
                },
            });

            if (!response.ok) {
                throw new Error("Failed to delete document");
            }

            await boundMutate();
        } catch (err) {
            console.error("Failed to delete document:", err);
            throw err as Error;
        }
    };

    const refresh = async () => {
        await boundMutate();
    };

    return {
        documents,
        isLoading,
        error: error || null,
        addDocument,
        deleteDocument,
        refresh,
    };
}
