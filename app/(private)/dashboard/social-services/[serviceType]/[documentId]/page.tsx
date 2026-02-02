"use client";

import { useParams, useRouter } from "next/navigation";
import { ClipboardList } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSocialServiceDetail } from "../../_hooks/useSocialServiceDetail";
import { serviceCategories } from "../../data";

// Components
import { DocumentHeader } from "./_components/DocumentHeader";
import { DocumentDetailsGrid } from "./_components/DocumentDetailsGrid";
import { DocumentInfoCard } from "./_components/DocumentInfoCard";
import { LoadingState, NotFoundState } from "./_components/States";
import { DocumentHistoryTimeline } from "./_components/DocumentHistoryTimeline";
import { AddSocialServiceModal } from "../../_components/AddSocialServiceModal";
import { DeleteConfirmationModal } from "../../../_components/shared/DeleteConfirmationModal";
import { useSocialServices } from "../../_hooks/useSocialServices";

export default function SocialServiceDetailPage() {
    const params = useParams();
    const router = useRouter();
    // serviceType matches the dynamic route folder [serviceType]
    const serviceType = params.serviceType as string;
    const documentId = params.documentId as string;
    const { accentColorValue } = useAccentColor();
    const { setCustomBreadcrumbs } = useBreadcrumb();

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const category = serviceCategories.find(c => c.id === serviceType);
    const { service, isLoading, refresh } = useSocialServiceDetail(serviceType, documentId);
    // Reuse delete logic from main hook (creates a light tailored instance)
    const { deleteService, isDeleting } = useSocialServices({ serviceType: serviceType as any });

    useEffect(() => {
        if (service) {
            setCustomBreadcrumbs([
                { label: "Home", href: "/dashboard" },
                { label: "Social Services", href: "/dashboard/social-services" },
                { label: category?.name || serviceType, href: "/dashboard/social-services" },
                { label: documentId },
            ]);
        }
        return () => setCustomBreadcrumbs(null);
    }, [service, serviceType, documentId, category, setCustomBreadcrumbs]);

    const handlePrint = () => {
        window.print();
    };

    const handleDelete = async () => {
        try {
            await deleteService(documentId);
            router.push(`/dashboard/social-services`);
        } catch (error) {
            // Toast handled in hook
        } finally {
            setIsDeleteModalOpen(false);
        }
    };

    if (isLoading) return <LoadingState />;
    if (!service) return <NotFoundState />;

    // Map service data to generic document structure for components
    const mappedDocument = {
        ...service,
        name: (service as any).name || (service as any).name_of_patient || (service as any).name_of_relative,
        requester: (service as any).name || (service as any).name_of_relative, // Fallback for display
        contact: (service as any).contact_number,
        organization_barangay: (service as any).barangay,
        municipality_address: (service as any).municipality,
        district: (service as any).district,
        type: (service as any).type_of_assistive_device || (service as any).type_of_assistance || 'Social Service',
        particulars: (service as any).diagnosis_purpose || (service as any).meds || (service as any).type_of_assistive_device || (service as any).type_of_assistance,
        created_at: service.created_at,
        updated_at: service.updated_at,
        control_no: (service as any).control_no || documentId, // Some services might not have control_no
        status: service.status,
    };

    const handleEditSuccess = () => {
        refresh();
        setIsEditModalOpen(false);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Header with Actions */}
            <DocumentHeader
                controlNo={mappedDocument.control_no}
                status={mappedDocument.status}
                amountApproved={0}
                onPrint={handlePrint}
                onEdit={() => setIsEditModalOpen(true)}
                onDelete={() => setIsDeleteModalOpen(true)}
            />

            {/* Grid Layout */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="xl:col-span-2 space-y-8">
                    {/* Summary / Particulars */}
                    <DocumentInfoCard
                        title="Purpose / Particulars"
                        icon={ClipboardList}
                        content={mappedDocument.particulars}
                        placeholder="No detailed particulars provided for this record."
                    />

                    {/* All Metadata in a nice grid */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                <span className="w-8 h-[1px] bg-zinc-200 dark:bg-zinc-800" />
                                Record Details
                            </h3>
                        </div>
                        <DocumentDetailsGrid document={mappedDocument} />
                    </div>

                    {/* Activity Timeline */}
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <DocumentHistoryTimeline
                            createdAt={mappedDocument.created_at || new Date().toISOString()} // Fallback if missing
                            remarksHistory={[]}
                        />
                    </div>
                </div>

            </div>

            {/* Modals */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                isDeleting={isDeleting}
            />

            <AddSocialServiceModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={handleEditSuccess}
                serviceType={serviceType as any}
                editData={service}
            />
        </div>
    );
}
