"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAccentColor } from "@/contexts/AccentColorContext";

// Mock data - replace with real API data
const generateMockData = () => {
    const categories = [
        "Barangay Affairs",
        "Financial Assistance",
        "Social Services",
        "Use of Facilities",
        "Appointment/Meeting",
        "Other Request",
        "Use of Vehicle"
    ];

    return categories.map(category => ({
        name: category.length > 15 ? category.substring(0, 12) + '...' : category,
        pending: Math.floor(Math.random() * 50) + 10,
        approved: Math.floor(Math.random() * 100) + 20,
        rejected: Math.floor(Math.random() * 20) + 5,
    }));
};

export function IncomingDocumentsChart() {
    const { accentColorValue } = useAccentColor();
    const data = generateMockData();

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
        </div>
    );
}
