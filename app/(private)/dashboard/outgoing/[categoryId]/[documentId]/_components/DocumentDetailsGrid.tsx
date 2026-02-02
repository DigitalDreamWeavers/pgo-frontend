"use client";

import { Calendar, Tag, User, Truck, Wallet, FileText, Hash } from "lucide-react";
import { format } from "date-fns";

interface DocumentDetailsGridProps {
    document: any;
}

export function DocumentDetailsGrid({ document }: DocumentDetailsGridProps) {
    const details = [
        {
            icon: Calendar,
            label: "Date",
            value: document.date ? format(new Date(document.date), "PPP") : "-",
            color: "text-blue-500",
            bgColor: "bg-blue-50 dark:bg-blue-900/20",
        },
        {
            icon: Tag,
            label: "Category",
            value: document.category,
            color: "text-purple-500",
            bgColor: "bg-purple-50 dark:bg-purple-900/20",
            capitalize: true,
        },
        {
            icon: User,
            label: "Recipient",
            value: document.recipient,
            color: "text-emerald-500",
            bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
            hide: !document.recipient,
        },
        {
            icon: Wallet,
            label: "Amount",
            value: document.amount ? `₱${parseFloat(document.amount).toLocaleString()}` : null,
            color: "text-amber-500",
            bgColor: "bg-amber-50 dark:bg-amber-900/20",
            hide: !document.amount,
        },
        {
            icon: Truck,
            label: "Vehicle",
            value: document.vehicle,
            color: "text-indigo-500",
            bgColor: "bg-indigo-50 dark:bg-indigo-900/20",
            hide: !document.vehicle,
        },
        {
            icon: User,
            label: "Driver",
            value: document.driver,
            color: "text-sky-500",
            bgColor: "bg-sky-50 dark:bg-sky-900/20",
            hide: !document.driver,
        },
        {
            icon: FileText,
            label: "Document Type",
            value: document.type,
            color: "text-rose-500",
            bgColor: "bg-rose-50 dark:bg-rose-900/20",
            hide: !document.type,
        },
        {
            icon: Hash,
            label: "Record ID",
            value: `#${document.id}`,
            color: "text-zinc-500",
            bgColor: "bg-zinc-50 dark:bg-zinc-900/40",
        }
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {details.filter(d => !d.hide).map((detail, index) => (
                <div
                    key={index}
                    className="group bg-white dark:bg-zinc-900/50 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                >
                    <div className="flex items-start gap-4">
                        <div className={`p-2.5 rounded-xl ${detail.bgColor} ${detail.color} transition-transform group-hover:scale-110 duration-300`}>
                            <detail.icon size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-1">
                                {detail.label}
                            </p>
                            <p className={`font-semibold text-zinc-900 dark:text-zinc-100 truncate ${detail.capitalize ? 'capitalize' : ''}`}>
                                {detail.value || "-"}
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
