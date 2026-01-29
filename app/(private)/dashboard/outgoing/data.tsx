import { ColumnDef } from "../types";


export interface FormField {
    name: string;
    label: string;
    type: "text" | "date" | "number" | "select" | "textarea" | "file";
    placeholder?: string;
    required?: boolean;
    options?: string[];
}

export interface OutgoingCategoryCard {
    id: string;
    name: string;
    description: string;
    icon: string;
    columns: ColumnDef[];
    backendCategory: "legal_docs" | "memo" | "fuel_requests";
    formFields: FormField[];
}

export const outgoingCategories: OutgoingCategoryCard[] = [
    {
        id: "memo",
        name: "Memo",
        description: "Manage and track outgoing office memorandums.",
        icon: "/outgoing_icons/memo.png", // specific icon to be added/verified
        backendCategory: "memo",
        columns: [
            { key: "date", label: "Date" },
            { key: "particulars", label: "Subject" },
            { key: "recipient", label: "Recipient" },
        ],
        formFields: [
            { name: "date", label: "Date", type: "date", required: true },
            { name: "particulars", label: "Subject", type: "textarea", placeholder: "Enter subject...", required: true },
            { name: "recipient", label: "Recipient", type: "text", placeholder: "e.g. All Departments", required: true },
        ]
    },
    {
        id: "fuel-requests",
        name: "Fuel Requests",
        description: "Track outgoing fuel requests and allocations.",
        icon: "/outgoing_icons/fuel.png",
        backendCategory: "fuel_requests",
        columns: [
            { key: "date", label: "Date" },
            { key: "particulars", label: "Particulars" },
            { key: "vehicle", label: "Vehicle" },
            { key: "driver", label: "Driver" },
            { key: "amount", label: "Amount" },
        ],
        formFields: [
            { name: "date", label: "Date", type: "date", required: true },
            { name: "particulars", label: "Particulars", type: "textarea", placeholder: "Enter details...", required: true },
            { name: "vehicle", label: "Vehicle", type: "text", placeholder: "Model / Plate No.", required: true },
            { name: "driver", label: "Driver", type: "text", placeholder: "Driver Name", required: true },
            { name: "amount", label: "Amount (PHP)", type: "number", placeholder: "0.00", required: true },
        ]
    },
    {
        id: "legal-docs",
        name: "Legal Docs",
        description: "Manage outgoing legal documents and contracts.",
        icon: "/outgoing_icons/legal.png",
        backendCategory: "legal_docs",
        columns: [
            { key: "date", label: "Date" },
            { key: "particulars", label: "Particulars" },
            { key: "type", label: "Type" },
        ],
        formFields: [
            { name: "date", label: "Date", type: "date", required: true },
            { name: "particulars", label: "Particulars", type: "textarea", placeholder: "Enter details...", required: true },
            { name: "type", label: "Document Type", type: "text", placeholder: "e.g. MOA, Deed, Contract", required: true },
        ]
    },
];
