"use client";

import { useState, useRef, useEffect } from "react";
import { X, Upload, CheckCircle, Loader2 } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useOutgoingActions } from "../_hooks/useOutgoingActions";
import { toast } from "sonner";
import { outgoingCategories } from "../data";

interface AddOutgoingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    category: "Legal Docs" | "Memo" | "Fuel Requests"; // Match names from outgoingCategories
    document?: any; // Add this for editing
}

export function AddOutgoingModal({ isOpen, onClose, onSuccess, category, document }: AddOutgoingModalProps) {
    const { accentColorValue } = useAccentColor();
    const { addDocument, updateDocument } = useOutgoingActions();

    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Dynamic Form State
    const [formData, setFormData] = useState<Record<string, string>>({});

    const categoryConfig = outgoingCategories.find(c => c.name === category);

    useEffect(() => {
        if (isOpen) {
            if (document) {
                // Pre-fill with existing document data
                const initialData: Record<string, string> = {};
                categoryConfig?.formFields.forEach(field => {
                    initialData[field.name] = document[field.name] || "";
                });
                setFormData(initialData);
            } else {
                // Initialize form data with defaults for adding
                const initialData: Record<string, string> = {};
                categoryConfig?.formFields.forEach(field => {
                    if (field.type === 'date') {
                        initialData[field.name] = new Date().toISOString().split('T')[0];
                    } else {
                        initialData[field.name] = "";
                    }
                });
                setFormData(initialData);
            }
            setFile(null);
        }
    }, [isOpen, categoryConfig, document]);


    if (!isOpen || !categoryConfig) return null;

    const handleInputChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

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
            const submitData = new FormData();

            // Append all dynamic fields
            Object.entries(formData).forEach(([key, value]) => {
                submitData.append(key, value);
            });

            // Backend Category
            submitData.append("category", categoryConfig.backendCategory);

            if (file) {
                submitData.append("file", file);
            }

            if (document) {
                await updateDocument(document.id, submitData);
                toast.success(`${category} updated successfully!`);
            } else {
                await addDocument(submitData);
                toast.success(`${category} added successfully!`);
            }

            if (onSuccess) onSuccess();
            onClose();

        } catch (error) {
            console.error(error);
            toast.error(`Failed to ${document ? 'update' : 'add'} document. Please try again.`);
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
                            {document ? 'Edit' : 'Add New'} {categoryConfig.name}
                        </h3>
                        <p className="text-sm text-zinc-500 mt-1">
                            {document ? 'Update' : 'Fill in'} the details and upload the document.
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

                        {categoryConfig.formFields.map((field) => (
                            <div key={field.name} className="space-y-2">
                                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    {field.label}
                                </label>
                                {field.type === 'textarea' ? (
                                    <textarea
                                        required={field.required}
                                        value={formData[field.name] || ''}
                                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                                        placeholder={field.placeholder}
                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all min-h-[100px] resize-none"
                                    />
                                ) : (
                                    <input
                                        type={field.type}
                                        required={field.required}
                                        value={formData[field.name] || ''}
                                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                                        placeholder={field.placeholder}
                                        step={field.type === 'number' ? "0.01" : undefined}
                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                                    />
                                )}
                            </div>
                        ))}

                        {/* File Upload */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                {document ? 'Replace Document (Optional)' : 'Upload Document'}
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
                                        <div className="text-center px-4">
                                            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                                {document ? 'Click to replace existing file' : 'Click to upload or drag and drop'}
                                            </p>
                                            <p className="text-xs text-zinc-500 mt-1">
                                                {document ? 'Leave empty to keep existing file' : 'PDF, IMG, DOCX up to 10MB'}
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
                        {isSubmitting ? "Saving..." : (document ? "Update Record" : "Save Record")}
                    </button>
                </div>
            </div>
        </div>
    );
}
