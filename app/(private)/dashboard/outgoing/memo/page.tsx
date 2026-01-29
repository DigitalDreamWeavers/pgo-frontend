"use client";

import { useState } from "react";
import { OutgoingTable } from "../_components/OutgoingTable";
import { AddOutgoingModal } from "../_components/AddOutgoingModal";
import { useOutgoingDocuments } from "../_hooks/useOutgoingDocuments";

export default function MemoPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { documents, isLoading, refresh } = useOutgoingDocuments("memo");

    const columns = [
        { key: "date", label: "Date" },
        { key: "particulars", label: "Subject" }, // Mapped to 'particulars' in backend
        { key: "recipient", label: "Recipient" },
    ];

    return (
        <>
            <div className="mb-4">
                <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-100 font-cinzel mb-1">
                    Outgoing Memos
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Manage and track outgoing office memorandums.
                </p>
            </div>

            <OutgoingTable
                data={documents}
                columns={columns}
                title="Memo List"
                onAdd={() => setIsModalOpen(true)}
                isLoading={isLoading}
            />

            <AddOutgoingModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={refresh}
                category="Memo"
            />
        </>
    );
}
