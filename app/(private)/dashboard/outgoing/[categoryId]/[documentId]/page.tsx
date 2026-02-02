"use client";

import { useParams, useRouter } from "next/navigation";
import { useOutgoingDocumentDetail } from "../../_hooks/useOutgoingDocumentDetail";
import { ClipboardList, Trash2 } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { useEffect, useState } from "react";
import { outgoingCategories } from "../../data";
import { toast } from "sonner";

// Components
import { DocumentHeader } from "./_components/DocumentHeader";
import { DocumentDetailsGrid } from "./_components/DocumentDetailsGrid";
import { DocumentInfoCard } from "./_components/DocumentInfoCard";
import { DocumentSidebar } from "./_components/DocumentSidebar";
import { LoadingState, NotFoundState } from "./_components/States";
import { DocumentHistoryTimeline } from "./_components/DocumentHistoryTimeline";
import { DeleteConfirmationModal } from "../../../_components/shared/DeleteConfirmationModal";
import { AddOutgoingModal } from "../../_components/AddOutgoingModal";

export default function OutgoingDocumentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const categoryId = params.categoryId as string;
    const documentId = params.documentId as string;
    const { accentColorValue } = useAccentColor();
    const { setCustomBreadcrumbs } = useBreadcrumb();

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const category = outgoingCategories.find(c => c.id === categoryId);
    const { document, isLoading, deleteDocument, refreshDocument } = useOutgoingDocumentDetail(documentId);

    useEffect(() => {
        if (document) {
            setCustomBreadcrumbs([
                { label: "Home", href: "/dashboard" },
                { label: "Outgoing", href: "/dashboard/outgoing" },
                { label: category?.name || "Details", href: `/dashboard/outgoing/${categoryId}` },
                { label: documentId },
            ]);
        }
        return () => setCustomBreadcrumbs(null);
    }, [document, categoryId, setCustomBreadcrumbs, category, documentId]);

    const handlePrint = () => {
        window.print();
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const success = await deleteDocument();
            if (success) {
                toast.success("Document deleted successfully");
                router.push(`/dashboard/outgoing/${categoryId}`);
            }
        } catch (error) {
            toast.error("Failed to delete document");
        } finally {
            setIsDeleting(false);
            setIsDeleteModalOpen(false);
        }
    };

    if (isLoading) return <LoadingState />;
    if (!document) return <NotFoundState />;

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Header with Actions */}
            <DocumentHeader
                documentId={documentId}
                title={category?.name || "Document Details"}
                category={category?.name}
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
                        title="Subject & Particulars"
                        icon={ClipboardList}
                        content={document.particulars}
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
                        <DocumentDetailsGrid document={document} />
                    </div>

                    {/* Activity Timeline */}
                    <DocumentHistoryTimeline
                        createdAt={document.created_at}
                        updatedAt={document.updated_at}
                    />
                </div>

                {/* Sidebar area */}
                <div className="space-y-8">
                    <DocumentSidebar document={document} />
                </div>
            </div>

            {/* Modals */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                isDeleting={isDeleting}
            />

            {/* Note: Reusing AddOutgoingModal here - we might want an EditOutgoingModal specifically 
                for pre-populating values, but for now we'll keep the UI consistent */}
            <AddOutgoingModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={refreshDocument}
                category={category?.name as any}
                document={document}
            />
        </div>
    );
}

