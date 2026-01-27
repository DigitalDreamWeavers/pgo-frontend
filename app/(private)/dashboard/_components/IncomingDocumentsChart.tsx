"use client";

import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAccentColor } from "@/contexts/AccentColorContext";

interface ChartData {
    name: string;
    pending: number;
    approved: number;
    rejected: number;
}

export function IncomingDocumentsChart() {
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
                    `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/dashboard/incoming-analytics`,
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
                    // Shorten long category names for display
                    const formattedData = apiData.map((item: ChartData) => ({
                        ...item,
                        name: item.name.length > 15 ? item.name.substring(0, 12) + '...' : item.name,
                    }));
                    setData(formattedData);
                }
            } catch (error) {
                console.error("Error fetching incoming analytics:", error);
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
                    Incoming Documents Overview
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Document status by category
                </p>
            </div>

            {loading ? (
                <div className="h-[300px] flex items-center justify-center text-zinc-500">
                    Loading chart data...
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
                        <XAxis
                            dataKey="name"
                            className="text-xs fill-zinc-600 dark:fill-zinc-400"
                            tick={{ fontSize: 11 }}
                        />
                        <YAxis className="text-xs fill-zinc-600 dark:fill-zinc-400" />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                border: '1px solid #e4e4e7',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            }}
                            labelStyle={{ color: '#18181b', fontWeight: 600 }}
                        />
                        <Legend
                            wrapperStyle={{ paddingTop: '20px' }}
                            iconType="circle"
                        />
                        <Bar dataKey="pending" fill="#fbbf24" name="Pending" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="approved" fill={accentColorValue || "#10b981"} name="Approved" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="rejected" fill="#ef4444" name="Rejected" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
