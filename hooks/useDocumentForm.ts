"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { DocumentSchema, DocumentFormData, DocumentRecord } from "@/lib/schemas";
import { DEPARTMENTS } from "@/lib/constants";
import { documentService } from "@/services/documentService";
import { assignableCategories } from "@/app/(private)/dashboard/(incoming)/data";

interface UseDocumentFormProps {
    isOpen: boolean;
    initialCategory?: string;
    editData?: DocumentRecord | null;

    onSuccess: () => void;
}

export function useDocumentForm({
    isOpen,
    initialCategory,
    editData,
    onSuccess,
}: UseDocumentFormProps) {
    const [isSuccess, setIsSuccess] = useState(false);

    // Initialize department based on category name if they are conceptually the same
    const initialDept = initialCategory && (DEPARTMENTS as readonly string[]).includes(initialCategory)
        ? initialCategory
        : "Governor's Office";

    const defaultCategory = assignableCategories[0]?.name || "";

    const form = useForm<DocumentFormData>({
        resolver: zodResolver(DocumentSchema),
        defaultValues: {
            control_no: "",
            date: new Date().toISOString().split("T")[0],
            particulars: "",
            department: initialDept,
            category: initialCategory || defaultCategory,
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
        }
    });

    const { reset, watch, setValue } = form;
    const watchedCategory = watch("category");

    // Reset logic
    useEffect(() => {
        if (isOpen) {
            if (editData) {
                reset({
                    control_no: editData.control_no || editData.code || "",
                    date: editData.date ? new Date(editData.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
                    particulars: editData.particulars || "",
                    department: editData.department || initialDept,
                    category: editData.category || initialCategory || defaultCategory,
                    organization_barangay: editData.organization_barangay || editData.barangay || "",
                    municipality_address: editData.municipality_address || editData.municipality || "",
                    name: editData.name || editData.requitioner || "",
                    contact: editData.contact || editData.contactNumber || "",
                    action_taken: editData.action_taken || "",
                    amount_approved: editData.amount_approved !== undefined ? String(editData.amount_approved) : "",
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
                    category: initialCategory || defaultCategory,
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
        }
    }, [isOpen, initialCategory, initialDept, editData, defaultCategory, reset]);

    // Cleanup success state on close
    useEffect(() => {
        if (!isOpen) {
            setIsSuccess(false);
        }
    }, [isOpen]);

    // Sync department with category
    useEffect(() => {
        const value = watchedCategory;
        if (value) {
            const matchingDept = DEPARTMENTS.find(d =>
                d.toLowerCase().replace(/\s/g, '') === value.toLowerCase().replace(/\s/g, '') ||
                (value === "Financial Assistance" && d === "Financial Assistance") ||
                (value === "Barangay Affairs" && d === "Barangay Affairs") ||
                (value === "Use of Facilities" && d === "Use Of Facilities") ||
                (value === "Use of Vehicle and Ambulance" && d === "Use of Vehicle Ambulance") ||
                (value === "Appointment/Meeting" && d === "Appointment Meeting") ||
                (value === "Other Request" && d === "Other Request")
            );
            if (matchingDept) {
                setValue("department", matchingDept);
            }
        }
    }, [watchedCategory, setValue]);

    const submit = async (data: DocumentFormData) => {
        try {
            if (editData) {
                await documentService.update(editData.id, data);
                toast.success("Document updated successfully");
            } else {
                await documentService.create(data);
                toast.success("Document created successfully");
            }
            setIsSuccess(true);
            onSuccess();
        } catch (error) {
            console.error("Error submitting document:", error);
            // safe access helper or just stringify if needed, but error.message is standard on Error objects
            // casting to any is okay for simple error handling but unknown is safer. keeping any for now as it was there but with intent to fix.
            // Actually user asked to fix all errors.
            const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
            toast.error(errorMessage);
        }
    };

    return {
        form,
        isSuccess,
        setIsSuccess,
        submit: form.handleSubmit(submit),
        isSubmitting: form.formState.isSubmitting,
    };
}
