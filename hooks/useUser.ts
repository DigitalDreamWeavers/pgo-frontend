import { useState, useEffect } from 'react';

export interface User {
    id?: number;
    department: string;
    role: string;
    first_name?: string;
    last_name?: string;
    [key: string]: any;
}

export function useUser() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        try {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const parsedUser = JSON.parse(userStr);
                setUser(parsedUser);
            }
        } catch (error) {
            console.error('Error parsing user from localStorage:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const isSuperAdmin = user?.role?.toLowerCase() === 'super admin';
    const isAdmin = user?.role?.toLowerCase() === 'admin';
    const isReceiving = user?.department?.toLowerCase() === 'receiving';

    const hasAccessToDepartment = (departmentName: string) => {
        if (!user) return false;
        if (isSuperAdmin) return true;

        const userDept = user.department?.toLowerCase();
        const targetDept = departmentName.toLowerCase();

        return userDept === targetDept;
    };

    return {
        user,
        isLoading,
        isSuperAdmin,
        isAdmin,
        isReceiving,
        hasAccessToDepartment,
        userRole: user?.role || "",
        userDepartment: user?.department || ""
    };
}
