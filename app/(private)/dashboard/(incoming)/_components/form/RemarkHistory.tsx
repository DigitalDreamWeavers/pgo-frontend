import { UseFormReturn } from "react-hook-form";
import { DocumentFormData, DocumentRecord } from "@/lib/schemas";

interface RemarkHistoryProps {
    form: UseFormReturn<DocumentFormData>;
    editData: DocumentRecord | null;
    isReceiving: boolean;
}

export function RemarkHistory({ form, editData, isReceiving }: RemarkHistoryProps) {
    const { register } = form;

    if (!isReceiving || !editData) return null;

    return (
        <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                Remarks History
            </h3>

            <div className="space-y-3 max-h-48 overflow-y-auto px-1">
                {editData.remarksHistory && editData.remarksHistory.length > 0 ? (
                    editData.remarksHistory.map((remark) => (
                        <div key={remark.id} className="bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/50">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{remark.user?.name || 'Unknown User'}</span>
                                <span className="text-[10px] text-zinc-500">{new Date(remark.created_at).toLocaleString()}</span>
                            </div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{remark.remark}</p>
                            <div className="mt-1 flex items-center gap-1.5">
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400 font-medium tracking-tight">
                                    {remark.user?.department || 'N/A'}
                                </span>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-xs text-zinc-500 italic text-center py-4">No remarks yet.</p>
                )}
            </div>

            {/* Add New Remark Input */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Add New Remark
                </label>
                <textarea
                    {...register("new_remark")}
                    placeholder="Type your comment here..."
                    rows={2}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all resize-none text-sm"
                />
                {/* Remark Error */}
                {form.formState.errors.new_remark && <p className="text-xs text-red-500 mt-1">{form.formState.errors.new_remark.message as string}</p>}
            </div>
        </div>
    );
}
