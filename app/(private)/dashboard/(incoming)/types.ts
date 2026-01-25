export interface Document {
  id: string;
  documentNumber?: string;
  title?: string;
  requester?: string;
  dateSubmitted?: string;
  dateSubmittedRaw?: Date;
  status?: "pending" | "in-progress" | "completed" | "rejected" | "served" | "on process" | "for releasing" | "approved" | "disapproved";
  priority?: "low" | "medium" | "high";
  // Dynamic fields for different categories
  no?: number;
  code?: string;
  dateReceived?: string;
  municipality?: string;
  barangay?: string;
  organizations?: string;
  particulars?: string;
  requitioner?: string;
  contactNumber?: string;
  action_taken?: string;
  amount_approved?: number;
  approvedAmount?: number;
  dateServedProcess?: string;
  category?: string;
  department?: string;
  [key: string]: any; // Allow any additional dynamic fields
}

export interface DocumentFilters {
  status: string[];
  priority: string[];
  dateFrom: string;
  dateTo: string;
}
