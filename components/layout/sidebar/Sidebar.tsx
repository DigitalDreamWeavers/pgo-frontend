"use client";

import { useEffect, useState, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/contexts/SidebarContext";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarNav } from "./SidebarNav";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarProps } from "./types";
import { groupItemsByCategory } from "./utils";
import { defaultNavItems } from "./navItems";

export function Sidebar({ navItems = defaultNavItems }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(true);
  const { isMinimized } = useSidebar();
  const pathname = usePathname();
  const { accentColorValue } = useAccentColor();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [user, setUser] = useState<{ department: string; role: string } | null>(null);

  useEffect(() => {
    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const parsedUser = JSON.parse(userStr);
        if (parsedUser) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setUser({
            department: parsedUser.department || "",
            role: parsedUser.role || "",
          });
        }
      }
    } catch (error) {
      console.error("Error parsing user from localStorage:", error);
    }
  }, []);

  const filteredNavItems = useMemo(() => {
    const deptLower = user?.department?.toLowerCase() || "";
    const roleLower = user?.role?.toLowerCase() || "";

    if (roleLower === "super admin" || !deptLower || deptLower === "receiving") return navItems;

    return navItems
      .map((item) => {
        // 1. Handle "Incoming" and "Outgoing" submenus
        if ((item.name === "Incoming" || item.name === "Outgoing") && item.submenu) {
          if (roleLower === "super admin") return item;

          return {
            ...item,
            submenu: item.submenu.filter((sub) => {
              const subNameLower = sub.name.toLowerCase();
              if (subNameLower === "receiving") {
                return roleLower === "super admin" || deptLower === "receiving";
              }
              return (
                subNameLower === deptLower ||
                (deptLower === "barangay affairs" && (subNameLower === "barangay affairs" || subNameLower === "barangay-affairs")) ||
                (deptLower === "social service" &&
                  (subNameLower === "social services" || subNameLower === "social service" || subNameLower === "social-service")) ||
                (deptLower === "social services" &&
                  (subNameLower === "social services" || subNameLower === "social service" || subNameLower === "social-service")) ||
                (deptLower === "financial assistance" &&
                  (subNameLower === "financial assistance" || subNameLower === "financial-assistance"))
              );
            }).map(sub => {
              if (sub.name.toLowerCase() === "receiving" && (deptLower === "receiving" || roleLower === "super admin")) {
                return { ...sub, name: "All Records" };
              }
              return sub;
            }),
          };
        }

        // 2. Handle top-level department items
        if (item.category === "Department") {
          const itemNameLower = item.name.toLowerCase();

          // Departments list based on enum values
          const knownDepartments = [
            "social services",
            "social service",
            "barangay affairs",
            "financial assistance",
            "receiving",
            "use of facilities",
            "appointment meeting",
            "use of vehicle",
            "other request",
          ];

          const isDepartmentItem = knownDepartments.includes(itemNameLower);

          if (isDepartmentItem) {
            const isMatch =
              itemNameLower === deptLower ||
              ((deptLower === "social service" || deptLower === "social services") &&
                (itemNameLower === "social services" || itemNameLower === "social service"));

            if (!isMatch) return null;
          }
        }

        return item;
      })
      .filter(Boolean) as typeof navItems;
  }, [navItems, user]);

  const grouped = groupItemsByCategory(filteredNavItems);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExpandedItems((prev) => {
      const next = new Set(prev);
      let changed = false;

      filteredNavItems.forEach((item) => {
        if (item.submenu && item.submenu.length > 0) {
          // Use name-based key if href is missing for consistency with SidebarNav
          const itemKey = item.href || item.name.toLowerCase().replace(/\s+/g, "-");
          const hasActiveSubmenu = item.submenu.some((sub) => pathname === sub.href);

          if (hasActiveSubmenu && !next.has(itemKey)) {
            next.add(itemKey);
            changed = true;
          }
        }
      });

      return changed ? next : prev;
    });
  }, [pathname, filteredNavItems]);

  const handleCloseMobile = () => setIsOpen(false);

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={handleCloseMobile} />}

      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-dvh bg-[#f8f8f8]/95 dark:bg-zinc-900/95 backdrop-blur-sm border-r border-zinc-200 dark:border-zinc-800 transition-all duration-300 ease-in-out print:hidden ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"} ${isMinimized ? "md:w-20" : "md:w-64"} w-64 flex flex-col`}
      >
        <SidebarHeader isMinimized={isMinimized} onCloseMobile={handleCloseMobile} />
        <SidebarNav
          categories={grouped}
          isMinimized={isMinimized}
          pathname={pathname}
          accentColor={accentColorValue}
          expanded={expandedItems}
          setExpanded={setExpandedItems}
          onCloseMobile={handleCloseMobile}
        />
        <SidebarFooter isMinimized={isMinimized} />
      </aside>

      {!isOpen && (
        <button onClick={() => setIsOpen(true)} className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-[#f8f8f8] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}
    </>
  );
}