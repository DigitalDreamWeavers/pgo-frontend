"use client";

import { useState, useEffect } from "react";
import { IncomingDocumentsChart } from "./_components/IncomingDocumentsChart";
import { OutgoingDocumentsChart } from "./_components/OutgoingDocumentsChart";
import { ORMAnalyticsChart } from "./_components/ORMAnalyticsChart";
import { StatCard } from "./_components/StatCard";
import { CalendarWithTasks } from "./_components/CalendarWithTasks";

interface QuickStats {
  totalIncoming: number;
  incomingTrend: number;
  totalOutgoing: number;
  outgoingTrend: number;
  ormSubmissions: number;
  ormTrend: number;
  pendingAction: number;
  pendingTrend: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<QuickStats>({
    totalIncoming: 0,
    incomingTrend: 0,
    totalOutgoing: 0,
    outgoingTrend: 0,
    ormSubmissions: 0,
    ormTrend: 0,
    pendingAction: 0,
    pendingTrend: 0,
  });
  const [loading, setLoading] = useState(true);

  // Helper function to get cookie value
  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return null;
  };

  useEffect(() => {
    const fetchQuickStats = async () => {
      try {
        // Try to get token from cookies first, then fallback to localStorage
        const token = getCookie("token") || localStorage.getItem("token");
        console.log("Fetching quick stats with token:", token ? "Token exists" : "No token");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/quick-stats`,
          {
            credentials: "include", // Send HttpOnly cookies automatically
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        console.log("Quick stats response status:", response.status);

        if (response.ok) {
          const data = await response.json();
          console.log("Quick stats data:", data);
          setStats(data);
        } else {
          const errorText = await response.text();
          console.error("Quick stats error response:", errorText);
        }
      } catch (error) {
        console.error("Error fetching quick stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuickStats();
  }, []);

  return (
    <>
      {/* Page Header */}
      <div className="mb-6">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          Dashboard
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Monitor your document management system performance
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Incoming"
          value={loading ? "..." : stats.totalIncoming}
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
              />
            </svg>
          }
          trend={{ value: stats.incomingTrend, isPositive: stats.incomingTrend >= 0 }}
          color="#3b82f6"
        />
        <StatCard
          title="Total Outgoing"
          value={loading ? "..." : stats.totalOutgoing}
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
              />
            </svg>
          }
          trend={{ value: stats.outgoingTrend, isPositive: stats.outgoingTrend >= 0 }}
          color="#8b5cf6"
        />
        <StatCard
          title="ORM Submissions"
          value={loading ? "..." : stats.ormSubmissions}
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
              />
            </svg>
          }
          trend={{ value: stats.ormTrend, isPositive: stats.ormTrend >= 0 }}
          color="#10b981"
        />
        <StatCard
          title="Pending Action"
          value={loading ? "..." : stats.pendingAction}
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
          trend={{ value: stats.pendingTrend, isPositive: stats.pendingTrend <= 0 }}
          color="#f59e0b"
        />
      </div>

      {/* Reports & Charts Section */}
      <div className="space-y-6">
        {/* Incoming Documents Chart */}
        <IncomingDocumentsChart />

        {/* Outgoing & ORM Charts - Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <OutgoingDocumentsChart />
          <ORMAnalyticsChart />
        </div>

        {/* Calendar with Task Manager */}
        <CalendarWithTasks />
      </div>
    </>
  );
}
