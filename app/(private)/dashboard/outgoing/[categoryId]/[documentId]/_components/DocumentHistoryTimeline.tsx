"use client";

import { Calendar, Clock, Edit2, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

interface DocumentHistoryTimelineProps {
    createdAt: string;
    updatedAt: string;
}

export function DocumentHistoryTimeline({ createdAt, updatedAt }: DocumentHistoryTimelineProps) {
    const events = [
        {
            title: "Record Created",
            date: createdAt,
            icon: CheckCircle2,
            color: "text-emerald-500",
            bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
            description: "Document was officially logged into the system."
        },
        {
            title: "Last Modified",
            date: updatedAt,
            icon: Edit2,
            color: "text-blue-500",
            bgColor: "bg-blue-50 dark:bg-blue-900/20",
            description: "The most recent update to this record.",
            hide: createdAt === updatedAt
        }
    ].filter(e => !e.hide);

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-8">
                Record Activity
            </h3>

            <div className="space-y-8 relative">
                {/* Timeline Line */}
                <div className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-zinc-100 dark:bg-zinc-800" />

                {events.map((event, index) => (
                    <div key={index} className="relative flex gap-6 group">
                        <div className={`relative z-10 w-10 h-10 rounded-xl ${event.bgColor} ${event.color} flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-110`}>
                            <event.icon size={18} />
                        </div>
                        <div className="flex-1 pt-0.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                                <h4 className="font-bold text-zinc-900 dark:text-zinc-100 italic">
                                    {event.title}
                                </h4>
                                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 uppercase tracking-tight bg-zinc-50 dark:bg-zinc-800/50 px-2 py-0.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                                    <Clock size={12} />
                                    {format(new Date(event.date), "MMM d, yyyy • h:mm a")}
                                </div>
                            </div>
                            <p className="text-sm text-zinc-500 font-medium">
                                {event.description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
