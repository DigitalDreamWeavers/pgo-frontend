import { LucideIcon } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface DocumentInfoCardProps {
    title: string;
    icon: LucideIcon;
    content: string;
    placeholder?: string;
    isHighlighted?: boolean;
}

export function DocumentInfoCard({ title, icon: Icon, content, placeholder, isHighlighted }: DocumentInfoCardProps) {
    const { accentColorValue } = useAccentColor();

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
            <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                <div
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                >
                    <Icon size={20} />
                </div>
                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">{title}</h3>
            </div>
            <div className="p-8">
                <p className={`text-zinc-700 dark:text-zinc-300 leading-relaxed text-lg whitespace-pre-wrap ${isHighlighted ? 'underline decoration-zinc-200 dark:decoration-zinc-800 decoration-2 underline-offset-4' : ''}`}>
                    {content || placeholder || `No ${title.toLowerCase()} provided.`}
                </p>
            </div>
        </div>
    );
}
