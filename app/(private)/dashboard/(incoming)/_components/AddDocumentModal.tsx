"use client";

import { useState, useEffect } from "react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { incomingCategories } from "../data";
import { toast } from "sonner";

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialCategory?: string;
}

const DEPARTMENTS = [
  "Receiving",
  "Governor's Office",
  "Social Service",
  "Barangay Affairs",
  "Accounting",
  "HR",
  "General Services",
  "Financial Assistance",
  "Use Of Facilities",
  "Appointment Meeting",
  "Use of Vehicle Ambulance",
  "Other Request"
];

const STATUSES = [
  "pending",
  "on process",
  "served",
  "for releasing",
  "approved",
  "disapproved",
];

export function AddDocumentModal({
  isOpen,
  onClose,
  onSuccess,
  initialCategory,
}: AddDocumentModalProps) {
  const { accentColorValue } = useAccentColor();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Initialize department based on category name if they are conceptually the same
  const initialDept = initialCategory && DEPARTMENTS.includes(initialCategory)
    ? initialCategory
    : "Receiving";

  const [formData, setFormData] = useState({
    control_no: "",
    date: new Date().toISOString().split("T")[0],
    particulars: "",
    department: initialDept,
    category: initialCategory || (incomingCategories[0]?.name || ""),
    organization_barangay: "",
    municipality_address: "",
    name: "",
    contact: "",
    action_taken: "",
    amount_approved: "",
    status: "pending",
    type: "",
    requisitioner: "",
    remarks: "",
  });

  // Reset form when modal opens or initialCategory changes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        control_no: "",
        date: new Date().toISOString().split("T")[0],
        particulars: "",
        department: initialDept,
        category: initialCategory || (incomingCategories[0]?.name || ""),
        organization_barangay: "",
        municipality_address: "",
        name: "",
        contact: "",
        action_taken: "",
        amount_approved: "",
        status: "pending",
        type: "",
        requisitioner: "",
        remarks: "",
      });
    }
  }, [isOpen, initialCategory, initialDept]);

  useEffect(() => {
    if (!isOpen) {
      setIsSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/receiving-records`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            ...formData,
            amount_approved: formData.amount_approved ? parseFloat(formData.amount_approved) : null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Session expired or invalid. Please log in again.");
        }
        if (response.status === 403) {
          throw new Error(data.error || "You do not have permission to add documents (Receiving department only).");
        }

        // Handle Laravel validation errors (422)
        if (response.status === 422 && data.errors) {
          const errorMessages = Object.values(data.errors).flat().join(". ");
          throw new Error(errorMessages || "Validation failed");
        }

        throw new Error(data.message || data.error || "Failed to create document");
      }

      toast.success("Document created successfully");
      setIsSuccess(true);
      onSuccess();
      // Don't close immediately anymore, let user see the success screen
      // onClose();
    } catch (error: any) {
      console.error("Error creating document:", error);
      toast.error(error.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };


  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const newData = { ...prev, [name]: value };

      // Sync Department when Category changes, if they match
      if (name === "category") {
        const matchingDept = DEPARTMENTS.find(d =>
          d.toLowerCase().replace(/\s/g, '') === value.toLowerCase().replace(/\s/g, '') ||
          (value === "Financial Assistance" && d === "Financial Assistance") ||
          (value === "Barangay Affairs" && d === "Barangay Affairs") ||
          (value === "Use of Facilities" && d === "Use Of Facilities") ||
          (value === "Use of Vehicle and Ambulance" && d === "Use of Vehicle Ambulance") ||
          (value === "Appointment/Meeting" && d === "Appointment Meeting") ||
          (value === "Other Request" && d === "Other Request")
        );

        if (matchingDept) {
          newData.department = matchingDept;
        }
      }

      return newData;
    });
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="fixed inset-0 flex items-center justify-center z-[70] p-4 pointer-events-none">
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
              {isSuccess ? "Success!" : "Add New Document"}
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
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Date *
                  </label>
                  <input
                    type="date"
                    name="date"
                    required
                    value={formData.date}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-medium"
                  />
                </div>

                {/* Control No */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Control No *
                  </label>
                  <input
                    type="text"
                    name="control_no"
                    required
                    value={formData.control_no}
                    onChange={handleChange}
                    placeholder="e.g., REC-2024-001"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-medium"
                  />
                </div>

                {/* Particulars */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Particulars
                  </label>
                  <textarea
                    name="particulars"
                    value={formData.particulars}
                    onChange={handleChange}
                    placeholder="Detailed description of the document/request"
                    rows={2}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all resize-none"
                  />
                </div>

                {/* Barangay */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Barangay
                  </label>
                  <input
                    type="text"
                    name="organization_barangay"
                    value={formData.organization_barangay}
                    onChange={handleChange}
                    placeholder="e.g., Barangay 01"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                  />
                </div>

                {/* Municipal */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Municipal
                  </label>
                  <input
                    type="text"
                    name="municipality_address"
                    value={formData.municipality_address}
                    onChange={handleChange}
                    placeholder="e.g., Municipality Name"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                  />
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full name"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                  />
                </div>

                {/* Contact */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Contact
                  </label>
                  <input
                    type="text"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    placeholder="09xx-xxx-xxxx"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                  />
                </div>

                {/* Action Taken */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Action Taken
                  </label>
                  <input
                    type="text"
                    name="action_taken"
                    value={formData.action_taken}
                    onChange={handleChange}
                    placeholder="Steps taken / current status of action"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                  />
                </div>

                {/* Assign To */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Assign To *
                  </label>
                  <select
                    name="category"
                    required
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all font-semibold"
                    style={{ color: accentColorValue }}
                  >
                    {incomingCategories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Status *
                  </label>
                  <select
                    name="status"
                    required
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all capitalize"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Approved Amount */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Approved Amount
                  </label>
                  <input
                    type="number"
                    name="amount_approved"
                    value={formData.amount_approved}
                    onChange={handleChange}
                    placeholder="0.00"
                    className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                  />
                </div>
              </div>

              {/* Advanced Fields (Hidden or Optional) */}
              <details className="mt-4">
                <summary className="text-xs text-zinc-500 cursor-pointer hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors py-2">
                  Show advanced fields (Type, Remarks)
                </summary>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Type
                    </label>
                    <input
                      type="text"
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      placeholder="e.g., Letter, Request"
                      className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Remarks
                    </label>
                    <input
                      type="text"
                      name="remarks"
                      value={formData.remarks}
                      onChange={handleChange}
                      placeholder="Any additional notes"
                      className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                    />
                  </div>
                </div>
              </details>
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
                    "Create Document"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
