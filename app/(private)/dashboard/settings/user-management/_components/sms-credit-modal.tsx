"use client";

import { useState } from "react";
import { X, PlusCircle, Loader2, Coins } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { User } from "../_types";

interface SmsCreditModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (userId: string | number, amount: number) => Promise<boolean>;
    user: User | null;
}

export function SmsCreditModal({ isOpen, onClose, onSubmit, user }: SmsCreditModalProps) {
    const { accentColorValue } = useAccentColor();
    const [amount, setAmount] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen || !user) return null;

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const numAmount = parseFloat(amount);

        if (isNaN(numAmount) || numAmount <= 0) {
            return;
        }

        setIsSubmitting(true);
        const success = await onSubmit(user.id, numAmount);
        setIsSubmitting(false);

        if (success) {
            setAmount("");
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-300">
            <div
                className="w-full max-w-md bg-white/90 dark:bg-zinc-900/90 shadow-2xl rounded-[2.5rem] border border-white/20 dark:border-zinc-800/50 overflow-hidden animate-in zoom-in-95 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="relative p-8">
                    {/* Decorative Background Element */}
                    <div
                        className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-20 transition-all duration-1000"
                        style={{ backgroundColor: accentColorValue }}
                    />

                    <div className="flex justify-between items-start mb-8 relative z-10">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span
                                    className="p-2 rounded-2xl bg-zinc-100 dark:bg-zinc-800"
                                    style={{ color: accentColorValue }}
                                >
                                    <Coins size={20} />
                                </span>
                                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                                    Add SMS Credit
                                </h2>
                            </div>
                            <p className="text-sm text-zinc-500 font-medium ml-1">
                                Crediting for <span className="text-zinc-900 dark:text-zinc-100 font-bold">{user.first_name} {user.last_name}</span>
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-all group"
                        >
                            <X size={20} className="text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200" />
                        </button>
                    </div>

                    <form onSubmit={handleFormSubmit} className="space-y-8 relative z-10">
                        <div className="space-y-3">
                            <label className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest ml-1">
                                Credit Amount (PHP)
                            </label>
                            <div className="relative group">
                                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-xl font-bold text-zinc-400 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-100 transition-colors">
                                    ₱
                                </div>
                                <input
                                    type="number"
                                    step="0.01"
                                    autoFocus
                                    placeholder="0.00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full pl-10 pr-6 py-5 rounded-[2rem] border-2 bg-zinc-50 dark:bg-zinc-950 border-zinc-100 dark:border-zinc-800 focus:outline-none focus:ring-4 transition-all text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 focus:border-transparent"
                                    style={{ '--tw-ring-color': `${accentColorValue}15` } as any}
                                />
                            </div>
                            <div className="flex items-center gap-2 px-1">
                                <div className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                                    Current Balance: ₱{Number(user.sms_credits ?? 0).toFixed(2)}
                                </p>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting || !amount || parseFloat(amount) <= 0}
                            className="w-full py-5 rounded-[2rem] text-white font-bold flex items-center justify-center gap-3 transition-all hover:translate-y-[-2px] hover:shadow-2xl active:translate-y-[0] disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none relative overflow-hidden group/btn"
                            style={{
                                backgroundColor: accentColorValue,
                                boxShadow: `0 15px 30px -10px ${accentColorValue}60`
                            }}
                        >
                            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />
                            {isSubmitting ? (
                                <Loader2 size={24} className="animate-spin" />
                            ) : (
                                <>
                                    <PlusCircle size={20} />
                                    <span className="text-lg tracking-tight">Add Credits</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
