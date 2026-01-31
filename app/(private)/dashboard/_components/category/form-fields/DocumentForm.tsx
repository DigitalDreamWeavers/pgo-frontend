"use client";

import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DocumentSchema, DocumentFormData } from "@/lib/schemas";
import { toast } from "sonner";
import { assignableCategories } from "../../../(incoming)/data";
import { DEPARTMENTS, STATUSES, DISTRICTS, REQUEST_TYPES } from "./constants";
import { InputField } from "./InputField";
import { SelectField } from "./SelectField";
import { LocationFields } from "./LocationFields";
import { FileUploadField } from "./FileUploadField";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useEffect } from "react";

interface DocumentFormProps {
    editData?: any;
    initialCategory?: string;
    userDepartment?: string;
    onSuccess: () => void;
    onCancel: () => void;
}

export function DocumentForm({
    editData,
    initialCategory,
    userDepartment = "",
    onSuccess,
    onCancel,
}: DocumentFormProps) {
    const { accentColorValue } = useAccentColor();
    const isReceiving = userDepartment.toLowerCase() === 'receiving';
    const isBarangayAffairs = userDepartment.toLowerCase() === 'barangay affairs';

    const initialDept = initialCategory && DEPARTMENTS.includes(initialCategory)
        ? initialCategory
        : "Receiving";

    const methods = useForm<DocumentFormData>({
        resolver: zodResolver(DocumentSchema),
        defaultValues: {
            control_no: "",
            date: new Date().toISOString().split("T")[0],
            particulars: "",
            department: initialDept,
            category: initialCategory || (assignableCategories[0]?.name || ""),
            organization_barangay: "",
            municipality_address: "",
            name: "",
            contact: "",
            action_taken: "",
            amount_approved: "",
            status: "pending",
            type: "",
            district: "",
            requisitioner: "",
            remarks: "",
            new_remark: "",
            province: "Tarlac",
            images: [],
        },
    });

    const { handleSubmit, reset, setValue, watch, formState: { isSubmitting, errors } } = methods;

    // Sync edit data
    useEffect(() => {
        if (editData) {
            let formattedAmount = "";
            const amt = editData.amount_approved ?? editData.approvedAmount;
            if (amt != null) {
                const num = parseFloat(String(amt).replace(/,/g, ''));
                if (!isNaN(num)) {
                    formattedAmount = num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                }
            }

            reset({
                control_no: editData.control_no || editData.code || "",
                date: editData.date ? new Date(editData.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
                particulars: editData.particulars || "",
                department: editData.department || initialDept,
                category: editData.category || initialCategory || (assignableCategories[0]?.name || ""),
                organization_barangay: editData.organization_barangay || editData.barangay || "",
                municipality_address: editData.municipality_address || editData.municipality || "",
                name: editData.name || editData.requitioner || "",
                contact: editData.contact || editData.contactNumber || "",
                action_taken: editData.action_taken || "",
                amount_approved: formattedAmount,
                status: editData.status || "pending",
                type: editData.type || "",
                district: editData.district || "",
                requisitioner: editData.requisitioner || editData.name || "",
                remarks: editData.remarks || "",
                new_remark: "",
                province: editData.province || "Tarlac",
                images: [],
            });
        } else {
            reset({
                control_no: "",
                date: new Date().toISOString().split("T")[0],
                particulars: "",
                department: initialDept,
                category: initialCategory || (assignableCategories[0]?.name || ""),
                organization_barangay: "",
                municipality_address: "",
                name: "",
                contact: "",
                action_taken: "",
                amount_approved: "",
                status: "pending",
                type: "",
                district: "",
                requisitioner: "",
                remarks: "",
                new_remark: "",
                province: "Tarlac",
                images: [],
            });
        }
    }, [editData, reset, initialDept, initialCategory]);

    // Update department when category changes
    const watchedCategory = watch("category");
    useEffect(() => {
        if (watchedCategory) {
            const matchingDept = DEPARTMENTS.find(d =>
                d.toLowerCase().replace(/\s/g, '') === watchedCategory.toLowerCase().replace(/\s/g, '') ||
                (watchedCategory === "Use of Facilities" && d === "Use Of Facilities") ||
                (watchedCategory === "Use of Vehicle and Ambulance" && d === "Use of Vehicle Ambulance") ||
                (watchedCategory === "Appointment/Meeting" && d === "Appointment Meeting")
            );
            if (matchingDept) setValue("department", matchingDept);
        }
    }, [watchedCategory, setValue]);

    const onSubmit = async (data: DocumentFormData) => {
        try {
            const url = editData
                ? `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/my-department/records/${editData.id}`
                : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/receiving-records`;

            const formData = new FormData();
            Object.entries(data).forEach(([key, value]) => {
                if (key === 'images' && Array.isArray(value)) {
                    value.forEach((file) => formData.append('images[]', file));
                } else if (key === 'amount_approved') {
                    const rawAmount = value ? String(value).replace(/,/g, '') : '';
                    formData.append(key, rawAmount ? String(parseFloat(rawAmount)) : '');
                } else if (value != null) {
                    formData.append(key, String(value));
                }
            });

            if (editData) formData.append('_method', 'PUT');

            const response = await fetch(url, {
                method: "POST",
                headers: { "Accept": "application/json" },
                credentials: "include",
                body: formData,
            });

            const resData = await response.json();

            if (!response.ok) {
                throw new Error(resData.message || resData.error || "Request failed");
            }

            toast.success(`Document ${editData ? 'updated' : 'created'} successfully`);
            onSuccess();
        } catch (error: any) {
            toast.error(error.message || "An error occurred");
        }
    };

    return (
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {isReceiving && (
                        <>
                            <InputField label="Date" type="date" required {...methods.register("date")} error={errors.date} />
                            <InputField label="Control No" placeholder="REC-2024-001" required {...methods.register("control_no")} error={errors.control_no} />
                        </>
                    )}

                    <LocationFields />

                    <InputField label="Province" {...methods.register("province")} readOnly className="bg-zinc-50 dark:bg-zinc-800/50 cursor-not-allowed opacity-70" />

                    {isBarangayAffairs && (
                        <>
                            <SelectField label="District" required options={DISTRICTS.map(d => ({ label: d, value: d }))} {...methods.register("district")} error={errors.district} />
                            <SelectField label="Request Type" required options={REQUEST_TYPES.map(t => ({ label: t, value: t }))} {...methods.register("type")} error={errors.type} />
                        </>
                    )}

                    <InputField label="Name / Sender" required {...methods.register("name")} error={errors.name} />
                    <InputField label="Contact" placeholder="09XXXXXXXXX" {...methods.register("contact")} error={errors.contact} />

                    {isReceiving && (
                        <div className="md:col-span-2">
                            <SelectField
                                label="Assign To"
                                required
                                options={assignableCategories.map(cat => ({ label: cat.name, value: cat.name }))}
                                {...methods.register("category")}
                                error={errors.category}
                                className="font-bold text-lg"
                                style={{ color: accentColorValue }}
                            />
                        </div>
                    )}

                    {!isReceiving && editData && (
                        <>
                            <SelectField label="Review Action" required options={STATUSES.map(s => ({ label: s.toUpperCase(), value: s }))} {...methods.register("status")} error={errors.status} className="font-black" />
                            <InputField
                                label="Approved Amount"
                                placeholder="0.00"
                                {...methods.register("amount_approved")}
                                onBlur={(e) => {
                                    const val = e.target.value.replace(/,/g, '');
                                    if (val && !isNaN(parseFloat(val))) {
                                        setValue("amount_approved", parseFloat(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
                                    }
                                }}
                                className="font-bold text-lg"
                            />
                        </>
                    )}

                    {(!isBarangayAffairs && !isReceiving) && (
                        <div className="md:col-span-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Particulars</label>
                            <textarea
                                {...methods.register("particulars")}
                                rows={3}
                                className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all resize-none italic mt-1.5"
                            />
                            {errors.particulars && <p className="text-xs text-red-500 mt-1">{errors.particulars.message}</p>}
                        </div>
                    )}

                    {isReceiving && !editData && (
                        <div className="md:col-span-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Initial Remarks</label>
                            <textarea
                                {...methods.register("remarks")}
                                rows={3}
                                placeholder="Add any initial notes or details here..."
                                className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all resize-none mt-1.5"
                            />
                        </div>
                    )}

                    <div className="md:col-span-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <FileUploadField />
                    </div>
                </div>

                {/* Remarks History */}
                {isReceiving && editData && (
                    <div className="space-y-4 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">History</h3>
                        <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                            {(editData.remarksHistory || []).map((remark: any) => (
                                <div key={remark.id} className="bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{remark.user?.name || 'User'}</span>
                                        <span className="text-[10px] text-zinc-500">{new Date(remark.created_at).toLocaleString()}</span>
                                    </div>
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400 italic line-clamp-3">{remark.remark}</p>
                                </div>
                            ))}
                            {(!editData.remarksHistory || editData.remarksHistory.length === 0) && (
                                <p className="text-xs text-zinc-500 text-center py-4">No history records yet.</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Add New Remark</label>
                            <textarea
                                {...methods.register("new_remark")}
                                rows={2}
                                className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all resize-none mt-1.5"
                                placeholder="Type your follow-up note here..."
                            />
                        </div>
                    </div>
                )}

                {/* Form Actions */}
                <div className="pt-8 flex items-center gap-3 bg-white dark:bg-zinc-900 sticky bottom-0 z-20">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-[2] px-4 py-3 rounded-xl text-white font-bold shadow-xl shadow-zinc-200 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] transition-all"
                        style={{ backgroundColor: accentColorValue }}
                    >
                        {isSubmitting ? "Processing..." : (editData ? "Update Document" : "Create Document")}
                    </button>
                </div>
            </form>
        </FormProvider>
    );
}
