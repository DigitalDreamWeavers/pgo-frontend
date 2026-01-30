import { z } from "zod";
import { DocumentSchema } from "@/lib/schemas";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

type DocumentFormData = z.infer<typeof DocumentSchema>;

export const documentService = {
    async create(data: DocumentFormData) {
        return this.submit(data, "POST");
    },

    async update(id: string | number, data: DocumentFormData) {
        return this.submit(data, "PUT", String(id));
        // Note: Laravel often requires method spoofing with _method=PUT in POST requests for FormData
        // We handle this inside submit if we decide to use POST for everything
    },

    async submit(data: DocumentFormData, method: "POST" | "PUT", id?: string) {
        const url = id
            ? `${API_URL}/my-department/records/${id}`
            : `${API_URL}/receiving-records`;

        // Always use POST for FormData with Laravel, spoof PUT if needed
        const fetchMethod = "POST";

        const formDataToSend = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            if (key === 'images') {
                if (Array.isArray(value)) {
                    (value as File[]).forEach((file) => {
                        formDataToSend.append('images[]', file);
                    });
                }
            } else if (key === "amount_approved") {
                // Ensure number or empty string
                formDataToSend.append(key, value ? String(parseFloat(value as string)) : "");
            } else if (value !== undefined && value !== null) {
                formDataToSend.append(key, String(value));
            }
        });

        if (method === "PUT") {
            formDataToSend.append('_method', 'PUT');
        }

        const response = await fetch(url, {
            method: fetchMethod,
            headers: {
                "Accept": "application/json",
                // Content-Type header not needed for FormData, browser sets it with boundary
            },
            credentials: "include", // Important for Laravel Sanctum/Session
            body: formDataToSend,
        });

        const responseData = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error("Session expired or invalid. Please log in again.");
            }
            if (response.status === 403) {
                throw new Error(responseData.error || "You do not have permission to perform this action.");
            }
            if (response.status === 422 && responseData.errors) {
                const errorMessages = Object.values(responseData.errors).flat().join(". ");
                throw new Error(errorMessages || "Validation failed");
            }
            throw new Error(responseData.message || responseData.error || `Failed to ${id ? 'update' : 'create'} document`);
        }

        return responseData;
    }
};
