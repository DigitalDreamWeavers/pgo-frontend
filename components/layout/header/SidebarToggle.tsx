"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface SidebarToggleProps {
  isMinimized: boolean;
  onToggle: () => void;
}

export function SidebarToggle({ isMinimized, onToggle }: SidebarToggleProps) {
  return (
    <button
      onClick={onToggle}
      className="hidden md:flex p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
      title={isMinimized ? "Expand sidebar" : "Minimize sidebar"}
    >
      {isMinimized ? (
        <ChevronRight size={20} className="text-zinc-600 dark:text-zinc-400" />
      ) : (
        <ChevronLeft size={20} className="text-zinc-600 dark:text-zinc-400" />
      )}
    </button>
  );
}
