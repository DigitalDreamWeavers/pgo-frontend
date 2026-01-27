"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAccentColor } from "@/contexts/AccentColorContext";

// Mock data - replace with real API data
const generateMockData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return months.map(month => ({
        month,
        econcern: Math.floor(Math.random() * 100) + 20,
        fbPages: Math.floor(Math.random() * 80) + 15,
        contact: Math.floor(Math.random() * 60) + 10,
    }));
};

export function ORMAnalyticsChart() {
    const { accentColorValue } = useAccentColor();
    const data = generateMockData();

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
            <div className="mb-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                    ORM Analytics Trend
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Monthly trend of E-Concern, FB Pages, and Contact submissions
                </p>
            </div>

            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
                    <XAxis
                        dataKey="month"
                        className="text-xs fill-zinc-600 dark:fill-zinc-400"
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
                    <Line
                        type="monotone"
                        dataKey="econcern"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        name="E-Concern"
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                    <Line
                        type="monotone"
                        dataKey="fbPages"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        name="FB Pages"
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                    <Line
                        type="monotone"
                        dataKey="contact"
                        stroke={accentColorValue || "#10b981"}
                        strokeWidth={2}
                        name="Contact"
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
