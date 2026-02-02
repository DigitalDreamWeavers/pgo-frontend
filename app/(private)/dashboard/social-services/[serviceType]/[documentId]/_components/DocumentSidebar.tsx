import { Calendar, Send, FileText, Clock, CheckCircle2 } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface DocumentSidebarProps {
    document: any;
}

export function DocumentSidebar({ document }: DocumentSidebarProps) {
    const { accentColorValue } = useAccentColor();

    const getApprovalDuration = () => {
        if (!document.approved_at || !document.created_at) return null;
        const created = new Date(document.created_at);
        const approved = new Date(document.approved_at);
        const diffTime = Math.abs(approved.getTime() - created.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays === 1 ? "1 Day" : `${diffDays} Days`;
    };

    const approvalDuration = getApprovalDuration();

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 shadow-sm space-y-6">
            <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                Document Info
            </h3>

            <div className="space-y-4">
                <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                        <Calendar size={18} />
                        <span className="text-sm font-medium">Date Received</span>
                    </div>
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {document.date ? new Date(document.date).toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' }) : '-'}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                        <Send size={18} />
                        <span className="text-sm font-medium">Assigned To</span>
                    </div>
                    <span
                        className="text-sm font-bold px-3 py-1 rounded-lg"
                        style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                    >
                        {document.category || "General"}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                        <FileText size={18} />
                        <span className="text-sm font-medium">Request Type</span>
                    </div>
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {document.type || "N/A"}
                    </span>
                </div>


                <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                        <Clock size={18} />
                        <span className="text-sm font-medium">Encoded At</span>
                    </div>
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {new Date(document.created_at).toLocaleString("en-US", {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit'
                        })}
                    </span>
                </div>

                {approvalDuration && (
                    <div className="flex items-center justify-between py-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                            <CheckCircle2 size={18} className="text-emerald-500" />
                            <span className="text-sm font-medium">Approval Duration</span>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100/50 dark:bg-emerald-900/30 px-2 py-1 rounded-lg">
                                {approvalDuration}
                            </span>
                            <span className="text-[10px] text-zinc-400 mt-1 font-medium">
                                Approved: {new Date(document.approved_at).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
