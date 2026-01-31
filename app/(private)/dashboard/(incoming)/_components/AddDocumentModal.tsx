"use client";

import { useAccentColor } from "@/contexts/AccentColorContext";
import { useDocumentForm } from "@/hooks/useDocumentForm";
import { DocumentFormFields } from "./form/DocumentFormFields";
import { ReceivingFields } from "./form/ReceivingFields";
import { ReviewFields } from "./form/ReviewFields";
import { DistrictAndTypeFields, AdvancedFields } from "./form/DistrictAndTypeFields";
import { ImageUploader } from "./form/ImageUploader";
import { RemarkHistory } from "./form/RemarkHistory";
import { DocumentRecord } from "@/lib/schemas";

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialCategory?: string;
  editData?: DocumentRecord | null;
  userDepartment?: string;
}

export function AddDocumentModal({
  isOpen,
  onClose,
  onSuccess,
  initialCategory,
  editData,
  userDepartment = "",
}: AddDocumentModalProps) {
  const { accentColorValue } = useAccentColor();
  const { form, isSuccess, submit, isSubmitting } = useDocumentForm({
    isOpen,
    initialCategory,
    editData,
    onSuccess,
  });

  const isReceiving = userDepartment.toLowerCase().includes('receiving');

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-[120] backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="fixed inset-0 flex items-center justify-center z-[130] p-4 pointer-events-none">
        <div
          className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl pointer-events-auto flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
            <h2
              className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100"
              style={{ fontFamily: "var(--font-cinzel), serif" }}
            >
              {isSuccess ? "Success!" : (editData ? "Edit Document" : "Add New Document")}
            </h2>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            >
              <svg
                className="w-5 h-5 text-zinc-600 dark:text-zinc-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Form or Success State */}
          {isSuccess ? (
            <div className="flex-1 p-12 flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Document Created!</h3>
                <p className="text-zinc-600 dark:text-zinc-400">The document has been successfully recorded and routed.</p>
              </div>
              <button
                onClick={handleClose}
                className="px-8 py-3 rounded-xl text-white font-medium transition-all hover:shadow-lg focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                style={{ backgroundColor: accentColorValue }}
              >
                Continue
              </button>
            </div>
          ) : (
            <form
              onSubmit={submit}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <DocumentFormFields form={form} isReceiving={isReceiving} />

                <ReceivingFields form={form} isReceiving={isReceiving} editData={editData || null} />

                <ReviewFields form={form} isReceiving={isReceiving} editData={editData || null} />

                <DistrictAndTypeFields form={form} isReceiving={isReceiving} />

                {/* Particulars */}
                <div className="md:col-span-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Particulars *
                  </label>
                  <textarea
                    {...form.register("particulars")}
                    placeholder="Detailed description of the document/request"
                    rows={3}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all resize-none italic"
                  />
                  {form.formState.errors.particulars && <p className="text-xs text-red-500 mt-1">{form.formState.errors.particulars.message as string}</p>}
                </div>

                <ImageUploader form={form} />

              </div>

              <RemarkHistory form={form} editData={editData || null} isReceiving={isReceiving} />

              <AdvancedFields form={form} isReceiving={isReceiving} />

              {/* Footer */}
              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-3 bg-white dark:bg-zinc-900 sticky bottom-0">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] px-4 py-2.5 rounded-xl text-white font-medium transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: accentColorValue,
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Creating...</span>
                    </>
                  ) : (
                    editData ? "Update Document" : "Create Document"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div >
    </>
  );
}
