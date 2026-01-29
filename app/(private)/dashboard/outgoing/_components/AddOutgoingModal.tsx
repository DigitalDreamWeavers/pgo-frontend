"use client";

import { useState, useRef } from "react";
import { X, Upload, CheckCircle, Loader2 } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useOutgoingDocuments } from "../_hooks/useOutgoingDocuments";
import { toast } from "sonner";

interface AddOutgoingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    category: "Legal Document" | "Memo" | "Fuel Request";
}

export function AddOutgoingModal({ isOpen, onClose, onSuccess, category }: AddOutgoingModalProps) {
    const { accentColorValue } = useAccentColor();
    const { addDocument } = useOutgoingDocuments(
        category === "Legal Document" ? "legal_docs" :
            category === "Memo" ? "memo" : "fuel_requests"
    );

    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Form States
    const [particulars, setParticulars] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    // Specific Fields
    const [type, setType] = useState(""); // Legal
    const [recipient, setRecipient] = useState(""); // Memo
    const [vehicle, setVehicle] = useState(""); // Fuel
    const [driver, setDriver] = useState(""); // Fuel
    const [amount, setAmount] = useState(""); // Fuel

    if (!isOpen) return null;

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const formData = new FormData();
            formData.append("date", date);
            formData.append("particulars", particulars);

            // Map UI category to Backend category
            const backendCategory =
                category === "Legal Document" ? "legal_docs" :
                    category === "Memo" ? "memo" : "fuel_requests";

            formData.append("category", backendCategory);

            if (category === "Legal Document") {
                formData.append("type", type);
            } else if (category === "Memo") {
                formData.append("recipient", recipient);
            } else if (category === "Fuel Request") {
                formData.append("vehicle", vehicle);
                formData.append("driver", driver);
                formData.append("amount", amount);
            }

            if (file) {
                formData.append("file", file);
            }

            await addDocument(formData);
            toast.success(`${category} added successfully!`);
            if (onSuccess) onSuccess();
            onClose();

            // Reset form
            setParticulars("");
            setFile(null);
            setType("");
            setRecipient("");
            setVehicle("");
            setDriver("");
            setAmount("");
            setDate(new Date().toISOString().split('T')[0]);

        } catch (error) {
            console.error(error);
            toast.error("Failed to add document. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-lg shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
                    <div>
                        <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 font-cinzel">
                            Add New {category}
                        </h3>
                        <p className="text-sm text-zinc-500 mt-1">
                            Fill in the details and upload the document.
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-500"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    <form id="add-outgoing-form" onSubmit={handleSubmit} className="space-y-6">

                        {/* Common: Date */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Date
                            </label>
                            <input
                                type="date"
                                required
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                            />
                        </div>

                        {/* Common: Particulars / Subject */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                {category === "Memo" ? "Subject" : "Particulars / Description"}
                            </label>
                            <textarea
                                required
                                value={particulars}
                                onChange={(e) => setParticulars(e.target.value)}
                                placeholder="Enter details..."
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all min-h-[100px] resize-none"
                            />
                        </div>

                        {/* Feature Specific Fields */}
                        {category === "Legal Document" && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    Document Type
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. MOA, Deed, Contract"
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                                />
                            </div>
                        )}

                        {category === "Memo" && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    Recipient
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. All Departments"
                                    value={recipient}
                                    onChange={(e) => setRecipient(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                                />
                            </div>
                        )}

                        {category === "Fuel Request" && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                            Vehicle
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="model/plate no."
                                            value={vehicle}
                                            onChange={(e) => setVehicle(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                            Driver
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Name"
                                            value={driver}
                                            onChange={(e) => setDriver(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        Amount (PHP)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                                    />
                                </div>
                            </>
                        )}

                        {/* File Upload */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Upload Document
                            </label>
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`relative border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group ${isDragging
                                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                    : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                                    }`}
                                style={isDragging ? { borderColor: accentColorValue } : undefined}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setFile(e.target.files[0]);
                                        }
                                    }}
                                />

                                {file ? (
                                    <>
                                        <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                                            <CheckCircle size={24} />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                                {file.name}
                                            </p>
                                            <p className="text-xs text-zinc-500 mt-1">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:scale-110 transition-transform">
                                            <Upload size={24} />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                                Click to upload or drag and drop
                                            </p>
                                            <p className="text-xs text-zinc-500 mt-1">
                                                PDF, IMG, DOCX up to 10MB
                                            </p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                    </form>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="px-5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="add-outgoing-form"
                        disabled={isSubmitting}
                        className="px-5 py-2.5 rounded-xl text-white font-medium shadow-lg shadow-zinc-200/50 dark:shadow-black/20 hover:opacity-90 transition-opacity active:scale-95 disabled:opacity-70 disabled:active:scale-100 flex items-center gap-2"
                        style={{ backgroundColor: accentColorValue }}
                    >
                        {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                        {isSubmitting ? "Saving..." : "Save Document"}
                    </button>
                </div>
            </div>
        </div>
    );
}
