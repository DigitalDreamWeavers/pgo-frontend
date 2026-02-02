import { CheckCircle2, Circle, Clock } from "lucide-react";

interface TimelineItem {
    title: string;
    date: string | Date | null;
    description?: string;
    status: "completed" | "current" | "pending";
}

interface DocumentHistoryTimelineProps {
    createdAt: string;
    actionTaken?: string;
    remarksHistory?: any[];
}

export function DocumentHistoryTimeline({ createdAt, actionTaken, remarksHistory = [] }: DocumentHistoryTimelineProps) {
    // Construct timeline items
    const items: TimelineItem[] = [
        {
            title: "Document Created",
            date: createdAt,
            description: "Document was encoded into the system.",
            status: "completed"
        }
    ];

    // Add remarks to timeline
    if (remarksHistory && remarksHistory.length > 0) {
        remarksHistory.forEach(remark => {
            items.push({
                title: "Remark Added",
                date: remark.created_at,
                description: remark.remark,
                status: "completed"
            });
        });
    }

    // Add current action
    if (actionTaken) {
        items.push({
            title: "Action Taken",
            date: null, // Usually this is the latest state
            description: actionTaken,
            status: "current"
        });
    }

    // Sort by date desc (newest first)
    items.sort((a, b) => {
        if (!a.date) return -1;
        if (!b.date) return 1;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    const formatDate = (date: string | Date | null) => {
        if (!date) return "";
        return new Date(date).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    return (
        <div className="space-y-6">
            <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Timeline</h3>
            <div className="relative pl-6 border-l-2 border-zinc-200 dark:border-zinc-800 space-y-8">
                {items.map((item, index) => (
                    <div key={index} className="relative">
                        <div className={`absolute -left-[29px] top-0 p-1 rounded-full bg-white dark:bg-zinc-950 border-2 ${item.status === 'completed' ? 'border-emerald-500 text-emerald-500' :
                            item.status === 'current' ? 'border-blue-500 text-blue-500' :
                                'border-zinc-300 text-zinc-300'
                            }`}>
                            {item.status === 'completed' ? <CheckCircle2 size={16} /> :
                                item.status === 'current' ? <Clock size={16} /> :
                                    <Circle size={16} />}
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                                {item.title}
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                {item.date ? formatDate(item.date) : "Current Status"}
                            </span>
                            {item.description && (
                                <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1 bg-zinc-50 dark:bg-zinc-900 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800">
                                    {item.description}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
