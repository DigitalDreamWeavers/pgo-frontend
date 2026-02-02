"use client";

import { useState, useEffect } from "react";
import { QuickStatsCard } from "./_components/QuickStatsCard";
import { IncomingDocumentsChart } from "./_components/IncomingDocumentsChart";
import { OutgoingDocumentsChart } from "./_components/OutgoingDocumentsChart";
import { MunicipalityStatsChart } from "./_components/MunicipalityStatsChart";
import { MunicipalityHeatmap } from "./_components/MunicipalityHeatmap";
import { ORMAnalyticsChart } from "./_components/ORMAnalyticsChart";
import { FileText, Send, MessageSquare, Clock } from "lucide-react";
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
  const [period, setPeriod] = useState<"day" | "week" | "month" | "year">("month");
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

  useEffect(() => {
    const fetchQuickStats = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/quick-stats?period=${period}`,
          {
            credentials: "include",
            headers: {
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
  }, [period]);

  const periods = [
    { id: "day", label: "Day" },
    { id: "week", label: "Week" },
    { id: "month", label: "Month" },
    { id: "year", label: "Year" },
  ] as const;

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Overview of document management system
          </p>
        </div>

        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700">
          {periods.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${period === p.id
                ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm"
                : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </header>

      {/* Quick Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <QuickStatsCard
          title="Incoming Documents"
          value={stats.totalIncoming}
          trend={stats.incomingTrend}
          icon={FileText}
          loading={loading}
        />
        <QuickStatsCard
          title="Outgoing Documents"
          value={stats.totalOutgoing}
          trend={stats.outgoingTrend}
          icon={Send}
          loading={loading}
        />
        <QuickStatsCard
          title="ORM Submissions"
          value={stats.ormSubmissions}
          trend={stats.ormTrend}
          icon={MessageSquare}
          loading={loading}
        />
        <QuickStatsCard
          title="Pending Action"
          value={stats.pendingAction}
          trend={stats.pendingTrend}
          icon={Clock}
          loading={loading}
        />
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <IncomingDocumentsChart period={period} />
        <OutgoingDocumentsChart period={period} />
      </div>

      {/* Municipality Statistics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MunicipalityStatsChart period={period} />
        <MunicipalityHeatmap period={period} />
      </div>

      {/* ORM Analytics Section */}
      <ORMAnalyticsChart />

      {/* Calendar Section */}
      <CalendarWithTasks />
    </div>
  );
}
