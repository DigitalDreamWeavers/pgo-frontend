import { UseFormReturn } from "react-hook-form";
import { DOCUMENT_STATUSES } from "@/lib/constants";
import { DocumentFormData, DocumentRecord } from "@/lib/schemas";

interface ReviewFieldsProps {
    form: UseFormReturn<DocumentFormData>;
    isReceiving: boolean;
    editData: DocumentRecord | null;
}

export function ReviewFields({ form, isReceiving, editData }: ReviewFieldsProps) {
    const { register, setValue, watch } = form;
    const amountValue = watch("amount_approved");

    if (!editData) return null;

    const formatAmount = (value: string) => {
        if (!value) return "";
        // Remove non-numeric characters except dots
        const cleanValue = value.replace(/[^\d.]/g, "");
        const parts = cleanValue.split(".");
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0];
    };

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/,/g, "");
        if (value === "" || /^\d*\.?\d*$/.test(value)) {
            setValue("amount_approved", value);
        }
    };

    return (
        <>
            {/* Status */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                    Review Action *
                </label>
                <select
                    {...register("status")}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-semibold uppercase text-xs"
                >
                    {DOCUMENT_STATUSES.map((status) => (
                        <option key={status} value={status}>
                            {status.toUpperCase()}
                        </option>
                    ))}
                </select>
                {/* Status Error */}
                {form.formState.errors.status && <p className="text-xs text-red-500 mt-1">{form.formState.errors.status.message as string}</p>}
            </div>

            {/* Approved Amount */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                    Approved Amount (if applicable)
                </label>
                <input
                    type="text"
                    value={formatAmount(amountValue || "")}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-semibold"
                />
                {/* Amount Error */}
                {form.formState.errors.amount_approved && <p className="text-xs text-red-500 mt-1">{form.formState.errors.amount_approved.message as string}</p>}
            </div>
        </>
    );
}
