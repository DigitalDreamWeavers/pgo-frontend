import { Plus } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface HeaderProps {
    onAddUser: () => void;
}

export function Header({ onAddUser }: HeaderProps) {
    const { accentColorValue } = useAccentColor();

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
                <h1
                    className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-1"
                    style={{ fontFamily: 'var(--font-cinzel), serif' }}
                >
                    User Management
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Manage system access and roles
                </p>
            </div>
            <button
                onClick={onAddUser}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95"
                style={{ backgroundColor: accentColorValue }}
            >
                <Plus className="w-4 h-4" />
                Add User
            </button>
        </div>
    );
}
