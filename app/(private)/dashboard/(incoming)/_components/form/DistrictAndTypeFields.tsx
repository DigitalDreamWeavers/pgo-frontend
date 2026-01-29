import { UseFormReturn } from "react-hook-form";
import { DocumentFormData } from "@/lib/schemas";

interface DistrictAndTypeFieldsProps {
    form: UseFormReturn<DocumentFormData>;
    isReceiving: boolean;
}

export function DistrictAndTypeFields({ form }: DistrictAndTypeFieldsProps) {
    const { register } = form;

    return (
        <>
            {/* District Dropdown */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    District
                </label>
                <select
                    {...register("district")}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-medium"
                >
                    <option value="">Select District</option>
                    <option value="District 1">District 1</option>
                    <option value="District 2">District 2</option>
                    <option value="District 3">District 3</option>
                </select>
                {/* District Error */}
                {form.formState.errors.district && <p className="text-xs text-red-500 mt-1">{form.formState.errors.district.message as string}</p>}
            </div>

            {/* Request Type Dropdown */}
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Request Type
                </label>
                <select
                    {...register("type")}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-medium"
                >
                    <option value="">Select Request Type</option>
                    <option value="School">School</option>
                    <option value="Construction Materials">Construction Materials</option>
                    <option value="Infra">Infra</option>
                </select>
                {/* Type Error */}
                {form.formState.errors.type && <p className="text-xs text-red-500 mt-1">{form.formState.errors.type.message as string}</p>}
            </div>

            {/* Advanced Fields (Hidden in details/summary in original, moving here to simplify for now or keep in details in main form if needed, but the original bad practice was huge form. Let's keep it simple here.
               Wait, the original had a specific advanced fields section for legacy remarks/type.
               I will extract details/summary to the main form or a specific component.
            */}
        </>
    );
}

export function AdvancedFields({ form, isReceiving }: DistrictAndTypeFieldsProps) {
    const { register } = form;

    if (!isReceiving) return null;

    return (
        <details className="mt-4">
            <summary className="text-xs text-zinc-500 cursor-pointer hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors py-2">
                Show advanced fields (Type, Legacy Remarks)
            </summary>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Type
                    </label>
                    <input
                        type="text"
                        {...register("type")}
                        placeholder="e.g., Letter, Request"
                        className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Legacy Remarks
                    </label>
                    <input
                        type="text"
                        {...register("remarks")}
                        placeholder="Any additional notes"
                        className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                    />
                </div>
            </div>
        </details>
    );
}
