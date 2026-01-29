"use client";

import { useState } from "react";
import { OutgoingTable } from "../_components/OutgoingTable";
import { AddOutgoingModal } from "../_components/AddOutgoingModal";
import { useOutgoingDocuments } from "../_hooks/useOutgoingDocuments";

export default function LegalDocsPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { documents, isLoading, refresh } = useOutgoingDocuments("legal_docs");

    console.log("[LegalDocsPage] Documents state:", documents);

    const columns = [
        { key: "date", label: "Date" },
        { key: "particulars", label: "Particulars" },
        { key: "type", label: "Type" },
    ];

    return (
        <>
            <div className="mb-4">
                <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-100 font-cinzel mb-1">
                    Outgoing Legal Documents
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Manage outgoing legal documents and contracts.
                </p>
            </div>

            <OutgoingTable
                data={documents}
                columns={columns}
                title="Legal Documents List"
                onAdd={() => setIsModalOpen(true)}
                isLoading={isLoading}
            />

            <AddOutgoingModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={refresh}
                category="Legal Document"
            />
        </>
    );
}
