"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { ClipboardList, CheckCircle2 } from "lucide-react";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";

// Components
import { DocumentHeader } from "./_components/DocumentHeader";
import { DocumentInfoCard } from "./_components/DocumentInfoCard";
import { DocumentDetailsGrid } from "./_components/DocumentDetailsGrid";
import { ImageGallery } from "./_components/ImageGallery";
import { DocumentSidebar } from "./_components/DocumentSidebar";
import { RemarksHistory } from "./_components/RemarksHistory";
import { ImageLightbox } from "./_components/ImageLightbox";
import { LoadingState, NotFoundState } from "./_components/States";
import { EditDocumentModal } from "./_components/EditDocumentModal";
import { DocumentHistoryTimeline } from "./_components/DocumentHistoryTimeline";

// Hooks
import { useDocumentDetail } from "./_hooks/useDocumentDetail";

export default function DocumentDetailedPage() {
    const params = useParams();
    const categoryId = params.categoryId as string;
    const documentId = params.documentId as string;

    const { setCustomBreadcrumbs } = useBreadcrumb();
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const {
        document,
        isLoading,
        currentUser,
        postRemark,
        refreshDocument
    } = useDocumentDetail(documentId);

    useEffect(() => {
        if (document) {
            setCustomBreadcrumbs([
                { label: "Home", href: "/dashboard" },
                { label: document.category || "Details", href: `/dashboard/${categoryId}` },
                { label: document.control_no || "Document Detail" },
            ]);
        }
        return () => setCustomBreadcrumbs(null);
    }, [document, categoryId, setCustomBreadcrumbs]);

    if (isLoading) return <LoadingState />;
    if (!document) return <NotFoundState />;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <DocumentHeader
                controlNo={document.control_no}
                status={document.status}
                amountApproved={document.amount_approved}
                onPrint={handlePrint}
                onEdit={() => setIsEditModalOpen(true)}
            />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="xl:col-span-2 space-y-8">
                    {/* Key Details Grid */}
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <h3 className="font-bold text-lg mb-6 text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                            <ClipboardList size={20} className="text-zinc-400" />
                            Document Information
                        </h3>
                        <DocumentDetailsGrid document={document} />
                    </div>

                    <DocumentInfoCard
                        title="Subject / Particulars"
                        icon={ClipboardList}
                        content={document.particulars}
                        placeholder="No particulars provided for this document."
                    />

                    <ImageGallery
                        images={document.images}
                        onImageClick={setSelectedImage}
                    />

                    {/* Timeline Section */}
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <DocumentHistoryTimeline
                            createdAt={document.created_at}
                            actionTaken={document.action_taken}
                            remarksHistory={document.remarks_history}
                        />
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <DocumentSidebar document={document} />

                    <div className="lg:sticky lg:top-6">
                        <RemarksHistory
                            remarks={document.remarks_history}
                            currentUser={currentUser}
                            onPostRemark={postRemark}
                        />
                    </div>
                </div>
            </div>

            <ImageLightbox
                imageUrl={selectedImage}
                onClose={() => setSelectedImage(null)}
            />

            <EditDocumentModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                document={document}
                onUpdate={refreshDocument}
            />
        </div>
    );
}
