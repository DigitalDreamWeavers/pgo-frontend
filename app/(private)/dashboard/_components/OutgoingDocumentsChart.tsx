"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useAccentColor } from "@/contexts/AccentColorContext";

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1', '#14b8a6'];

interface ChartData {
    name: string;
    value: number;
}

export function OutgoingDocumentsChart() {
    const { accentColorValue } = useAccentColor();
    const [data, setData] = useState<ChartData[]>([]);
    const [loading, setLoading] = useState(true);

    const getCookie = (name: string) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop()?.split(';').shift();
        return null;
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = getCookie("token") || localStorage.getItem("token");
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/outgoing-analytics`,
                    {
                        credentials: "include",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );

                if (response.ok) {
                    const apiData = await response.json();
                    setData(apiData);
                }
            } catch (error) {
                console.error("Error fetching outgoing analytics:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
            <div className="mb-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                    Outgoing Documents Distribution
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Documents sent by category
                </p>
            </div>

            {loading ? (
                <div className="h-[300px] flex items-center justify-center text-zinc-500">
                    Loading chart data...
                </div>
            ) : data.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-zinc-500">
                    No outgoing documents data available
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                border: '1px solid #e4e4e7',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            }}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                        />
                    </PieChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
