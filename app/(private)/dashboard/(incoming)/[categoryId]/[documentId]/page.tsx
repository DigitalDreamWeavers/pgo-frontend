"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    Calendar,
    Hash,
    User,
    Phone,
    MapPin,
    FileText,
    CheckCircle2,
    Clock,
    AlertCircle,
    Building2,
    Send,
    UserCheck,
    ClipboardList,
    Compass,
    Printer,
    Image,
    X,
    Maximize2
} from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { toast } from "sonner";
import { getStatusColor } from "../../utils/documentUtils";

export default function DocumentDetailedPage() {
    const params = useParams();
    const router = useRouter();
    const categoryId = params.categoryId as string;
    const documentId = params.documentId as string;
    const { accentColorValue } = useAccentColor();
    const { setCustomBreadcrumbs } = useBreadcrumb();

    const [document, setDocument] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    useEffect(() => {
        if (document?.remarks_history) {
            scrollToBottom();
        }
    }, [document?.remarks_history]);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setCurrentUser(JSON.parse(userStr));
        }
    }, []);

    useEffect(() => {
        const fetchDocument = async () => {
            setIsLoading(true);
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/my-department/records/${documentId}`, {
                    credentials: 'include',
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));

                    if (response.status === 401) {
                        localStorage.removeItem('user');
                        router.push('/signin');
                        return;
                    }

                    throw new Error(errorData.error || errorData.message || "Failed to fetch document details");
                }

                const data = await response.json();
                setDocument(data.record);
            } catch (error: any) {
                console.error("Error fetching document:", error);
                toast.error(error.message || "An error occurred");
            } finally {
                setIsLoading(false);
            }
        };

        if (documentId) {
            fetchDocument();
        }
    }, [documentId]);

    useEffect(() => {
        if (document) {
            setCustomBreadcrumbs([
                { label: "Home", href: "/dashboard" },
                { label: "Incoming", href: "/dashboard" },
                { label: document.category || "Details", href: `/dashboard/${categoryId}` },
                { label: document.control_no || "Document Detail" },
            ]);
        }
        return () => setCustomBreadcrumbs(null);
    }, [document, categoryId, setCustomBreadcrumbs]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="relative w-16 h-16">
                    <div className="absolute top-0 left-0 w-full h-full border-4 border-zinc-200 dark:border-zinc-800 rounded-full"></div>
                    <div
                        className="absolute top-0 left-0 w-full h-full border-4 border-t-transparent rounded-full animate-spin"
                        style={{ borderTopColor: accentColorValue }}
                    ></div>
                </div>
            </div>
        );
    }

    if (!document) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full">
                    <AlertCircle size={48} className="text-zinc-400" />
                </div>
                <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Document Not Found</h2>
                <p className="text-zinc-500 dark:text-zinc-400">The document you are looking for does not exist or you don't have permission to view it.</p>
                <button
                    onClick={() => router.back()}
                    className="px-6 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 font-medium hover:opacity-90 transition-opacity"
                >
                    Go Back
                </button>
            </div>
        );
    }

    const DetailItem = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string | React.ReactNode, color?: string }) => (
        <div className="flex items-start gap-4 p-4 rounded-2xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-200/50 dark:border-zinc-700/30">
            <div
                className="p-2.5 rounded-xl shrink-0"
                style={{ backgroundColor: color || `${accentColorValue}15`, color: color || accentColorValue }}
            >
                <Icon size={20} />
            </div>
            <div className="space-y-1">
                <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{label}</p>
                <div className="text-zinc-900 dark:text-zinc-100 font-medium break-words">
                    {value || <span className="text-zinc-400 italic font-normal text-sm">Not provided</span>}
                </div>
            </div>
        </div>
    );

    const statusColor = getStatusColor(document.status);

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-200 dark:border-zinc-800">
                <div className="space-y-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors group"
                    >
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="text-sm font-medium">Back to Records</span>
                    </button>
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                            {document.control_no}
                        </h1>
                        <p className="text-zinc-500 dark:text-zinc-400 font-medium">
                            Document Detail View
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => {
                            import("sonner").then(({ toast }) => {
                                toast.info(`Preparing print for Document: ${document.control_no}`);
                                // window.print();
                            });
                        }}
                        className="px-4 py-2 rounded-xl text-sm font-bold bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all flex items-center gap-2 group/print"
                    >
                        <Printer size={18} className="group-hover/print:scale-110 transition-transform" />
                        <span>Print</span>
                    </button>
                    <div className={`px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wide border shadow-sm ${statusColor}`}>
                        {document.status}
                    </div>
                    {document.amount_approved > 0 && (
                        <div className="px-4 py-2 rounded-xl text-sm font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 shadow-sm">
                            ₱{Number(document.amount_approved).toLocaleString()}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Particulars Card */}
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
                        <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                            <div
                                className="p-2 rounded-lg"
                                style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                            >
                                <ClipboardList size={20} />
                            </div>
                            <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Particulars</h3>
                        </div>
                        <div className="p-8">
                            <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed text-lg whitespace-pre-wrap">
                                {document.particulars || "No particulars provided for this document."}
                            </p>
                        </div>
                    </div>

                    {/* Action Taken Card */}
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
                        <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                            <div
                                className="p-2 rounded-lg"
                                style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                            >
                                <CheckCircle2 size={20} />
                            </div>
                            <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Action Taken</h3>
                        </div>
                        <div className="p-8">
                            <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed text-lg whitespace-pre-wrap underline decoration-zinc-200 dark:decoration-zinc-800 decoration-2 underline-offset-4">
                                {document.action_taken || "No action recorded yet."}
                            </p>
                        </div>
                    </div>

                    {/* Requisitioner Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <DetailItem icon={User} label="Name / Requisitioner" value={document.name || document.requisitioner} />
                        <DetailItem icon={Phone} label="Contact" value={document.contact} />
                        <DetailItem icon={Building2} label="Barangay" value={document.organization_barangay} />
                        <DetailItem icon={MapPin} label="Municipal / Address" value={document.municipality_address} />
                        <DetailItem icon={Compass} label="Province" value={document.province || "Tarlac"} />
                        <DetailItem icon={MapPin} label="District" value={document.district} />
                    </div>

                    {/* Image Gallery */}
                    {document.images && document.images.length > 0 && (
                        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
                            <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                                <div
                                    className="p-2 rounded-lg"
                                    style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                                >
                                    <Image size={20} />
                                </div>
                                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Document Images</h3>
                            </div>
                            <div className="p-8">
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {document.images.map((img: any) => (
                                        <div
                                            key={img.id}
                                            className="group relative aspect-square rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 cursor-pointer"
                                            onClick={() => setSelectedImage(`${process.env.NEXT_PUBLIC_STORAGE_URL || 'http://localhost:8000/storage'}/${img.file_path}`)}
                                        >
                                            <img
                                                src={`${process.env.NEXT_PUBLIC_STORAGE_URL || 'http://localhost:8000/storage'}/${img.file_path}`}
                                                alt="Document"
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <Maximize2 className="text-white" size={24} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 shadow-sm space-y-6">
                        <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                            Document Info
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between py-2">
                                <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                                    <Calendar size={18} />
                                    <span className="text-sm font-medium">Date Received</span>
                                </div>
                                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                    {document.date ? new Date(document.date).toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' }) : '-'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between py-2">
                                <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                                    <Send size={18} />
                                    <span className="text-sm font-medium">Assigned To</span>
                                </div>
                                <span
                                    className="text-sm font-bold px-3 py-1 rounded-lg"
                                    style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                                >
                                    {document.category || "General"}
                                </span>
                            </div>

                            <div className="flex items-center justify-between py-2">
                                <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                                    <FileText size={18} />
                                    <span className="text-sm font-medium">Request Type</span>
                                </div>
                                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                    {document.type || "N/A"}
                                </span>
                            </div>

                            <div className="flex items-center justify-between py-2">
                                <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                                    <Compass size={18} />
                                    <span className="text-sm font-medium">District</span>
                                </div>
                                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                    {document.district || "N/A"}
                                </span>
                            </div>

                            <div className="flex items-center justify-between py-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                                <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                                    <UserCheck size={18} />
                                    <span className="text-sm font-medium">Encoded By</span>
                                </div>
                                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                    {document.user?.name || "System"}
                                </span>
                            </div>

                            <div className="flex items-center justify-between py-2">
                                <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
                                    <Clock size={18} />
                                    <span className="text-sm font-medium">Encoded At</span>
                                </div>
                                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                    {new Date(document.created_at).toLocaleString("en-US", {
                                        month: 'short',
                                        day: 'numeric',
                                        hour: 'numeric',
                                        minute: '2-digit'
                                    })}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Remarks / Chat Section */}
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex flex-col shadow-sm overflow-hidden h-[500px]">
                        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
                            <div className="flex items-center gap-2">
                                <Send size={18} className="text-zinc-500" />
                                <h3 className="font-bold text-zinc-900 dark:text-zinc-50">Remarks History</h3>
                            </div>
                            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
                                {document.remarks_history?.length || 0} Comments
                            </span>
                        </div>

                        {/* Chat Messages Area */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col">
                            <div className="space-y-6">
                                {document.remarks_history && document.remarks_history.length > 0 ? (
                                    document.remarks_history.map((remark: any) => {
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
                                onSubmit={async (e) => {
                                    e.preventDefault();
                                    const form = e.target as HTMLFormElement;
                                    const input = form.elements.namedItem('new_remark') as HTMLInputElement;
                                    const remark = input.value;
                                    if (!remark.trim()) return;

                                    try {
                                        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/my-department/records/${document.id}`, {
                                            method: 'PUT',
                                            headers: {
                                                'Content-Type': 'application/json',
                                                'Accept': 'application/json',
                                            },
                                            credentials: 'include',
                                            body: JSON.stringify({ new_remark: remark }),
                                        });

                                        if (!response.ok) throw new Error("Failed to post remark");

                                        const data = await response.json();
                                        setDocument(data.record);
                                        input.value = '';
                                        toast.success("Remark added");
                                    } catch (err: any) {
                                        toast.error(err.message || "Failed to add remark");
                                    }
                                }}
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
                </div>
            </div>
            {/* Image Modal / Lightbox */}
            {selectedImage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 animate-in fade-in duration-300">
                    <button
                        onClick={() => setSelectedImage(null)}
                        className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                        <X size={24} />
                    </button>
                    <div className="relative max-w-5xl w-full max-h-[90vh] flex items-center justify-center">
                        <img
                            src={selectedImage}
                            alt="Document Preview"
                            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
