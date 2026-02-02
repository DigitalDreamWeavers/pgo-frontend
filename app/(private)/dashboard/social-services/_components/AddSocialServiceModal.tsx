"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { ServiceType, AssistiveDevice, HospitalBill, MedicineRequest } from "../types";
import { toast } from "sonner";

interface AddSocialServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    serviceType: ServiceType;
    editData?: any;
}

export function AddSocialServiceModal({
    isOpen,
    onClose,
    onSuccess,
    serviceType,
    editData,
}: AddSocialServiceModalProps) {
    const { accentColorValue } = useAccentColor();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const { register, handleSubmit, reset, setError, formState: { errors } } = useForm({
        defaultValues: editData || {},
    });

    const onSubmit = async (data: any) => {
        setIsSubmitting(true);
        try {
            // Use relative path to leverage Next.js rewrite proxy and handle cookies correctly
            const endpoint = `/api/social-services/${serviceType}${editData ? `/${editData.id}` : ''}`;
            const method = editData ? 'PUT' : 'POST';

            const response = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json();

                if (response.status === 422 && errorData.errors) {
                    Object.keys(errorData.errors).forEach((key) => {
                        setError(key, {
                            type: "server",
                            message: errorData.errors[key][0]
                        });
                    });
                    throw new Error("Please check the form for errors");
                }

                throw new Error(errorData.message || 'Failed to save record');
            }

            setIsSuccess(true);
            setTimeout(() => {
                onSuccess();
                reset();
                setIsSuccess(false);
                onClose();
            }, 1500);
        } catch (error) {
            console.error("Error submitting form:", error);
            toast.error((error as Error).message || "Failed to save record");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        reset();
        setIsSuccess(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <>
            <div
                className="fixed inset-0 bg-black/50 z-[120] backdrop-blur-sm transition-opacity"
                onClick={handleClose}
            />
            <div className="fixed inset-0 flex items-center justify-center z-[130] p-4 pointer-events-none">
                <div
                    className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl pointer-events-auto flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
                        <h2
                            className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100"
                            style={{ fontFamily: "var(--font-cinzel), serif" }}
                        >
                            {isSuccess ? "Success!" : (editData ? "Edit Record" : "Add New Record")}
                        </h2>
                        <button
                            onClick={handleClose}
                            className="p-2 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                        >
                            <svg
                                className="w-5 h-5 text-zinc-600 dark:text-zinc-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>

                    {/* Success State */}
                    {isSuccess ? (
                        <div className="flex-1 p-12 flex flex-col items-center justify-center text-center space-y-6">
                            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Record Saved!</h3>
                                <p className="text-zinc-600 dark:text-zinc-400">
                                    The record has been successfully {editData ? "updated" : "created"}.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {serviceType === "assistive-devices" && <AssistiveDeviceFields register={register} errors={errors} />}
                                {serviceType === "hospital-bills" && <HospitalBillFields register={register} errors={errors} />}
                                {serviceType === "medicine-requests" && <MedicineRequestFields register={register} errors={errors} />}
                            </div>

                            {/* Footer */}
                            <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    disabled={isSubmitting}
                                    className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors font-medium disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-[2] px-4 py-2.5 rounded-xl text-white font-medium transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    style={{ backgroundColor: accentColorValue }}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        editData ? "Update Record" : "Create Record"
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

// Form field components for each service type
function AssistiveDeviceFields({ register, errors }: any) {
    return (
        <>
            <FormField label="Month" name="month" register={register} errors={errors} />
            <FormField label="Date Requested" name="date_requested" type="date" register={register} errors={errors} required />
            <FormField label="Name" name="name" register={register} errors={errors} required className="md:col-span-2" />
            <FormField label="Sitio/Purok/House No." name="sitio_purok_house_no" register={register} errors={errors} />
            <FormField label="Barangay" name="barangay" register={register} errors={errors} required />
            <FormField label="Municipality" name="municipality" register={register} errors={errors} required />
            <FormField label="District" name="district" register={register} errors={errors} required />
            <FormField label="Contact Number" name="contact_number" register={register} errors={errors} required />
            <FormField label="Type of Device" name="type_of_assistive_device" register={register} errors={errors} required />
            <FormField label="Date Received" name="date_received" type="date" register={register} errors={errors} />
            <FormField label="Delivery" name="delivery" register={register} errors={errors} required />
            <FormField
                label="Status"
                name="status"
                register={register}
                errors={errors}
                required
                type="select"
                options={[
                    { value: "pending", label: "Pending" },
                    { value: "received", label: "Received" },
                    { value: "processing", label: "Processing" },
                    { value: "completed", label: "Completed" },
                ]}
            />
        </>
    );
}

function HospitalBillFields({ register, errors }: any) {
    return (
        <>
            <FormField label="Date" name="date" type="date" register={register} errors={errors} required />
            <FormField label="Control No." name="control_no" register={register} errors={errors} required />
            <FormField label="Name of Relative" name="name_of_relative" register={register} errors={errors} required className="md:col-span-2" />
            <FormField label="Street/Block Number" name="street_blk_number" register={register} errors={errors} />
            <FormField label="Barangay" name="barangay" register={register} errors={errors} required />
            <FormField label="Municipality" name="municipality" register={register} errors={errors} required />
            <FormField label="Contact Number" name="contact_number" register={register} errors={errors} required />
            <FormField label="Date Contact" name="date_contact" type="date" register={register} errors={errors} />
            <FormField label="Name of Patient" name="name_of_patient" register={register} errors={errors} required className="md:col-span-2" />
            <FormField label="Diagnosis/Purpose" name="diagnosis_purpose" register={register} errors={errors} className="md:col-span-2" />
            <FormField label="Type of Assistance" name="type_of_assistance" register={register} errors={errors} />
            <FormField label="CDR" name="cdr" register={register} errors={errors} />
            <FormField label="Remarks" name="remarks" register={register} errors={errors} className="md:col-span-2" />
            <FormField
                label="Status"
                name="status"
                register={register}
                errors={errors}
                required
                type="select"
                options={[
                    { value: "pending", label: "Pending" },
                    { value: "approved", label: "Approved" },
                    { value: "processing", label: "Processing" },
                    { value: "completed", label: "Completed" },
                ]}
            />
        </>
    );
}

function MedicineRequestFields({ register, errors }: any) {
    return (
        <>
            <FormField label="Control No." name="control_no" register={register} errors={errors} required />
            <FormField label="Date Request Received" name="date_request_received" type="date" register={register} errors={errors} required />
            <FormField label="Name" name="name" register={register} errors={errors} required className="md:col-span-2" />
            <FormField label="Sitio/Purok/No." name="sitio_purok_no" register={register} errors={errors} />
            <FormField label="Barangay" name="barangay" register={register} errors={errors} required />
            <FormField label="Municipality" name="municipality" register={register} errors={errors} required />
            <FormField label="District" name="district" register={register} errors={errors} required />
            <FormField label="Contact Number" name="contact_number" register={register} errors={errors} required />
            <FormField label="Date Received" name="date_received" type="date" register={register} errors={errors} />
            <FormField label="Delivery" name="delivery" register={register} errors={errors} required />
            <FormField
                label="Status"
                name="status"
                register={register}
                errors={errors}
                required
                type="select"
                options={[
                    { value: "pending", label: "Pending" },
                    { value: "received", label: "Received" },
                    { value: "processing", label: "Processing" },
                    { value: "completed", label: "Completed" },
                ]}
            />
            <FormField label="Count" name="count" type="number" register={register} errors={errors} />
            <FormField label="Care Of" name="care_of" register={register} errors={errors} className="md:col-span-2" />
            <FormField label="Medications" name="meds" register={register} errors={errors} className="md:col-span-2" />
        </>
    );
}

// Reusable form field component
function FormField({ label, name, register, errors, required = false, type = "text", className = "", options = [] }: any) {
    return (
        <div className={className}>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {type === "select" ? (
                <div className="relative">
                    <select
                        {...register(name, { required: required ? `${label} is required` : false })}
                        className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all appearance-none"
                    >
                        <option value="">Select {label}</option>
                        {options.map((option: any) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                        <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            ) : (
                <input
                    type={type}
                    {...register(name, { required: required ? `${label} is required` : false })}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
            )}
            {errors[name] && (
                <p className="text-xs text-red-500 mt-1">{errors[name].message}</p>
            )}
        </div>
    );
}
