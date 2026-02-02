import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useUser } from "@/hooks/useUser";

export function useOutgoingDocumentDetail(documentId: string) {
    const router = useRouter();
    const [document, setDocument] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { userRole, userDepartment } = useUser();

    const fetchDocument = async () => {
        if (!documentId) return;

        setIsLoading(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
            const response = await fetch(`${baseUrl}/outgoing/${documentId}`, {
                credentials: 'include',
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));

                if (response.status === 401) {
                    router.push('/');
                    return;
                }

                throw new Error(errorData.message || "Failed to fetch document details");
            }

            const data = await response.json();
            setDocument(data);
        } catch (error: any) {
            console.error("Error fetching document:", error);
            toast.error(error.message || "An error occurred fetching document details");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDocument();
    }, [documentId]);

    const deleteDocument = async () => {
        if (!documentId) return false;
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
            const response = await fetch(`${baseUrl}/outgoing/${documentId}`, {
                method: "DELETE",
                credentials: "include",
                headers: { "Accept": "application/json" },
            });

            if (!response.ok) throw new Error("Failed to delete");

            toast.success("Document deleted");
            router.back();
            return true;
        } catch (error) {
            toast.error("Failed to delete document");
            return false;
        }
    };

    return {
        document,
        isLoading,
        refreshDocument: fetchDocument,
        deleteDocument,
        userRole,
        userDepartment
    };
}
