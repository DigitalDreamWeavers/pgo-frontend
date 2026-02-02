import { useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface Remark {
    id: number;
    user_id: number;
    remark: string;
    created_at: string;
    user?: {
        department: string;
    };
}

interface RemarksHistoryProps {
    remarks: Remark[];
    currentUser: any;
    onPostRemark: (remark: string) => Promise<boolean>;
}

export function RemarksHistory({ remarks, currentUser, onPostRemark }: RemarksHistoryProps) {
    const { accentColorValue } = useAccentColor();
    const scrollRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    useEffect(() => {
        if (remarks) {
            scrollToBottom();
        }
    }, [remarks]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const input = form.elements.namedItem('new_remark') as HTMLInputElement;
        const remark = input.value;
        if (!remark.trim()) return;

        const success = await onPostRemark(remark);
        if (success) {
            input.value = '';
        }
    };

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex flex-col shadow-sm overflow-hidden h-[500px]">
            <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
                <div className="flex items-center gap-2">
                    <Send size={18} className="text-zinc-500" />
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50">Remarks History</h3>
                </div>
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
                    {remarks?.length || 0} Comments
                </span>
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col">
                <div className="space-y-6">
                    {remarks && remarks.length > 0 ? (
                        remarks.map((remark: any) => {
                            const isMine = currentUser && remark.user_id === currentUser.id;

                            return (
                                <div key={remark.id} className={`flex flex-col space-y-2 ${isMine ? 'items-end' : 'items-start'}`}>
                                    <div className={`flex items-center gap-2 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                                            {(remark.user?.department || '??').substring(0, 2).toUpperCase()}
                                        </div>
                                        <div className={isMine ? 'text-right' : 'text-left'}>
                                            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                                {remark.user?.department || 'Unknown Dept'}
                                            </p>
                                            <p className="text-[10px] text-zinc-500 font-medium">
                                                {new Date(remark.created_at).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                                            </p>
                                        </div>
                                    </div>
                                    <div
                                        className={`p-4 rounded-2xl max-w-[85%] border transition-all ${isMine
                                            ? 'rounded-tr-none shadow-md border-transparent text-white'
                                            : 'rounded-tl-none border-zinc-100 dark:border-zinc-800/30 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300'
                                            }`}
                                        style={{
                                            backgroundColor: isMine ? accentColorValue : undefined,
                                            borderColor: isMine ? 'transparent' : undefined
                                        }}
                                    >
                                        <p className="text-sm leading-relaxed">
                                            {remark.remark}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                            <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-4">
                                <Send size={32} className="text-zinc-400" />
                            </div>
                            <p className="text-sm italic">No remarks yet. Start the conversation!</p>
                        </div>
                    )}
                    <div ref={scrollRef} />
                </div>
            </div>

            {/* Quick Reply Input */}
            <div className="p-4 bg-zinc-50/50 dark:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-800">
                <form
                    className="flex items-center gap-2"
                    onSubmit={handleSubmit}
                >
                    <input
                        type="text"
                        name="new_remark"
                        placeholder="Add a remark..."
                        className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                    />
                    <button
                        type="submit"
                        className="p-2 rounded-xl text-white shadow-sm hover:shadow-md transition-all active:scale-95"
                        style={{ backgroundColor: accentColorValue }}
                    >
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
}
