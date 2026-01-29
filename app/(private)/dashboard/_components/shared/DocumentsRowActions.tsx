"use client";

import { useState, useRef } from "react";
import { MoreHorizontal, Edit2, Trash2, RefreshCcw, ChevronRight, CheckCircle } from "lucide-react";
import { Document } from "../../types";
import { getStatusColor } from "../../utils/documentUtils";
import { DOCUMENT_STATUSES } from "@/lib/constants";

interface DocumentsRowActionsProps {
    doc: Document;
    onEdit: (document: Document) => void;
    onStatusChange: (document: Document, newStatus: string) => void;
    onDelete: (documentId: string) => void;
    onMarkComplete?: (document: Document) => void;
    isReceiving: boolean;
}

export function DocumentsRowActions({
    doc,
    onEdit,
    onStatusChange,
    onDelete,
    onMarkComplete,
    isReceiving,
}: DocumentsRowActionsProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [showStatusPicker, setShowStatusPicker] = useState(false);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
    const triggerRef = useRef<HTMLButtonElement>(null);

    const toggleMenu = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isOpen && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setMenuPosition({
                top: rect.bottom + window.scrollY,
                left: rect.right + window.scrollX,
            });
        }
        setIsOpen(!isOpen);
        setShowStatusPicker(false);
    };

    const handleAction = (e: React.MouseEvent, action: () => void) => {
        e.stopPropagation();
        action();
        setIsOpen(false);
    };

    return (
        <div className="flex justify-end">
            <button
                ref={triggerRef}
                onClick={toggleMenu}
                className={`p-2 rounded-xl transition-all ${isOpen
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-inner'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
            >
                <MoreHorizontal size={20} />
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[100] bg-black/5 dark:bg-black/20"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                        }}
                    />

                    <div
                        className="fixed z-[110] w-64 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-visible divide-y divide-zinc-100 dark:divide-zinc-800 animate-in fade-in zoom-in duration-200"
                        style={{
                            top: `${menuPosition.top + 8}px`,
                            left: `${menuPosition.left - 256}px`,
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-1.5">
                            <button
                                onClick={(e) => handleAction(e, () => onEdit(doc))}
                                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all group/btn"
                            >
                                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg group-hover/btn:bg-zinc-200 dark:group-hover/btn:bg-zinc-700 transition-colors">
                                    <Edit2 size={16} className="text-zinc-500 dark:text-zinc-400" />
                                </div>
                                <span>Edit Document</span>
                            </button>

                            {onMarkComplete && doc.status !== 'completed' && (
                                <button
                                    onClick={(e) => handleAction(e, () => onMarkComplete(doc))}
                                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all group/btn"
                                >
                                    <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg group-hover/btn:bg-zinc-200 dark:group-hover/btn:bg-zinc-700 transition-colors">
                                        <CheckCircle size={16} className="text-zinc-500 dark:text-zinc-400" />
                                    </div>
                                    <span>Mark as Completed</span>
                                </button>
                            )}

                            {isReceiving && (
                                <div className="relative group/status">
                                    <button
                                        onMouseEnter={() => setShowStatusPicker(true)}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowStatusPicker(!showStatusPicker);
                                        }}
                                        className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all group/btn"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg group-hover/btn:bg-zinc-200 dark:group-hover/btn:bg-zinc-700 transition-colors">
                                                <RefreshCcw size={16} className="text-zinc-500 dark:text-zinc-400" />
                                            </div>
                                            <span>Change Status</span>
                                        </div>
                                        <ChevronRight size={14} className={`text-zinc-400 transition-transform ${showStatusPicker ? 'rotate-90' : ''}`} />
                                    </button>

                                    {showStatusPicker && (
                                        <div className="absolute right-full top-0 mr-2 w-48 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden p-1.5 animate-in fade-in slide-in-from-right-2 duration-200">
                                            <div className="px-3 py-1.5 border-b border-zinc-100 dark:border-zinc-800 mb-1">
                                                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Select Status</span>
                                            </div>
                                            {DOCUMENT_STATUSES.map((status) => (
                                                <button
                                                    key={status}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onStatusChange(doc, status);
                                                        setIsOpen(false);
                                                        setShowStatusPicker(false);
                                                    }}
                                                    className="w-full text-left px-3 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all flex items-center gap-2.5 group/opt"
                                                >
                                                    <div className={`w-2 h-2 rounded-full ring-2 ring-offset-2 ring-transparent group-hover/opt:ring-zinc-200 dark:group-hover/opt:ring-zinc-700 transition-all ${getStatusColor(status).split(' ')[0].replace('bg-', 'bg-').replace('-100', '-500')}`} />
                                                    <span className="capitalize">{status}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {isReceiving && (
                            <div className="p-1.5">
                                <button
                                    onClick={(e) => handleAction(e, () => onDelete(String(doc.id)))}
                                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all group/btn"
                                >
                                    <div className="p-2 bg-red-100/50 dark:bg-red-900/30 rounded-lg group-hover/btn:bg-red-100 dark:group-hover/btn:bg-red-900/50 transition-colors text-red-600 dark:text-red-400">
                                        <Trash2 size={16} />
                                    </div>
                                    <span>Delete Record</span>
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
