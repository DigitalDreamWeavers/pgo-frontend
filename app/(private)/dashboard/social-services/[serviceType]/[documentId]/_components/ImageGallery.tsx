import { Image as ImageIcon, Maximize2 } from "lucide-react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface ImageGalleryProps {
    images: any[];
    onImageClick: (url: string) => void;
}

export function ImageGallery({ images, onImageClick }: ImageGalleryProps) {
    const { accentColorValue } = useAccentColor();

    if (!images || images.length === 0) return null;

    const storageUrl = process.env.NEXT_PUBLIC_STORAGE_URL || 'http://localhost:8000/storage';

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
            <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                <div
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: `${accentColorValue}15`, color: accentColorValue }}
                >
                    <ImageIcon size={20} />
                </div>
                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Document Images</h3>
            </div>
            <div className="p-8">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {images.map((img: any) => {
                        const path = img.file_path || img;
                        const imageUrl = path.startsWith('http')
                            ? path
                            : `${storageUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

                        return (
                            <div
                                key={img.id || path}
                                className="group relative aspect-square rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 cursor-pointer"
                                onClick={() => onImageClick(imageUrl)}
                            >
                                <img
                                    src={imageUrl}
                                    alt="Document"
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Maximize2 className="text-white" size={24} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
