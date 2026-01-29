import { Search, Filter } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { ROLES } from "@/lib/constants";
import { RoleFilter } from "../_types";

interface FiltersProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    filterRole: RoleFilter;
    setFilterRole: (role: RoleFilter) => void;
}

export function Filters({ searchQuery, setSearchQuery, filterRole, setFilterRole }: FiltersProps) {
    const { accentColorValue } = useAccentColor();

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 mb-6 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-zinc-900 transition-all"
                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                    />
                    <Search className="absolute left-3.5 top-3 w-5 h-5 text-zinc-400" />
                </div>
                <div className="relative">
                    <select
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value as RoleFilter)}
                        className="appearance-none w-full sm:w-48 pl-11 pr-10 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-zinc-900 transition-all cursor-pointer"
                        style={{ '--tw-ring-color': accentColorValue } as React.CSSProperties}
                    >
                        <option value="all">All Roles</option>
                        {ROLES.map(role => (
                            <option key={role.value} value={role.value}>{role.label}</option>
                        ))}
                    </select>
                    <Filter className="absolute left-3.5 top-3 w-5 h-5 text-zinc-400" />
                    <div className="absolute right-3.5 top-3 pointer-events-none">
                        <svg className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );
}
