import { LucideIcon, User, Phone, Building2, MapPin, Compass, FileText } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface DetailItemProps {
    icon: LucideIcon;
    label: string;
    value: string | React.ReactNode;
    fullWidth?: boolean;
}

const DetailItem = ({ icon: Icon, label, value, fullWidth }: DetailItemProps) => {
    return (
        <div className={`flex flex-col gap-2 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm ${fullWidth ? 'col-span-1 sm:col-span-2 md:col-span-3' : ''}`}>
            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Icon size={16} />
                <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
            </div>
            <div className="text-zinc-900 dark:text-zinc-100 font-medium break-words pl-6">
                {value || <span className="text-zinc-400 italic font-normal text-sm">Not provided</span>}
            </div>
        </div>
    );
};

interface DocumentDetailsGridProps {
    document: any;
}

export function DocumentDetailsGrid({ document }: DocumentDetailsGridProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <DetailItem icon={User} label="Name / Requisitioner" value={document.name || document.requisitioner} fullWidth />

            <DetailItem icon={Phone} label="Contact" value={document.contact} />
            <DetailItem icon={Building2} label="Barangay" value={document.organization_barangay} />
            <DetailItem icon={MapPin} label="Municipality" value={document.municipality_address} />

            <DetailItem icon={Compass} label="Province" value={document.province || "Tarlac"} />
            <DetailItem icon={MapPin} label="District" value={document.district} />
            <DetailItem icon={FileText} label="Type" value={document.type} />
        </div>
    );
}
