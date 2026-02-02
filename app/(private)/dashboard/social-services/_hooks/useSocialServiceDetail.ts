import { useState, useEffect } from "react";
import { SocialService } from "../types";
import { toast } from "sonner";
import { useUser } from "@/hooks/useUser";

export function useSocialServiceDetail(serviceType: string, id: string) {
    const [service, setService] = useState<SocialService | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useUser();

    const fetchService = async () => {
        if (!serviceType || !id) return;

        setIsLoading(true);
        try {
            const response = await fetch(`/api/social-services/${serviceType}/${id}`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch service details');
            }

            const data = await response.json();
            setService(data);
        } catch (error) {
            console.error("Error fetching service:", error);
            toast.error("Failed to load service details");
            setService(null);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchService();
    }, [serviceType, id]);

    return {
        service,
        isLoading,
        refresh: fetchService,
        user
    };
}
