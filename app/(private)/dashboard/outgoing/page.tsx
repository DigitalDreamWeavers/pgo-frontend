"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearch } from "@/contexts/SearchContext";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { outgoingCategories, CategoryCard } from "./data";

export default function OutgoingPage() {
  const [localCategories, setLocalCategories] =
    useState<CategoryCard[]>(outgoingCategories);
  const { searchQuery, setSearchQuery } = useSearch();
  const { accentColorValue } = useAccentColor();
  const [userDepartment, setUserDepartment] = useState<string>("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");

  const isAuthenticated = true;
  const isLoading = false;

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    if (user?.department) {
      setUserDepartment(user.department);
      if (user.department.toLowerCase() !== 'receiving') {
        setSelectedDepartment(user.department);
      }
    }
  }, []);

  const isReceiving = userDepartment.toLowerCase() === 'receiving';

  const DEPARTMENTS = [
    "All",
    "Receiving",
    "Barangay Affairs",
    "Financial Assistance",
    "Social Services",
    "Use of Facilities",
    "Appointment/Meeting",
    "Other Request",
    "Use of Vehicle and Ambulance"
  ];

  // Filter categories based on search query and department
  const filteredCategories = localCategories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesDepartment = true;
    if (isReceiving) {
      if (selectedDepartment !== "All") {
        matchesDepartment = category.name.toLowerCase() === selectedDepartment.toLowerCase() ||
          (selectedDepartment === "Social Services" && category.name === "Social Services") ||
          (selectedDepartment === "Appointment/Meeting" && category.name === "Appointment/Meeting");
      }
    } else {
      // For other departments, only show their own
      const deptLower = userDepartment.toLowerCase();
      matchesDepartment = category.name.toLowerCase() === deptLower ||
        (deptLower === "social service" && category.name === "Social Services") ||
        (deptLower === "appointment meeting" && category.name === "Appointment/Meeting") ||
        (deptLower === "use of vehicle ambulance" && category.name === "Use of Vehicle and Ambulance");
    }

    return matchesSearch && matchesDepartment;
  });


  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Page Header */}
      <div className="mb-4">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          Outgoing Documents
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Manage and track outgoing documents by category
        </p>
      </div>

      {/* Search Bar and Add Button */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center print:hidden">
        <div className="relative flex-1 min-w-0">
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
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
          />
        </div>

        {/* Department Dropdown (Only for Receiving) */}
        {isReceiving && (
          <div className="relative min-w-[200px]">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all appearance-none font-medium"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-5 h-5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        )}

        {/* Print Button */}
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:shadow-lg transition-all font-medium whitespace-nowrap print:hidden"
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
              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
            />
          </svg>
          <span>Print</span>
        </button>
      </div>

      {/* Category Cards Gallery */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
        {filteredCategories.map((category) => (
          <Link
            key={category.id}
            href={`/dashboard/outgoing/${category.id}`}
            className="group bg-white dark:bg-zinc-900 rounded-xl border-2 border-zinc-200 dark:border-zinc-800 p-8 hover:shadow-xl transition-all cursor-pointer"
            style={{
              borderColor: accentColorValue + "40",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = accentColorValue;
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = accentColorValue + "40";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div className="aspect-square flex items-center justify-center mb-6 overflow-hidden">
              <img
                src={category.icon}
                alt={category.name}
                className="w-full h-full object-contain transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
              />
            </div>
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 text-center">
              {category.name}
            </h3>
          </Link>
        ))
        }
      </div >

    </>
  );
}
