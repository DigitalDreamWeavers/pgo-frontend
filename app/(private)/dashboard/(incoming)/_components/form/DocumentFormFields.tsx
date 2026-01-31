import { useEffect, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { DocumentFormData } from "@/lib/schemas";
import { locationService, Municipality, Barangay } from "@/lib/location-service";

interface DocumentFormFieldsProps {
    form: UseFormReturn<DocumentFormData>;
    isReceiving: boolean;
}

export function DocumentFormFields({ form, isReceiving }: DocumentFormFieldsProps) {
    const { register, watch, setValue, formState: { errors } } = form;

    const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
    const [barangays, setBarangays] = useState<Barangay[]>([]);
    const [loadingMunicipalities, setLoadingMunicipalities] = useState(false);
    const [loadingBarangays, setLoadingBarangays] = useState(false);

    const watchedMunicipality = watch("municipality_address");

    // Fetch municipalities on mount
    useEffect(() => {
        const fetchMunicipalities = async () => {
            setLoadingMunicipalities(true);
            const data = await locationService.getTarlacMunicipalities();
            setMunicipalities(data);
            setLoadingMunicipalities(false);
        };
        fetchMunicipalities();
    }, []);

    // Fetch barangays when municipality changes
    useEffect(() => {
        const fetchBarangays = async () => {
            if (!watchedMunicipality) {
                setBarangays([]);
                return;
            }

            const municipality = municipalities.find(m => m.name === watchedMunicipality);
            if (municipality) {
                setLoadingBarangays(true);
                const data = await locationService.getBarangays(municipality.code);
                setBarangays(data);
                setLoadingBarangays(false);
            }
        };

        fetchBarangays();
    }, [watchedMunicipality, municipalities]);

    // Recommended Fix: Sync display after loading data
    // This solves the race condition where form values are set before the options are fetched
    useEffect(() => {
        if (!loadingMunicipalities && municipalities.length > 0 && watchedMunicipality) {
            setValue("municipality_address", watchedMunicipality);
        }
    }, [loadingMunicipalities, municipalities, watchedMunicipality, setValue]);

    const watchedBarangay = watch("organization_barangay");
    useEffect(() => {
        if (!loadingBarangays && barangays.length > 0 && watchedBarangay) {
            setValue("organization_barangay", watchedBarangay);
        }
    }, [loadingBarangays, barangays, watchedBarangay, setValue]);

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
                            Control No
                        </label>
                        <input
                            type="text"
                            {...register("control_no")}
                            readOnly
                            disabled
                            placeholder="System Generated (REC-YYYY-XXXX)"
                            className="w-full px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 cursor-not-allowed font-medium"
                        />
                        {errors.control_no && <p className="text-xs text-red-500 mt-1">{errors.control_no.message as string}</p>}
                    </div>
                </>
            )}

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

            {/* Municipal */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Municipal * {loadingMunicipalities && <span className="text-xs text-zinc-400 animate-pulse ml-2">Loading...</span>}
                </label>
                <select
                    {...register("municipality_address")}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                    onChange={(e) => {
                        setValue("municipality_address", e.target.value);
                        setValue("organization_barangay", ""); // Reset barangay when municipality changes
                    }}
                >
                    <option value="">Select Municipality</option>
                    {municipalities.map((m) => (
                        <option key={m.code} value={m.name}>
                            {m.name}
                        </option>
                    ))}
                </select>
                {errors.municipality_address && <p className="text-xs text-red-500 mt-1">{errors.municipality_address.message as string}</p>}
            </div>

            {/* Barangay */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Barangay {loadingBarangays && <span className="text-xs text-zinc-400 animate-pulse ml-2">Loading...</span>}
                </label>
                <select
                    {...register("organization_barangay")}
                    disabled={!watchedMunicipality || loadingBarangays}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <option value="">{watchedMunicipality ? (loadingBarangays ? "Loading..." : "Select Barangay") : "Select Municipality first"}</option>
                    {barangays.map((b) => (
                        <option key={b.code} value={b.name}>
                            {b.name}
                        </option>
                    ))}
                </select>
                {errors.organization_barangay && <p className="text-xs text-red-500 mt-1">{errors.organization_barangay.message as string}</p>}
            </div>

            {/* Name */}
            <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Name *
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
