import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DocumentSchema, DocumentFormData } from "@/lib/schemas";
import { DocumentFormFields } from "../../../../(incoming)/_components/form/DocumentFormFields";
import { DistrictAndTypeFields } from "../../../../(incoming)/_components/form/DistrictAndTypeFields";
import { ReviewFields } from "../../../../(incoming)/_components/form/ReviewFields";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface EditDocumentModalProps {
    isOpen: boolean;
    onClose: () => void;
    document: any;
    onUpdate: () => void;
}

export function EditDocumentModal({ isOpen, onClose, document, onUpdate }: EditDocumentModalProps) {
    const router = useRouter();
    const params = useParams();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<DocumentFormData>({
        resolver: zodResolver(DocumentSchema),
        defaultValues: {
            date: "",
            control_no: "",
            province: "Tarlac",
            municipality_address: "",
            organization_barangay: "",
            name: "",
            contact: "",
            particulars: "",
            type: "",
            category: "",
            status: "pending",
            remarks: "",
            amount_approved: "",
            district: ""
        }
    });

    useEffect(() => {
        if (document && isOpen) {
            form.reset({
                date: document.date ? new Date(document.date).toISOString().split('T')[0] : "",
                control_no: document.control_no,
                province: document.province || "Tarlac",
                municipality_address: document.municipality_address,
                organization_barangay: document.organization_barangay,
                name: document.name || document.requisitioner,
                contact: document.contact,
                particulars: document.particulars,
                type: document.type,
                category: document.category,
                status: document.status,
                remarks: document.remarks || "",
                amount_approved: document.amount_approved?.toString() || "",
                district: document.district || ""
            });
        }
    }, [document, isOpen, form]);

    const onSubmit = async (data: DocumentFormData) => {
        setIsSubmitting(true);
        try {
            // Re-implementing with JSON for safety:
            const updateResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/my-department/records/${document.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (!updateResponse.ok) throw new Error("Failed to update document");

            toast.success("Document updated successfully");
            onUpdate();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error("Failed to update document");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
                <DialogHeader className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50">
                    <DialogTitle className="text-xl font-bold">Edit Document Details</DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <DocumentFormFields form={form} isReceiving={true} />
                        <DistrictAndTypeFields form={form} isReceiving={true} />
                        <ReviewFields form={form} isReceiving={true} editData={document} />
                    </div>

                    <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                            Particulars *
                        </label>
                        <textarea
                            {...form.register("particulars")}
                            placeholder="Detailed description of the document/request"
                            rows={4}
                            className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all resize-none italic"
                        />
                        {form.formState.errors.particulars && <p className="text-xs text-red-500 mt-1">{form.formState.errors.particulars.message as string}</p>}
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 sticky bottom-0">
                        <Button type="button" variant="outline" onClick={onClose} className="rounded-xl px-6">
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-xl px-8 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-50 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-bold"
                        >
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Update Document
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

