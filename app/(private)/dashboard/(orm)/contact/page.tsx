"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useSmsLogs, FilterType } from "@/hooks/useSmsLogs";

const DateFilterTabs = dynamic(
  () => import("@/components/contact/DateFilterTabs").then((mod) => mod.DateFilterTabs),
  { ssr: false }
);

const SmsLogsTable = dynamic(
  () => import("@/components/contact/SmsLogsTable").then((mod) => mod.SmsLogsTable),
  { ssr: false }
);

export default function ContactPage() {
  const { accentColorValue } = useAccentColor();
  const [filter, setFilter] = useState<FilterType>("daily");
  const [balance, setBalance] = useState<number | null>(null);
  const { logs, isLoading, pagination } = useSmsLogs(filter);

  // Fetch SMS balance
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/sms/balance`,
          {
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          }
        );
        if (response.ok) {
          const data = await response.json();
          setBalance(data.sms_credits);
        }
      } catch (error) {
        console.error("Failed to fetch SMS balance", error);
      }
    };
    fetchBalance();
  }, []);

  // Calculate total messages sent (from pagination total)
  const totalMessagesSent = pagination.total;

  return (
    <>
      {/* Page Header */}
      <div className="mb-6">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          Contact System
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Track your outgoing SMS messages and manage credits
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {/* SMS Balance */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <div
              className="p-3 rounded-lg"
              style={{ backgroundColor: `${accentColorValue}15` }}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                style={{ color: accentColorValue }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              SMS Balance
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              ₱{balance !== null ? Number(balance).toFixed(2) : "0.00"}
            </span>
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              credits
            </span>
          </div>
        </div>

        {/* Total Messages Sent */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <div
              className="p-3 rounded-lg"
              style={{ backgroundColor: `${accentColorValue}15` }}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                style={{ color: accentColorValue }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              Messages Sent
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              {totalMessagesSent.toLocaleString()}
            </span>
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {filter === "daily" ? "today" : filter === "weekly" ? "this week" : "this month"}
            </span>
          </div>
        </div>
      </div>

      {/* Outgoing Messages Section */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Outgoing Messages
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              View your SMS transaction history
            </p>
          </div>
          <DateFilterTabs
            activeFilter={filter}
            onFilterChange={setFilter}
            accentColor={accentColorValue}
          />
        </div>

        {/* Logs Table */}
        <div className="p-6">
          <SmsLogsTable
            logs={logs}
            isLoading={isLoading}
            accentColor={accentColorValue}
          />
        </div>
      </div>
    </>
  );
}
