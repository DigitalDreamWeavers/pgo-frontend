import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { ROLES, DEPARTMENTS } from "@/lib/constants";
import { User } from "../_types";

interface UserFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (payload: any, isEditing: boolean) => Promise<boolean>;
    initialData: User | null;
}

export function UserFormModal({ isOpen, onClose, onSubmit, initialData }: UserFormModalProps) {
    const { accentColorValue } = useAccentColor();
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);

        const formData = new FormData(e.currentTarget);
        const payload: any = {
            email: formData.get("email"),
            first_name: formData.get("first_name"),
            last_name: formData.get("last_name"),
            middle_name: formData.get("middle_name"),
            role: formData.get("role"),
            department: formData.get("department"),
            position: formData.get("position"),
        };

        // Add ID if editing
        if (initialData?.id) {
            payload.id = initialData.id;
        }

        const password = formData.get("password");
        if (password) {
            payload.password = password;
        }

        try {
            const success = await onSubmit(payload, !!initialData);
            if (success) {
                onClose();
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div
                className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        {initialData ? "Edit User" : "Add New User"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[80vh]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* Personal Info */}
                        <div className="space-y-4 md:col-span-2">
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Personal Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">First Name</label>
                                    <input
                                        name="first_name"
                                        defaultValue={initialData?.first_name}
                                        required
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Middle Name</label>
                                    <input
                                        name="middle_name"
                                        defaultValue={initialData?.middle_name}
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Last Name</label>
                                    <input
                                        name="last_name"
                                        defaultValue={initialData?.last_name}
                                        required
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Account Settings */}
                        <div className="space-y-4 md:col-span-2">
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Account Settings</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        defaultValue={initialData?.email}
                                        required
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        {initialData ? "Password (leave blank to keep)" : "Password"}
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        required={!initialData}
                                        minLength={8}
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Role & Org */}
                        <div className="space-y-4 md:col-span-2">
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Role & Organization</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Role</label>
                                    <select
                                        name="role"
                                        defaultValue={initialData?.role || "user"}
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                    >
                                        {ROLES.map((role) => (
                                            <option key={role.value} value={role.value}>{role.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Department</label>
                                    <select
                                        name="department"
                                        defaultValue={initialData?.department}
                                        required
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                    >
                                        <option value="">Select Department</option>
                                        {DEPARTMENTS.map((dept) => (
                                            <option key={dept} value={dept}>{dept}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Position</label>
                                    <input
                                        name="position"
                                        defaultValue={initialData?.position}
                                        placeholder="e.g. Officer"
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex items-center justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-4 py-2 rounded-xl text-sm font-medium text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            style={{ backgroundColor: accentColorValue }}
                        >
                            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                            {initialData ? "Save Changes" : "Create User"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
