"use client";

import { useFormContext } from "react-hook-form";
import { X, Upload, File as FileIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function FileUploadField() {
    const { watch, setValue } = useFormContext();
    const watchedImages = watch("images") || [];

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            const currentImages = Array.isArray(watchedImages) ? watchedImages : [];
            setValue("images", [...currentImages, ...Array.from(files)], { shouldValidate: true });
        }
        e.target.value = ""; // Reset input to allow re-uploading same file
    };

    const removeFile = (index: number) => {
        const newImages = watchedImages.filter((_: any, i: number) => i !== index);
        setValue("images", newImages, { shouldValidate: true });
    };

    return (
        <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Upload Documents (Images)
            </label>

            <div className="relative group">
                <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={cn(
                    "flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl transition-all",
                    "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/30",
                    "group-hover:border-zinc-400 dark:group-hover:border-zinc-600 group-hover:bg-zinc-100 dark:group-hover:bg-zinc-800/50"
                )}>
                    <Upload className="w-8 h-8 text-zinc-400 mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                        Click or drag to upload images
                    </p>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                        PNG, JPG, JPEG up to 10MB
                    </p>
                </div>
            </div>

            {watchedImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                    {watchedImages.map((file: File, idx: number) => (
                        <div
                            key={`${file.name}-${idx}`}
                            className="relative group p-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center gap-2"
                        >
                            <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                                <FileIcon className="w-4 h-4 text-zinc-500" />
                            </div>
                            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 truncate max-w-[100px]">
                                {file.name}
                            </span>
                            <button
                                type="button"
                                onClick={() => removeFile(idx)}
                                className="ml-auto p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                                title="Remove file"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
