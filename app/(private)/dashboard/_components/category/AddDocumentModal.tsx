"use client";

import { useState, useEffect } from "react";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { assignableCategories } from "../../(incoming)/data"; // Adjust path or move data
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { DocumentSchema } from "@/lib/schemas";

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialCategory?: string;
  editData?: any; // If provided, we are in edit mode
  userDepartment?: string;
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

const DISTRICTS = ["District 1", "District 2", "District 3"];
const REQUEST_TYPES = ["School", "Infra", "Construction materials"];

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

  const isReceiving = userDepartment.toLowerCase() === 'receiving';
  const isBarangayAffairs = userDepartment.toLowerCase() === 'barangay affairs';

  // Initialize department based on category name if they are conceptually the same
  const initialDept = initialCategory && DEPARTMENTS.includes(initialCategory)
    ? initialCategory
    : "Receiving";

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof DocumentSchema>>({
    resolver: zodResolver(DocumentSchema),
    defaultValues: {
      control_no: "",
      date: new Date().toISOString().split("T")[0],
      particulars: "",
      department: initialDept,
      category: initialCategory || (assignableCategories[0]?.name || ""),
      organization_barangay: "",
      municipality_address: "",
      name: "",
      contact: "",
      action_taken: "",
      amount_approved: "",
      status: "pending",
      type: "",
      district: "",
      requisitioner: "",
      remarks: "",
      new_remark: "",
      province: "Tarlac",
      images: [],
    }
  });

  const watchedCategory = watch("category");
  const watchedImages = watch("images");

  // Reset form when modal opens or initialCategory changes
  useEffect(() => {
    if (isOpen) {
      if (editData) {
        reset({
          control_no: editData.control_no || editData.code || "",
          date: editData.date ? new Date(editData.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
          particulars: editData.particulars || "",
          department: editData.department || initialDept,
          category: editData.category || initialCategory || (assignableCategories[0]?.name || ""),
          organization_barangay: editData.organization_barangay || editData.barangay || "",
          municipality_address: editData.municipality_address || editData.municipality || "",
          name: editData.name || editData.requitioner || "",
          contact: editData.contact || editData.contactNumber || "",
          action_taken: editData.action_taken || "",
          amount_approved: editData.amount_approved !== undefined ? String(editData.amount_approved) : "",
          status: editData.status || "pending",
          type: editData.type || "",
          district: editData.district || "",
          requisitioner: editData.requisitioner || editData.name || "",
          remarks: editData.remarks || "",
          new_remark: "",
          province: editData.province || "Tarlac",
          images: [],
        });
      } else {
        reset({
          control_no: "",
          date: new Date().toISOString().split("T")[0],
          particulars: "",
          department: initialDept,
          category: initialCategory || (assignableCategories[0]?.name || ""),
          organization_barangay: "",
          municipality_address: "",
          name: "",
          contact: "",
          action_taken: "",
          amount_approved: "",
          status: "pending",
          type: "",
          district: "",
          requisitioner: "",
          remarks: "",
          new_remark: "",
          province: "Tarlac",
          images: [],
        });
      }
    }
  }, [isOpen, initialCategory, initialDept, editData, reset]);

  useEffect(() => {
    if (!isOpen) {
      setIsSuccess(false);
    }
  }, [isOpen]);

  // Effect to update department when category changes
  useEffect(() => {
    const value = watchedCategory;
    if (value) {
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
        setValue("department", matchingDept);
      }
    }
  }, [watchedCategory, setValue]);


  if (!isOpen) return null;

  const onFormSubmit = async (data: z.infer<typeof DocumentSchema>) => {
    try {
      const url = editData
        ? `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/my-department/records/${editData.id}`
        : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/receiving-records`;

      const formDataToSend = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'images') {
          if (Array.isArray(value)) {
            (value as File[]).forEach((file) => {
              formDataToSend.append('images[]', file);
            });
          }
        } else if (key === 'amount_approved') {
          formDataToSend.append(key, value ? String(parseFloat(value as string)) : '');
        } else if (value !== undefined && value !== null) {
          formDataToSend.append(key, String(value));
        }
      });

      // Laravel PUT request with multipart/form-data fix
      if (editData) {
        formDataToSend.append('_method', 'PUT');
      }

      const response = await fetch(url, {
        method: "POST", // Use POST even for updates to allow FormData/Files
        headers: {
          "Accept": "application/json",
        },
        credentials: "include",
        body: formDataToSend,
      });

      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Session expired or invalid. Please log in again.");
        }
        if (response.status === 403) {
          throw new Error(responseData.error || "You do not have permission to perform this action.");
        }
        if (response.status === 422 && responseData.errors) {
          const errorMessages = Object.values(responseData.errors).flat().join(". ");
          throw new Error(errorMessages || "Validation failed");
        }
        throw new Error(responseData.message || responseData.error || `Failed to ${editData ? 'update' : 'create'} document`);
      }

      toast.success(`Document ${editData ? 'updated' : 'created'} successfully`);
      setIsSuccess(true);
      onSuccess();
    } catch (error: any) {
      console.error("Error creating document:", error);
      toast.error(error.message || "An unexpected error occurred");
    }
  };

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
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
              {isSuccess ? "Success!" : (editData ? "Edit Document" : "Add New Document")}
            </h2>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            >
              <svg className="w-5 h-5 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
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
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Document Processed!</h3>
                <p className="text-zinc-600 dark:text-zinc-400">Action successfully recorded.</p>
              </div>
              <button
                onClick={handleClose}
                className="px-8 py-3 rounded-xl text-white font-medium transition-all hover:shadow-lg"
                style={{ backgroundColor: accentColorValue }}
              >
                Continue
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onFormSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {isReceiving && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Date *</label>
                      <input type="date" {...register("date")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-medium" />
                      {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Control No *</label>
                      <input type="text" {...register("control_no")} placeholder="REC-2024-001" className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-medium" />
                      {errors.control_no && <p className="text-xs text-red-500 mt-1">{errors.control_no.message}</p>}
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Barangay</label>
                  <input type="text" {...register("organization_barangay")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-medium" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Municipal</label>
                  <input type="text" {...register("municipality_address")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-medium" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Province</label>
                  <input type="text" {...register("province")} readOnly className="w-full px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 cursor-not-allowed font-medium" />
                </div>

                {isBarangayAffairs && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">District *</label>
                      <select {...register("district")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-semibold">
                        <option value="">Select District</option>
                        {DISTRICTS.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      {errors.district && <p className="text-xs text-red-500 mt-1">{errors.district.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Request Type *</label>
                      <select {...register("type")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-semibold">
                        <option value="">Select Type</option>
                        {REQUEST_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      {errors.type && <p className="text-xs text-red-500 mt-1">{errors.type.message}</p>}
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Name</label>
                  <input type="text" {...register("name")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-medium" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Contact</label>
                  <input type="text" {...register("contact")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-medium" />
                </div>

                {isReceiving && (
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Action Taken</label>
                    <input type="text" {...register("action_taken")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all" />
                  </div>
                )}
                {isReceiving && (
                  <>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Assign To *</label>
                      <select {...register("category")} className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-semibold" style={{ color: accentColorValue }}>
                        {assignableCategories.map((cat) => (
                          <option key={cat.id} value={cat.name}>{cat.name}</option>
                        ))}
                      </select>
                      {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category.message}</p>}
                    </div>

                    {editData && (
                      <>
                        {/* View Only Status & Amount for Receiving when Editing */}
                        <div>
                          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                            Review Status (Read Only)
                          </label>
                          <div className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300 font-bold uppercase text-xs flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${watch('status') === 'approved' ? 'bg-green-500' : watch('status') === 'disapproved' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                            {watch('status')}
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">
                            Approved Amount (Read Only)
                          </label>
                          <div className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300 font-bold">
                            {watch('amount_approved') ? `₱${parseFloat(watch('amount_approved')!).toLocaleString()}` : '-'}
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}

                {/* Assigned Departments (Not Receiving) should see Status and Approved Amount in Edit Mode */}
                {!isReceiving && editData && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">Review Action *</label>
                      <select {...register("status")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all capitalize font-black">
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 font-bold uppercase tracking-wider text-[11px]">Approved Amount</label>
                      <input type="number" {...register("amount_approved")} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all font-black" />
                    </div>
                  </>
                )}

                {(!isBarangayAffairs && !isReceiving) && (
                  <div className="md:col-span-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Particulars</label>
                    <textarea {...register("particulars")} rows={3} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all resize-none italic" />
                  </div>
                )}
                {isReceiving && !editData && (
                  <div className="md:col-span-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Initial Remarks</label>
                    <textarea
                      {...register("remarks")}
                      rows={3}
                      placeholder="Add any initial notes or details here..."
                      className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all resize-none"
                    />
                  </div>
                )}
                <div className="md:col-span-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Upload Documents (Images)</label>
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
              </div>

              {isReceiving && editData && (
                <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">History</h3>
                  <div className="space-y-3 max-h-48 overflow-y-auto px-1">
                    {(editData.remarksHistory || []).map((remark: any) => (
                      <div key={remark.id} className="bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-xl border border-zinc-100">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold">{remark.user?.name || 'User'}</span>
                          <span className="text-[10px] text-zinc-500">{new Date(remark.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{remark.remark}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Add New Remark</label>
                    <textarea {...register("new_remark")} rows={2} className="w-full px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
                  </div>
                </div>
              )}

              <div className="pt-6 border-t border-zinc-200 flex items-center gap-3 bg-white dark:bg-zinc-900 sticky bottom-0">
                <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-zinc-900 font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-[2] px-4 py-2.5 rounded-xl text-white font-medium shadow-lg disabled:opacity-50" style={{ backgroundColor: accentColorValue }}>
                  {isSubmitting ? "Processing..." : (editData ? "Update" : "Create")}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
