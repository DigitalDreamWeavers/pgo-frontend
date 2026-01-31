import { X } from "lucide-react";

interface ImageLightboxProps {
    imageUrl: string | null;
    onClose: () => void;
}

export function ImageLightbox({ imageUrl, onClose }: ImageLightboxProps) {
    if (!imageUrl) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 animate-in fade-in duration-300">
            <button
                onClick={onClose}
                className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
                <X size={24} />
            </button>
            <div className="relative max-w-5xl w-full max-h-[90vh] flex items-center justify-center">
                <img
                    src={imageUrl}
                    alt="Document Preview"
                    className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                />
            </div>
        </div>
    );
}
