import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { ROLES, DEPARTMENTS } from "@/lib/constants";
import { User } from "../_types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { UserSchema } from "@/lib/schemas";

interface UserFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (payload: any, isEditing: boolean) => Promise<boolean>;
    initialData: User | null;
}

export function UserFormModal({ isOpen, onClose, onSubmit, initialData }: UserFormModalProps) {
    const { accentColorValue } = useAccentColor();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<z.infer<typeof UserSchema>>({
        resolver: zodResolver(UserSchema),
        defaultValues: {
            first_name: "",
            middle_name: "",
            last_name: "",
            email: "",
            role: "user",
            department: "",
            position: "",
            password: "",
        }
    });

    useEffect(() => {
        if (isOpen) {
            reset({
                first_name: initialData?.first_name || "",
                middle_name: initialData?.middle_name || "",
                last_name: initialData?.last_name || "",
                email: initialData?.email || "",
                role: (initialData?.role as any) || "user",
                department: initialData?.department || "",
                position: initialData?.position || "",
                password: "", // Always reset password
            });
        }
    }, [isOpen, initialData, reset]);

    if (!isOpen) return null;

    const onFormSubmit = async (data: z.infer<typeof UserSchema>) => {
        const payload: any = { ...data };

        // Add ID if editing
        if (initialData?.id) {
            payload.id = initialData.id;
        }

        // If password is empty string (and we are editing), remove it so it doesn't update
        if (initialData && !payload.password) {
            delete payload.password;
        }

        const success = await onSubmit(payload, !!initialData);
        if (success) {
            onClose();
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

                <form onSubmit={handleSubmit(onFormSubmit)} className="p-6 overflow-y-auto max-h-[80vh]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* Personal Info */}
                        <div className="space-y-4 md:col-span-2">
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Personal Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">First Name</label>
                                    <input
                                        className={`w-full px-3 py-2 rounded-lg border ${errors.first_name ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'} bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 transition-all`}
                                        style={!errors.first_name ? { '--tw-ring-color': accentColorValue } as React.CSSProperties : {}}
                                        {...register("first_name")}
                                    />
                                    {errors.first_name && <p className="text-xs text-red-500">{errors.first_name.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Middle Name</label>
                                    <input
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 transition-all"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                        {...register("middle_name")}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Last Name</label>
                                    <input
                                        className={`w-full px-3 py-2 rounded-lg border ${errors.last_name ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'} bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 transition-all`}
                                        style={!errors.last_name ? { '--tw-ring-color': accentColorValue } as React.CSSProperties : {}}
                                        {...register("last_name")}
                                    />
                                    {errors.last_name && <p className="text-xs text-red-500">{errors.last_name.message}</p>}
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
                                        className={`w-full px-3 py-2 rounded-lg border ${errors.email ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'} bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 transition-all`}
                                        style={!errors.email ? { '--tw-ring-color': accentColorValue } as React.CSSProperties : {}}
                                        {...register("email")}
                                    />
                                    {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        {initialData ? "Password (leave blank to keep)" : "Password"}
                                    </label>
                                    <input
                                        type="password"
                                        className={`w-full px-3 py-2 rounded-lg border ${errors.password ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'} bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 transition-all`}
                                        style={!errors.password ? { '--tw-ring-color': accentColorValue } as React.CSSProperties : {}}
                                        {...register("password")}
                                    />
                                    {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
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
                                        className={`w-full px-3 py-2 rounded-lg border ${errors.role ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'} bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 transition-all`}
                                        style={!errors.role ? { '--tw-ring-color': accentColorValue } as React.CSSProperties : {}}
                                        {...register("role")}
                                    >
                                        {ROLES.map((role) => (
                                            <option key={role.value} value={role.value}>{role.label}</option>
                                        ))}
                                    </select>
                                    {errors.role && <p className="text-xs text-red-500">{errors.role.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Department</label>
                                    <select
                                        className={`w-full px-3 py-2 rounded-lg border ${errors.department ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'} bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 transition-all`}
                                        style={!errors.department ? { '--tw-ring-color': accentColorValue } as React.CSSProperties : {}}
                                        {...register("department")}
                                    >
                                        <option value="">Select Department</option>
                                        {DEPARTMENTS.map((dept) => (
                                            <option key={dept} value={dept}>{dept}</option>
                                        ))}
                                    </select>
                                    {errors.department && <p className="text-xs text-red-500">{errors.department.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Position</label>
                                    <input
                                        placeholder="e.g. Officer"
                                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 transition-all"
                                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                                        {...register("position")}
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
