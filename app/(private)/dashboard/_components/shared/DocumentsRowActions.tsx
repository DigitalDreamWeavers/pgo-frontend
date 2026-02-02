"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
    MoreHorizontal,
    Edit2,
    Trash2,
    RefreshCcw,
    ChevronRight,
    CheckCircle,
    ArrowLeft
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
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
    isSuperAdmin?: boolean;
}

export function DocumentsRowActions({
    doc,
    onEdit,
    onStatusChange,
    onDelete,
    onMarkComplete,
    isReceiving,
    isSuperAdmin = false,
}: DocumentsRowActionsProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [view, setView] = useState<'main' | 'status'>('main');
    const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (isOpen && triggerRef.current) {
            const updatePosition = () => {
                if (triggerRef.current) {
                    const rect = triggerRef.current.getBoundingClientRect();
                    setMenuPosition({
                        // Position slightly below the trigger
                        top: rect.bottom + 8,
                        // Align right edges
                        right: window.innerWidth - rect.right,
                    });
                }
            };

            updatePosition();

            // Close on scroll or resize to prevent floating element detachment
            const handleScroll = () => setIsOpen(false);
            window.addEventListener('scroll', handleScroll, { capture: true });
            window.addEventListener('resize', handleScroll);

            return () => {
                window.removeEventListener('scroll', handleScroll, { capture: true });
                window.removeEventListener('resize', handleScroll);
            };
        }
    }, [isOpen]);

    // Reset view when closing
    useEffect(() => {
        if (!isOpen) {
            const t = setTimeout(() => setView('main'), 300);
            return () => clearTimeout(t);
        }
    }, [isOpen]);

    const toggleMenu = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    const closeMenu = () => setIsOpen(false);

    // Prevent rendering portal during SSR
    if (!mounted) {
        return (
            <div className="flex justify-end">
                <button className="p-2 text-zinc-500 rounded-xl">
                    <MoreHorizontal size={20} />
                </button>
            </div>
        );
    }

    return (
        <div className="flex justify-end">
            <button
                ref={triggerRef}
                onClick={toggleMenu}
                className={`p-2 rounded-xl transition-all duration-200 ${isOpen
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-inner'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
            >
                <MoreHorizontal size={20} />
            </button>

            {createPortal(
                <AnimatePresence>
                    {isOpen && (
                        <>
                            {/* Backdrop */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                className="fixed inset-0 z-[100] bg-transparent"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    closeMenu();
                                }}
                            />

                            {/* Menu Container */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                                transition={{ type: "spring", duration: 0.3, bounce: 0 }}
                                className="fixed z-[110] w-64 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
                                style={{
                                    top: Math.min(menuPosition.top, window.innerHeight - 300),
                                    right: Math.max(20, menuPosition.right),
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    {view === 'main' ? (
                                        <motion.div
                                            key="main"
                                            initial={{ x: -20, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            exit={{ x: -20, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="p-1.5 flex flex-col gap-0.5"
                                        >
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    closeMenu();
                                                    onEdit(doc);
                                                }}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all group/btn"
                                            >
                                                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg group-hover/btn:bg-zinc-200 dark:group-hover/btn:bg-zinc-700 transition-colors">
                                                    <Edit2 size={16} className="text-zinc-500 dark:text-zinc-400" />
                                                </div>
                                                <span>Edit Document</span>
                                            </button>

                                            {onMarkComplete && doc.status !== 'completed' && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        closeMenu();
                                                        onMarkComplete(doc);
                                                    }}
                                                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all group/btn"
                                                >
                                                    <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg group-hover/btn:bg-zinc-200 dark:group-hover/btn:bg-zinc-700 transition-colors">
                                                        <CheckCircle size={16} className="text-zinc-500 dark:text-zinc-400" />
                                                    </div>
                                                    <span>Mark as Completed</span>
                                                </button>
                                            )}

                                            {(isReceiving || isSuperAdmin) && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setView('status');
                                                    }}
                                                    className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all group/btn"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg group-hover/btn:bg-zinc-200 dark:group-hover/btn:bg-zinc-700 transition-colors">
                                                            <RefreshCcw size={16} className="text-zinc-500 dark:text-zinc-400" />
                                                        </div>
                                                        <span>Change Status</span>
                                                    </div>
                                                    <ChevronRight size={14} className="text-zinc-400" />
                                                </button>
                                            )}

                                            {(isReceiving || isSuperAdmin) && (
                                                <>
                                                    <div className="my-1 h-px bg-zinc-100 dark:bg-zinc-800" />
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            closeMenu();
                                                            onDelete(String(doc.id));
                                                        }}
                                                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all group/btn"
                                                    >
                                                        <div className="p-2 bg-red-100/50 dark:bg-red-900/30 rounded-lg group-hover/btn:bg-red-100 dark:group-hover/btn:bg-red-900/50 transition-colors text-red-600 dark:text-red-400">
                                                            <Trash2 size={16} />
                                                        </div>
                                                        <span>Delete Record</span>
                                                    </button>
                                                </>
                                            )}
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="status"
                                            initial={{ x: 20, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            exit={{ x: 20, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="flex flex-col h-full"
                                        >
                                            <div className="flex items-center gap-2 px-3 py-3 border-b border-zinc-100 dark:border-zinc-800 mb-1">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setView('main');
                                                    }}
                                                    className="p-1 -ml-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 transition-colors"
                                                >
                                                    <ArrowLeft size={16} />
                                                </button>
                                                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wide">
                                                    Select Status
                                                </span>
                                            </div>

                                            <div className="p-1.5 overflow-y-auto max-h-[300px]">
                                                {DOCUMENT_STATUSES.map((status) => (
                                                    <button
                                                        key={status}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onStatusChange(doc, status);
                                                            closeMenu();
                                                        }}
                                                        className="w-full text-left px-3 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-all flex items-center gap-2.5 group/opt"
                                                    >
                                                        <div className={`w-2 h-2 rounded-full ring-2 ring-offset-2 ring-transparent group-hover/opt:ring-zinc-200 dark:group-hover/opt:ring-zinc-700 transition-all ${getStatusColor(status).split(' ')[0].replace('bg-', 'bg-').replace('-100', '-500')}`} />
                                                        <span className="capitalize">{status}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    );
}

