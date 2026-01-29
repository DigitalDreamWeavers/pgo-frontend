import { UseFormReturn } from "react-hook-form";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { assignableCategories } from "@/app/(private)/dashboard/(incoming)/data";
import { DocumentFormData, DocumentRecord } from "@/lib/schemas";

interface ReceivingFieldsProps {
    form: UseFormReturn<DocumentFormData>;
    isReceiving: boolean;
    editData: DocumentRecord | null;
}

export function ReceivingFields({ form, isReceiving, editData }: ReceivingFieldsProps) {
    const { register, watch, formState: { errors } } = form;
    const { accentColorValue } = useAccentColor();

    if (!isReceiving) return null;

    return (
        <>
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Action Taken
                </label>
                <input
                    type="text"
                    {...register("action_taken")}
                    placeholder="Steps taken / current status of action"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
                {errors.action_taken && <p className="text-xs text-red-500 mt-1">{errors.action_taken.message as string}</p>}
            </div>

            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                    Assign To *
                </label>
                <select
                    {...register("category")}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-black uppercase text-xs"
                    style={{ color: accentColorValue }}
                >
                    {assignableCategories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                            {cat.name}
                        </option>
                    ))}
                </select>
                {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category.message as string}</p>}
            </div>

            {editData && (
                <>
                    <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                            Review Status (Read Only)
                        </label>
                        <div className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300 font-bold uppercase text-xs flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${watch('status') === 'approved' ? 'bg-green-500' : watch('status') === 'disapproved' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                            {watch('status')}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                            Approved Amount (Read Only)
                        </label>
                        <div className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300 font-bold">
                            {watch('amount_approved') ? `₱${parseFloat(watch('amount_approved')!).toLocaleString()}` : '-'}
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
