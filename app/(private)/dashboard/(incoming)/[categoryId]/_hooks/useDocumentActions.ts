import { useState } from 'react';
import { toast } from 'sonner';
import { Document } from '../../../types';

interface UseDocumentActionsProps {
    refreshData: () => void;
}

export function useDocumentActions({ refreshData }: UseDocumentActionsProps) {
    const [isUpdating, setIsUpdating] = useState(false);

    const handleStatusChange = async (document: Document, newStatus: string) => {
        setIsUpdating(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/my-department/records/${document.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    status: newStatus,
                }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.error || data.message || "Failed to update status");
            }

            toast.success("Status updated successfully");
            refreshData();
        } catch (err: any) {
            toast.error(err.message || "Failed to update status");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleMarkComplete = async (document: Document) => {
        setIsUpdating(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/receiving-records/${document.id}/complete`, {
                method: "PUT",
                headers: {
                    "Accept": "application/json",
                },
                credentials: "include",
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Failed to mark as completed");
            }

            toast.success("Record marked as completed (Final Log)");
            refreshData();
        } catch (err: any) {
            toast.error(err.message || "Failed to complete final logging");
        } finally {
            setIsUpdating(false);
        }
    };

    return {
        handleStatusChange,
        handleMarkComplete,
        isUpdating
    };
}
