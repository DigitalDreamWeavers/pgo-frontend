import {
    Users,
    Loader2,
    Edit2,
    Trash2,
    Shield,
    ShieldAlert,
    ShieldCheck,
    PlusCircle,
    Coins,
} from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { User } from "../_types";

interface UserTableProps {
    users: User[];
    isLoading: boolean;
    onEdit: (user: User) => void;
    onDelete: (id: string | number) => void;
    onAddCredit: (user: User) => void;
}

export function UserTable({ users, isLoading, onEdit, onDelete, onAddCredit }: UserTableProps) {
    const { accentColorValue } = useAccentColor();

    const getRoleBadge = (role: string) => {
        switch (role) {
            case "super admin":
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Super Admin
                    </span>
                );
            case "admin":
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Admin
                    </span>
                );
            case "user":
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                        <Shield className="w-3.5 h-3.5" />
                        User
                    </span>
                );
        }
    };

    const confirmDelete = (id: string | number) => {
        if (confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
            onDelete(id);
        }
    };

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-zinc-50/50 dark:bg-zinc-950/50 border-b border-zinc-200 dark:border-zinc-800">
                            <th className="px-6 py-4 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-500 uppercase tracking-wider">Department</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-500 uppercase tracking-wider">SMS Balance</th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-zinc-500 dark:text-zinc-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {isLoading ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <Loader2
                                            className="w-8 h-8 animate-spin"
                                            style={{ color: accentColorValue }}
                                        />
                                        <p className="text-sm text-zinc-500">Loading users...</p>
                                    </div>
                                </td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <Users className="w-12 h-12 text-zinc-300 dark:text-zinc-700" />
                                        <p className="text-zinc-500">No users found</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            users.map((user) => (
                                <tr key={user.id} className="group hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 font-medium text-sm">
                                                {user.first_name[0]}{user.last_name[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                                    {user.first_name} {user.middle_name} {user.last_name}
                                                </p>
                                                <p className="text-sm text-zinc-500 dark:text-zinc-500">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {getRoleBadge(user.role)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-sm text-zinc-900 dark:text-zinc-100">{user.department}</span>
                                            {user.position && (
                                                <span className="text-xs text-zinc-500">{user.position}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                                                <Coins className="w-3.5 h-3.5" style={{ color: accentColorValue }} />
                                            </div>
                                            <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                ₱{Number(user.sms_credits || 0).toFixed(2)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => onAddCredit(user)}
                                                className="p-2 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 text-zinc-500 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                                                title="Add SMS Credit"
                                            >
                                                <PlusCircle className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => onEdit(user)}
                                                className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                                                title="Edit User"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => confirmDelete(user.id)}
                                                className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-zinc-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                                title="Delete User"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
