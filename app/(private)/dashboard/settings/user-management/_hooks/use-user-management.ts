import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { User } from "../_types";

export function useUserManagement() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUsers = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
                headers: {
                    Accept: "application/json",
                },
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Failed to fetch users");
            }

            const data = await response.json();
            setUsers(Array.isArray(data) ? data : data.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load users");
        } finally {
            setIsLoading(false);
        }
    }, []);

    const saveUser = async (payload: any, isEditing: boolean) => {
        try {
            let url = `${process.env.NEXT_PUBLIC_API_URL}/users`;
            let method = "POST";

            if (isEditing && payload.id) {
                url = `${process.env.NEXT_PUBLIC_API_URL}/users/${payload.id}`;
                method = "PUT";
            }

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                credentials: "include",
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || data.error || "Failed to save user");
            }

            toast.success(isEditing ? "User updated successfully" : "User created successfully");
            fetchUsers();
            return true;
        } catch (error: any) {
            console.error(error);
            toast.error(error.message);
            return false;
        }
    };

    const deleteUser = async (id: string | number) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}`, {
                method: "DELETE",
                headers: {
                    Accept: "application/json",
                },
                credentials: "include",
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || data.error || "Failed to delete user");
            }

            toast.success("User deleted successfully");
            fetchUsers();
            return true;
        } catch (error: any) {
            console.error(error);
            toast.error(error.message);
            return false;
        }
    };

    const addSmsCredits = async (userId: string | number, amount: number) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/sms-credits`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                credentials: "include",
                body: JSON.stringify({ credit_amount: amount }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || data.error || "Failed to add SMS credits");
            }

            toast.success("SMS credits added successfully");
            fetchUsers();
            return true;
        } catch (error: any) {
            console.error(error);
            toast.error(error.message);
            return false;
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    return {
        users,
        isLoading,
        fetchUsers,
        saveUser,
        deleteUser,
        addSmsCredits,
    };
}
