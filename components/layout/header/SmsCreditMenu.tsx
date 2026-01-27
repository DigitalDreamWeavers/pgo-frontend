"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, X, Send, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createPortal } from "react-dom";

interface SmsCreditMenuProps {
    accentColor: string;
}

export function SmsCreditMenu({ accentColor }: SmsCreditMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [balance, setBalance] = useState<number | null>(null);
    const [isSending, setIsSending] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        fetchBalance();
    }, []);

    const [form, setForm] = useState({
        contact_number: "",
        message: "",
    });

    const [errors, setErrors] = useState({
        contact_number: "",
        message: "",
    });

    const fetchBalance = async () => {
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/sms/balance`,
                {
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            if (response.ok) {
                const data = await response.json();
                setBalance(data.sms_credits);
            }
        } catch (error) {
            console.error("Failed to fetch SMS balance", error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSending(true);
        setErrors({ contact_number: "", message: "" });

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/sms/send-one`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        contact_number: form.contact_number,
                        message: form.message,
                        recipient: form.contact_number
                    }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                toast.success("SMS sent successfully!");
                setForm({ contact_number: "", message: "" });
                setIsOpen(false);
                fetchBalance();
            } else {
                if (data.errors) {
                    setErrors({
                        contact_number: data.errors.contact_number?.[0] || "",
                        message: data.errors.message?.[0] || "",
                    });
                }
                toast.error(data.message || "Failed to send SMS.");
            }
        } catch (error: any) {
            toast.error(error.message || "An error occurred while sending SMS.");
        } finally {
            setIsSending(false);
        }
    };

    const modalContent = (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                        className="absolute inset-0 bg-black/60 backdrop-blur-md"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-[2rem] shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-8">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h2
                                        className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-1"
                                        style={{ fontFamily: 'var(--font-cinzel), serif' }}
                                    >
                                        Send SMS
                                    </h2>
                                    <p className="text-sm text-zinc-500 font-medium">
                                        Available Credits: <span className="text-zinc-900 dark:text-zinc-100 font-bold">₱{Number(balance || 0).toFixed(2)}</span>
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-all group"
                                >
                                    <X size={20} className="text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 ml-1">
                                        Recipient Number
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="09XXXXXXXXX"
                                            value={form.contact_number}
                                            onChange={(e) => setForm({ ...form, contact_number: e.target.value })}
                                            className={`w-full px-4 py-3 rounded-2xl border bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-4 transition-all text-sm font-medium ${errors.contact_number ? "border-red-500 ring-red-500/10" : "focus:ring-zinc-500/5 focus:border-zinc-400 dark:focus:border-zinc-600"
                                                }`}
                                        />
                                    </div>
                                    {errors.contact_number && (
                                        <p className="text-xs text-red-500 font-medium ml-1">{errors.contact_number}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 ml-1">
                                        Message
                                    </label>
                                    <textarea
                                        rows={5}
                                        placeholder="Write your message here..."
                                        value={form.message}
                                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                                        className={`w-full px-4 py-3 rounded-2xl border bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-4 transition-all resize-none text-sm font-medium leading-relaxed ${errors.message ? "border-red-500 ring-red-500/10" : "focus:ring-zinc-500/5 focus:border-zinc-400 dark:focus:border-zinc-600"
                                            }`}
                                    />
                                    {errors.message && (
                                        <p className="text-xs text-red-500 font-medium ml-1">{errors.message}</p>
                                    )}
                                    <div className="flex justify-between items-center px-1">
                                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                                            {form.message.length} characters
                                        </span>
                                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                                            Est. Cost: ₱{(Math.ceil(form.message.length / 150) * 0.40).toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSending}
                                    className="w-full py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-3 transition-all hover:translate-y-[-2px] hover:shadow-xl active:translate-y-[0] disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none"
                                    style={{
                                        backgroundColor: accentColor,
                                        boxShadow: `0 10px 20px -5px ${accentColor}40`
                                    }}
                                >
                                    {isSending ? (
                                        <Loader2 size={20} className="animate-spin" />
                                    ) : (
                                        <>
                                            <Send size={18} />
                                            <span className="tracking-tight">Send Message</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-all group"
                title="SMS Balance"
            >
                <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 group-hover:scale-110 transition-transform">
                    <MessageSquare size={16} style={{ color: accentColor }} />
                </div>
                <div className="hidden lg:flex flex-col items-start leading-none text-left">
                    <span className="text-[10px] uppercase font-bold text-zinc-400 dark:text-zinc-500 tracking-wider">Credits</span>
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        ₱{balance !== null ? Number(balance).toFixed(2) : "0.00"}
                    </span>
                </div>
            </button>

            {mounted && typeof document !== "undefined" && createPortal(modalContent, document.body)}
        </>
    );
}
