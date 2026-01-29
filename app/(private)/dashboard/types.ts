
export interface ColumnDef {
    key: string;
    label: string;
    render?: (item: any) => React.ReactNode;
}

export interface Document {
    id: string | number;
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
    district?: string;
    type?: string;
    remarksHistory?: Remark[];
    [key: string]: any; // Allow any additional dynamic fields
}

export interface Remark {
    id: number;
    receiving_record_id: number;
    user_id: number;
    remark: string;
    created_at: string;
    updated_at: string;
    user?: {
        id: number;
        name: string;
        department: string;
        email: string;
    };
}

export interface DocumentFilters {
    status: string[];
    priority: string[];
    dateFrom: string;
    dateTo: string;
    municipality?: string;
    barangay?: string;
}
