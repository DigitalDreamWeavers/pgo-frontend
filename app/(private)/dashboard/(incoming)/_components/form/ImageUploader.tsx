import { UseFormReturn } from "react-hook-form";
import { DocumentFormData } from "@/lib/schemas";

interface ImageUploaderProps {
    form: UseFormReturn<DocumentFormData>;
}

export function ImageUploader({ form }: ImageUploaderProps) {
    const { watch, setValue } = form;
    const watchedImages = watch("images");

    return (
        <div className="md:col-span-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Upload Documents (Images)
            </label>
            <div className="flex flex-col gap-3">
                <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                        const files = e.target.files;
                        if (files) {
                            const currentImages = (watchedImages || []) as File[];
                            setValue("images", [...currentImages, ...Array.from(files)]);
                        }
                        e.target.value = ""; // Reset input
                    }}
                    className="block w-full text-sm text-zinc-500 dark:text-zinc-400
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-xl file:border-0
                        file:text-sm file:font-semibold
                        file:bg-zinc-100 file:text-zinc-700
                        dark:file:bg-zinc-800 dark:file:text-zinc-300
                        hover:file:bg-zinc-200 dark:hover:file:bg-zinc-700
                        cursor-pointer transition-all"
                />
                {Array.isArray(watchedImages) && watchedImages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {watchedImages.map((file: File, idx: number) => (
                            <div key={idx} className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-2">
                                <span className="truncate max-w-[150px]">{file.name}</span>
                                <button
                                    type="button"
                                    onClick={() => setValue("images", (watchedImages as File[]).filter((_, i) => i !== idx))}
                                    className="text-red-500 hover:text-red-600"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
