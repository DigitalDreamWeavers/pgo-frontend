"use client";

import { DocumentFilters } from "../types";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { FilterCheckboxGroup, FilterDateInput } from "./DocumentsFilterComponents";
import { DOCUMENT_STATUSES, PRIORITY_OPTIONS } from "@/lib/constants";

interface DocumentsSearchAndFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filters: DocumentFilters;
  showFilters: boolean;
  activeFilterCount: number;
  onToggleFilters: () => void;
  onFilterChange: (filterType: keyof DocumentFilters, value: string | string[]) => void;
  onResetFilters: () => void;
  onAddDocument: () => void;
}

export function DocumentsSearchAndFilters({
  searchQuery,
  onSearchChange,
  filters,
  showFilters,
  activeFilterCount,
  onToggleFilters,
  onFilterChange,
  onResetFilters,
  onAddDocument,
}: DocumentsSearchAndFiltersProps) {
  const { accentColorValue } = useAccentColor();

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
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-all"
            style={
              {
                "--tw-ring-color": accentColorValue,
              } as React.CSSProperties
            }
            onFocus={(e) => {
              e.currentTarget.style.borderColor = accentColorValue;
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "";
            }}
          />
        </div>

        {/* Add Document Button */}
        <button
          onClick={onAddDocument}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium whitespace-nowrap transition-all hover:shadow-lg text-white"
          style={{
            backgroundColor: accentColorValue,
            borderColor: accentColorValue,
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span>Add Document</span>
        </button>

        {/* Filter Toggle Button */}
        <button
          onClick={onToggleFilters}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:shadow-lg transition-all font-medium whitespace-nowrap"
          style={{
            borderColor: activeFilterCount > 0 ? accentColorValue : undefined,
            color: activeFilterCount > 0 ? accentColorValue : undefined,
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
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-500 text-white">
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

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

            {/* Date From */}
            <FilterDateInput
              label="Date From"
              value={filters.dateFrom}
              onChange={(value) => onFilterChange("dateFrom", value)}
              accentColor={accentColorValue}
            />

            {/* Date To */}
            <FilterDateInput
              label="Date To"
              value={filters.dateTo}
              onChange={(value) => onFilterChange("dateTo", value)}
              accentColor={accentColorValue}
            />
          </div>
        </div>
      )}
    </div>
  );
}

