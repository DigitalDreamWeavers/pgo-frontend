import { Printer, Edit, Share2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActionToolbarProps {
    onPrint: () => void;
    onEdit: () => void;
    onShare?: () => void;
    onDelete?: () => void;
    canEdit?: boolean;
    canDelete?: boolean;
}

export function ActionToolbar({
    onPrint,
    onEdit,
    onShare,
    onDelete,
    canEdit = true,
    canDelete = false
}: ActionToolbarProps) {
    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={onPrint}
                className="gap-2 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
                <Printer size={16} />
                <span className="hidden sm:inline">Print</span>
            </Button>

            <Button
                variant="outline"
                size="sm"
                onClick={onShare}
                className="gap-2 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
                <Share2 size={16} />
                <span className="hidden sm:inline">Share</span>
            </Button>

            {canEdit && (
                <Button
                    variant="default"
                    size="sm"
                    onClick={onEdit}
                    className="gap-2 bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200"
                >
                    <Edit size={16} />
                    <span className="hidden sm:inline">Edit</span>
                </Button>
            )}

            {canDelete && onDelete && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDelete}
                    className="gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-700 dark:hover:text-red-300"
                >
                    <Trash2 size={16} />
                    <span className="sr-only">Delete</span>
                </Button>
            )}
        </div>
    );
}
