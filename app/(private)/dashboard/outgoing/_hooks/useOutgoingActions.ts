export function useOutgoingActions() {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

    const addDocument = async (formData: FormData) => {
        try {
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
                throw new Error(errData.message || "Failed to add document");
            }

            return await response.json();
        } catch (err) {
            console.error("Failed to add document:", err);
            throw err as Error;
        }
    };

    const updateDocument = async (id: number | string, formData: FormData) => {
        try {
            // Laravel often requires POST with _method="PUT" for multipart/form-data updates
            if (formData instanceof FormData && !formData.has('_method')) {
                formData.append('_method', 'PUT');
            }

            const response = await fetch(`${baseUrl}/outgoing/${id}`, {
                method: "POST",
                body: formData,
                credentials: "include",
                headers: {
                    "Accept": "application/json",
                },
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.message || "Failed to update document");
            }

            return await response.json();
        } catch (err) {
            console.error("Failed to update document:", err);
            throw err as Error;
        }
    };

    return {
        addDocument,
        updateDocument,
    };
}
