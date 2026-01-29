"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, X, Send, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createPortal } from "react-dom";

interface SmsCreditMenuProps {
    accentColor: string;
}

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { SmsSchema } from "@/lib/schemas";

export function SmsCreditMenu({ accentColor }: SmsCreditMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [balance, setBalance] = useState<number | null>(null);
    const [mounted, setMounted] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors, isSubmitting },
    } = useForm<z.infer<typeof SmsSchema>>({
        resolver: zodResolver(SmsSchema),
        defaultValues: {
            contact_number: "",
            recipient_name: "",
            message: "",
        },
    });

    const watchedMessage = useWatch({
        control,
        name: "message",
    });

    const fetchBalance = async () => {
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || "https://api-pgo.tarlac.ph/api"}/sms/balance`,
                {
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            if (response.ok) {
                const data = await response.json();
                setBalance(parseFloat(data.sms_credits ?? 0));
            } else if (response.status === 401) {
                console.error("Unauthorized: Please login to view SMS balance");
                setBalance(0);
            } else {
                console.error("Failed to fetch SMS balance:", response.status);
                setBalance(0);
            }
        } catch (error) {
            console.error("Failed to fetch SMS balance", error);
            setBalance(0);
        }
    };

    useEffect(() => {
        setMounted(true);
        fetchBalance();
    }, []);

    const onFormSubmit = async (data: z.infer<typeof SmsSchema>) => {
        try {
            const response = await fetch(
                `/api/sms/send-one`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        contact_number: data.contact_number,
                        message: data.message,
                        recipient: data.recipient_name
                    }),
                }
            );

            const responseData = await response.json();

            if (response.ok) {
                toast.success("SMS sent successfully!");
                reset();
                setIsOpen(false);
                fetchBalance();
            } else {
                toast.error(responseData.message || "Failed to send SMS.");
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "An error occurred while sending SMS.";
            toast.error(message);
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

                            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 ml-1">
                                        Recipient Number
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="09XXXXXXXXX"
                                            {...register("contact_number")}
                                            className={`w-full px-4 py-3 rounded-2xl border bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-4 transition-all text-sm font-medium ${errors.contact_number ? "border-red-500 ring-red-500/10" : "focus:ring-zinc-500/5 focus:border-zinc-400 dark:focus:border-zinc-600"
                                                }`}
                                        />
                                    </div>
                                    {errors.contact_number && (
                                        <p className="text-xs text-red-500 font-medium ml-1">{errors.contact_number.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 ml-1">
                                        Recipient Name
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Juan Dela Cruz"
                                            {...register("recipient_name")}
                                            className={`w-full px-4 py-3 rounded-2xl border bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-4 transition-all text-sm font-medium ${errors.recipient_name ? "border-red-500 ring-red-500/10" : "focus:ring-zinc-500/5 focus:border-zinc-400 dark:focus:border-zinc-600"
                                                }`}
                                        />
                                    </div>
                                    {errors.recipient_name && (
                                        <p className="text-xs text-red-500 font-medium ml-1">{errors.recipient_name.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 ml-1">
                                        Message
                                    </label>
                                    <textarea
                                        rows={5}
                                        placeholder="Write your message here..."
                                        {...register("message")}
                                        className={`w-full px-4 py-3 rounded-2xl border bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-4 transition-all resize-none text-sm font-medium leading-relaxed ${errors.message ? "border-red-500 ring-red-500/10" : "focus:ring-zinc-500/5 focus:border-zinc-400 dark:focus:border-zinc-600"
                                            }`}
                                    />
                                    {errors.message && (
                                        <p className="text-xs text-red-500 font-medium ml-1">{errors.message.message}</p>
                                    )}
                                    <div className="flex justify-between items-center px-1">
                                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                                            {(watchedMessage || "").length} characters
                                        </span>
                                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                                            Est. Cost: ₱{(Math.ceil((watchedMessage || "").length / 150) * 0.40).toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-3 transition-all hover:translate-y-[-2px] hover:shadow-xl active:translate-y-[0] disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none"
                                    style={{
                                        backgroundColor: accentColor,
                                        boxShadow: `0 10px 20px -5px ${accentColor}40`
                                    }}
                                >
                                    {isSubmitting ? (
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
                        ₱{balance !== null ? Number(balance).toFixed(2) : "..."}
                    </span>
                </div>
            </button>

            {mounted && typeof document !== "undefined" && createPortal(modalContent, document.body)}
        </>
    );
}
