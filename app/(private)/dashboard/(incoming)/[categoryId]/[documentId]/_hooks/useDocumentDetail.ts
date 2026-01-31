import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useDocumentDetail(documentId: string) {
    const router = useRouter();
    const [document, setDocument] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setCurrentUser(JSON.parse(userStr));
        }
    }, []);

    const fetchDocument = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/my-department/records/${documentId}`, {
                credentials: 'include',
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));

                if (response.status === 401) {
                    localStorage.removeItem('user');
                    router.push('/');
                    return;
                }

                throw new Error(errorData.error || errorData.message || "Failed to fetch document details");
            }

            const data = await response.json();
            setDocument(data.record);
        } catch (error: any) {
            console.error("Error fetching document:", error);
            toast.error(error.message || "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (documentId) {
            fetchDocument();
        }
    }, [documentId]);

    const postRemark = async (remark: string) => {
        if (!remark.trim()) return false;

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/my-department/records/${documentId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ new_remark: remark }),
            });

            if (!response.ok) throw new Error("Failed to post remark");

            const data = await response.json();
            setDocument(data.record);
            toast.success("Remark added");
            return true;
        } catch (err: any) {
            toast.error(err.message || "Failed to add remark");
            return false;
        }
    };

    return {
        document,
        isLoading,
        currentUser,
        postRemark,
        refreshDocument: fetchDocument
    };
}
