import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { getStatusColor } from "../../../../utils/documentUtils";
import { ActionToolbar } from "./ActionToolbar";

interface DocumentHeaderProps {
    controlNo: string;
    status: string;
    amountApproved?: number;
    onPrint: () => void;
    onEdit: () => void;
    onDelete?: () => void;
}

export function DocumentHeader({ controlNo, status, amountApproved, onPrint, onEdit, onDelete }: DocumentHeaderProps) {
    const router = useRouter();
    const statusColor = getStatusColor(status as any);

    return (
        <div className="flex flex-col gap-6 pb-6 border-b border-zinc-200 dark:border-zinc-800">
            {/* Top Navigation Row */}
            <div className="flex items-center justify-between">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors group"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-medium">Back to Records</span>
                </button>

                <ActionToolbar
                    onPrint={onPrint}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    canDelete={!!onDelete}
                />
            </div>

            {/* Title and Status Row */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight font-heading">
                            {controlNo}
                        </h1>
                        <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${statusColor}`}>
                            {status}
                        </div>
                    </div>
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium">
                        Document Detail View
                    </p>
                </div>

                {amountApproved && amountApproved > 0 && (
                    <div className="flex flex-col items-end">
                        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Approved Amount</span>
                        <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                            ₱{Number(amountApproved).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
