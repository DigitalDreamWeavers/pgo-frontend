"use client";

import { useState, useEffect } from "react";
import { QuickStatsCard } from "./_components/QuickStatsCard";
import { IncomingDocumentsChart } from "./_components/IncomingDocumentsChart";
import { OutgoingDocumentsChart } from "./_components/OutgoingDocumentsChart";
import { ORMAnalyticsChart } from "./_components/ORMAnalyticsChart";
import { TrendingUp } from "lucide-react";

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

  useEffect(() => {
    const fetchQuickStats = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/quick-stats`,
          {
            credentials: "include", // Send HttpOnly cookies automatically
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
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          Dashboard
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Overview of document management system
        </p>
      </header>

      {/* Quick Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <QuickStatsCard
          title="Incoming Documents"
          value={stats.totalIncoming}
          trend={stats.incomingTrend}
          icon={TrendingUp}
          loading={loading}
        />
        <QuickStatsCard
          title="Outgoing Documents"
          value={stats.totalOutgoing}
          trend={stats.outgoingTrend}
          icon={TrendingUp}
          loading={loading}
        />
        <QuickStatsCard
          title="ORM Submissions"
          value={stats.ormSubmissions}
          trend={stats.ormTrend}
          icon={TrendingUp}
          loading={loading}
        />
        <QuickStatsCard
          title="Pending Action"
          value={stats.pendingAction}
          trend={stats.pendingTrend}
          icon={TrendingUp}
          loading={loading}
        />
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-lg p-6 border border-zinc-200 dark:border-zinc-700">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
            Incoming Documents Analytics
          </h2>
          <IncomingDocumentsChart />
        </div>

        <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-lg p-6 border border-zinc-200 dark:border-zinc-700">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
            Outgoing Documents Distribution
          </h2>
          <OutgoingDocumentsChart />
        </div>
      </div>

      {/* ORM Analytics Section */}
      <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-lg p-6 border border-zinc-200 dark:border-zinc-700">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          ORM Analytics (Last 7 Days)
        </h2>
        <ORMAnalyticsChart />
      </div>
    </div>
  );
}
