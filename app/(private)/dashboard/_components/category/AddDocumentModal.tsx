"use client";

import { useState, useEffect } from "react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";
import { DocumentForm } from "./form-fields/DocumentForm";

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialCategory?: string;
  editData?: any;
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
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      // Small delay to reset success state after modal closes
      const timer = setTimeout(() => setIsSuccess(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleFormSuccess = () => {
    setIsSuccess(true);
    onSuccess();
  };

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-md transition-all"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 flex items-center justify-center z-[70] p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
              className="bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl pointer-events-auto flex flex-col relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl z-30">
                <div className="space-y-0.5">
                  <h2
                    className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-tighter"
                    style={{ fontFamily: "var(--font-cinzel), serif" }}
                  >
                    {isSuccess ? "Process Complete" : (editData ? "Refine Document" : "New Record")}
                  </h2>
                  <p className="text-xs text-zinc-500 font-medium tracking-widest uppercase">
                    {isSuccess ? "Action Recorded" : (editData ? "Update existing data" : "Fill in the details below")}
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-3 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all group active:scale-90"
                >
                  <X className="w-5 h-5 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
                </button>
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <AnimatePresence mode="wait">
                  {isSuccess ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="p-12 flex flex-col items-center justify-center text-center space-y-8"
                    >
                      <div className="relative">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", delay: 0.2 }}
                          className="w-24 h-24 rounded-full flex items-center justify-center relative z-10"
                          style={{ backgroundColor: `${accentColorValue}20`, color: accentColorValue }}
                        >
                          <CheckCircle2 className="w-12 h-12" />
                        </motion.div>
                        <motion.div
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="absolute inset-0 rounded-full"
                          style={{ backgroundColor: accentColorValue }}
                        />
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Excellent!</h3>
                        <p className="text-zinc-600 dark:text-zinc-400 text-lg">
                          The document has been successfully <span className="font-semibold text-zinc-900 dark:text-zinc-100">{editData ? 'updated' : 'processed'}</span>.
                        </p>
                      </div>

                      <button
                        onClick={handleClose}
                        className="px-10 py-4 rounded-2xl text-white font-bold text-lg transition-all hover:shadow-2xl hover:scale-105 active:scale-95"
                        style={{ backgroundColor: accentColorValue }}
                      >
                        Great, Thank You
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-8"
                    >
                      <DocumentForm
                        editData={editData}
                        initialCategory={initialCategory}
                        userDepartment={userDepartment}
                        onSuccess={handleFormSuccess}
                        onCancel={handleClose}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
