"use client";

import { Sidebar, Header } from "../../../components/layout";
import { Breadcrumbs, TimeLocation } from "../../../components/common";
import { SearchProvider } from "@/contexts/SearchContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

import { BreadcrumbProvider } from "@/contexts/BreadcrumbContext";


function DashboardContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#f8f8f8] dark:bg-zinc-950 flex print:block print:bg-white print:min-h-0">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 print:block">
        {/* Header */}
        <Header />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto print:overflow-visible print:block">
          <div className="p-4 sm:p-6 lg:p-8 print:p-0 print:m-0">
            <div className="flex items-center justify-between mb-2 sm:mb-3 print:hidden">
              <div className="flex-1">
                <Breadcrumbs />
              </div>
              <TimeLocation />
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SearchProvider>
      <SidebarProvider>
        <ThemeProvider>
          <BreadcrumbProvider>
            <DashboardContent>{children}</DashboardContent>
          </BreadcrumbProvider>
        </ThemeProvider>
      </SidebarProvider>
    </SearchProvider>
  );
}
