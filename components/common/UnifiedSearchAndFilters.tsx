import React, { useState, useEffect } from "react";
import { FilterCheckboxGroup, FilterDateInput } from "./FilterInputs";
import { FilterSelect } from "./FilterSelect";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { DOCUMENT_STATUSES, PRIORITY_OPTIONS } from "@/lib/constants";
import { locationService, Municipality, Barangay } from "@/lib/location-service";

// Define a local or imported type for filters depending on where it fits best, 
// for now using a compatible interface locally to avoid deep imports if possible, 
// or import from a central types file. Using 'any' for filters temporarily if type is not strictly shared yet,
// but ideally importing DocumentFilters.
import { DocumentFilters } from "@/app/(private)/dashboard/types";

export interface UnifiedSearchAndFiltersProps {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    actions?: React.ReactNode; // Slot for any buttons like "Add Document", "Print", etc.
    activeFilterCount: number;
    filters: DocumentFilters;
    onFilterChange: (type: keyof DocumentFilters, value: any) => void;
    onResetFilters: () => void;
}

export function UnifiedSearchAndFilters({
    searchQuery,
    onSearchChange,
    actions,
    activeFilterCount,
    filters,
    onFilterChange,
    onResetFilters,
}: UnifiedSearchAndFiltersProps) {
    const { accentColorValue } = useAccentColor();
    const [showFilters, setShowFilters] = useState(false);
    const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
    const [barangays, setBarangays] = useState<Barangay[]>([]);
    const [isLoadingLocations, setIsLoadingLocations] = useState(false);

    // Fetch Tarlac municipalities on mount
    useEffect(() => {
        const fetchMunicipalities = async () => {
            const data = await locationService.getTarlacMunicipalities();
            setMunicipalities(data);
        };
        fetchMunicipalities();
    }, []);

    // Fetch barangays when municipality changes
    useEffect(() => {
        const fetchBarangays = async () => {
            if (!filters.municipality) {
                setBarangays([]);
                return;
            }

            setIsLoadingLocations(true);
            const muni = municipalities.find(m => m.name.toLowerCase() === filters.municipality?.toLowerCase());
            if (muni) {
                const data = await locationService.getBarangays(muni.code);
                setBarangays(data);
            }
            setIsLoadingLocations(false);
        };
        fetchBarangays();
    }, [filters.municipality, municipalities]);

    // Handle individual filter removal (for pills)
    const removeFilter = (type: keyof DocumentFilters, value?: string) => {
        if (type === "status" || type === "priority") {
            onFilterChange(type, value);
        } else {
            onFilterChange(type, "");
        }
    };

    return (
        <div className="mb-6 space-y-4 print:hidden">
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 dark:text-zinc-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                    </svg>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search documents..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all shadow-sm"
                        style={
                            {
                                "--tw-ring-color": accentColorValue,
                            } as React.CSSProperties
                        }
                    />
                </div>

                {/* Action Buttons (Add, Print, etc.) */}
                {actions}

                {/* Filter Toggle Button */}
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:shadow-lg transition-all font-medium whitespace-nowrap"
                    style={{
                        borderColor: activeFilterCount > 0 ? accentColorValue : undefined,
                        color: activeFilterCount > 0 ? accentColorValue : undefined,
                        backgroundColor: showFilters ? `${accentColorValue}10` : undefined,
                    }}
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                        />
                    </svg>
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-500 text-white">
                            {activeFilterCount}
                        </span>
                    )}
                </button>

                {/* Reset Filters Button */}
                {activeFilterCount > 0 && (
                    <button
                        onClick={onResetFilters}
                        className="px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all font-medium whitespace-nowrap"
                    >
                        Reset
                    </button>
                )}
            </div>

            {/* Active Filter Pills UI */}
            {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mr-1">Active:</span>

                    {filters.status.map(s => (
                        <Pill key={s} label={s} onRemove={() => removeFilter("status", s)} accentColor={accentColorValue} />
                    ))}
                    {filters.priority.map(p => (
                        <Pill key={p} label={p} onRemove={() => removeFilter("priority", p)} accentColor={accentColorValue} />
                    ))}
                    {filters.municipality && (
                        <Pill label={filters.municipality} onRemove={() => removeFilter("municipality")} accentColor={accentColorValue} />
                    )}
                    {filters.barangay && (
                        <Pill label={filters.barangay} onRemove={() => removeFilter("barangay")} accentColor={accentColorValue} />
                    )}
                    {filters.dateFrom && (
                        <Pill label={`From: ${filters.dateFrom}`} onRemove={() => removeFilter("dateFrom")} accentColor={accentColorValue} />
                    )}
                    {filters.dateTo && (
                        <Pill label={`To: ${filters.dateTo}`} onRemove={() => removeFilter("dateTo")} accentColor={accentColorValue} />
                    )}

                    <button
                        onClick={onResetFilters}
                        className="text-xs font-medium hover:underline ml-2"
                        style={{ color: accentColorValue }}
                    >
                        Clear All
                    </button>
                </div>
            )}

            {/* Filter Panel */}
            {showFilters && (
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xl animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {/* Status Filter */}
                        <FilterCheckboxGroup
                            title="Status"
                            options={[...DOCUMENT_STATUSES]}
                            selectedValues={filters.status}
                            onChange={(value) => onFilterChange("status", value)}
                            accentColor={accentColorValue}
                            getLabel={(val) => val.replace("-", " ")}
                        />

                        {/* Priority Filter */}
                        <FilterCheckboxGroup
                            title="Priority"
                            options={[...PRIORITY_OPTIONS]}
                            selectedValues={filters.priority}
                            onChange={(value) => onFilterChange("priority", value)}
                            accentColor={accentColorValue}
                        />

                        {/* Location Filters */}
                        <div className="space-y-4">
                            <FilterSelect
                                label="Municipality"
                                value={filters.municipality || ""}
                                options={municipalities.map(m => ({ label: m.name, value: m.name }))}
                                onChange={(val) => {
                                    onFilterChange("municipality", val);
                                    onFilterChange("barangay", ""); // Reset barangay when municipality changes
                                }}
                                accentColor={accentColorValue}
                                placeholder="All Municipalities"
                            />
                            <FilterSelect
                                label="Barangay"
                                value={filters.barangay || ""}
                                options={barangays.map(b => ({ label: b.name, value: b.name }))}
                                onChange={(val) => onFilterChange("barangay", val)}
                                accentColor={accentColorValue}
                                placeholder={filters.municipality ? "All Barangays" : "Select Municipality first"}
                                disabled={!filters.municipality || isLoadingLocations}
                            />
                        </div>

                        {/* Date Range */}
                        <div className="space-y-4">
                            <FilterDateInput
                                label="Date From"
                                value={filters.dateFrom}
                                onChange={(value) => onFilterChange("dateFrom", value)}
                                accentColor={accentColorValue}
                            />
                            <FilterDateInput
                                label="Date To"
                                value={filters.dateTo}
                                onChange={(value) => onFilterChange("dateTo", value)}
                                accentColor={accentColorValue}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function Pill({ label, onRemove, accentColor }: { label: string; onRemove: () => void; accentColor: string }) {
    return (
        <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all"
            style={{
                backgroundColor: `${accentColor}10`,
                borderColor: `${accentColor}30`,
                color: accentColor,
            }}
        >
            <span className="capitalize">{label}</span>
            <button
                onClick={onRemove}
                className="hover:bg-white/20 rounded-full p-0.5"
            >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </span>
    );
}
