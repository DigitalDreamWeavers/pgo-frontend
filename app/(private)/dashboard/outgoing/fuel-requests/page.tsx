"use client";

import { useState } from "react";
import { OutgoingTable } from "../_components/OutgoingTable";
import { AddOutgoingModal } from "../_components/AddOutgoingModal";
import { useOutgoingDocuments } from "../_hooks/useOutgoingDocuments";

export default function FuelRequestsPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { documents, isLoading, refresh } = useOutgoingDocuments("fuel_requests");

    const columns = [
        { key: "date", label: "Date" },
        { key: "particulars", label: "Particulars" },
        { key: "vehicle", label: "Vehicle" },
        { key: "driver", label: "Driver" },
        { key: "amount", label: "Amount" },
    ];

    return (
        <>
            <div className="mb-4">
                <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-100 font-cinzel mb-1">
                    Fuel Requests
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Track outgoing fuel requests and allocations.
                </p>
            </div>

            <OutgoingTable
                data={documents}
                columns={columns}
                title="Fuel Request List"
                onAdd={() => setIsModalOpen(true)}
                isLoading={isLoading}
            />

            <AddOutgoingModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={refresh}
                category="Fuel Request"
            />
        </>
    );
}
