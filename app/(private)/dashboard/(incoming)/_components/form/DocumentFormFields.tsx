import { UseFormReturn } from "react-hook-form";
import { DocumentFormData } from "@/lib/schemas";

interface DocumentFormFieldsProps {
    form: UseFormReturn<DocumentFormData>;
    isReceiving: boolean;
}

export function DocumentFormFields({ form, isReceiving }: DocumentFormFieldsProps) {
    const { register, formState: { errors } } = form;

    return (
        <>
            {isReceiving && (
                <>
                    {/* Date */}
                    <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                            Date *
                        </label>
                        <input
                            type="date"
                            {...register("date")}
                            className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-medium"
                        />
                        {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message as string}</p>}
                    </div>

                    {/* Control No */}
                    <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                            Control No *
                        </label>
                        <input
                            type="text"
                            {...register("control_no")}
                            placeholder="e.g., REC-2024-001"
                            className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-medium"
                        />
                        {errors.control_no && <p className="text-xs text-red-500 mt-1">{errors.control_no.message as string}</p>}
                    </div>
                </>
            )}

            {/* Barangay */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Barangay
                </label>
                <input
                    type="text"
                    {...register("organization_barangay")}
                    placeholder="e.g., Barangay 01"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
                {errors.organization_barangay && <p className="text-xs text-red-500 mt-1">{errors.organization_barangay.message as string}</p>}
            </div>

            {/* Municipal */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Municipal
                </label>
                <input
                    type="text"
                    {...register("municipality_address")}
                    placeholder="e.g., Municipality Name"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
                {errors.municipality_address && <p className="text-xs text-red-500 mt-1">{errors.municipality_address.message as string}</p>}
            </div>

            {/* Province */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Province
                </label>
                <input
                    type="text"
                    {...register("province")}
                    readOnly
                    className="w-full px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 cursor-not-allowed font-medium"
                />
            </div>

            {/* Name */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Name
                </label>
                <input
                    type="text"
                    {...register("name")}
                    placeholder="Full name"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message as string}</p>}
            </div>

            {/* Contact */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Contact
                </label>
                <input
                    type="text"
                    {...register("contact")}
                    placeholder="09xx-xxx-xxxx"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
                {errors.contact && <p className="text-xs text-red-500 mt-1">{errors.contact.message as string}</p>}
            </div>
        </>
    );
}
