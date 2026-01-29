import { z } from "zod";
import { ROLES } from "./constants";

// Helper to extract values from readonly arrays for z.enum
// We need to cast to [string, ...string[]] because z.enum requires at least one element
const roleValues = ROLES.map(r => r.value) as [string, ...string[]];


// --- Auth Schemas ---

export const SignUpSchema = z.object({
    first_name: z.string().min(1, "First Name is required"),
    last_name: z.string().min(1, "Last Name is required"),
    email: z.string().email("Invalid email address"),
    role: z.string().min(1, "Role is required"), // Using string to be flexible or use z.enum if we unify lists
    department: z.string().min(1, "Department is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    password_confirmation: z.string().min(8, "Password confirmation must be at least 8 characters"),
}).refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
});

export const SignInSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

// --- User Management Schemas ---

export const UserSchema = z.object({
    first_name: z.string().min(1, "First Name is required"),
    middle_name: z.string().optional(),
    last_name: z.string().min(1, "Last Name is required"),
    email: z.string().email("Invalid email address"),
    role: z.enum(roleValues).or(z.string().min(1, "Effective Role is required")),
    // Fallback to string if constants are not perfectly aligned yet
    department: z.string().min(1, "Department is required"),
    // Password is optional for edits (handled in the form logic by not sending if empty, but for validation we might make it optional here and refine)
    password: z.string().min(8, "Password must be at least 8 characters").optional().or(z.literal("")),
    position: z.string().optional(),
});

// --- Document Schemas ---

// We define a flexible schema because the fields change based on Department
export const DocumentSchema = z.object({
    control_no: z.string().optional(), // Required for Receiving
    date: z.string().optional(), // Required for Receiving
    particulars: z.string().optional(),
    department: z.string().min(1, "Department is required"),
    category: z.string().min(1, "Category is required"),
    organization_barangay: z.string().optional(),
    municipality_address: z.string().optional(),
    name: z.string().optional(),
    contact: z.string().optional(),
    action_taken: z.string().optional(),
    amount_approved: z.string().optional(), // Validated as number string
    status: z.string().optional(),
    type: z.string().optional(), // For Barangay Affairs
    district: z.string().optional(), // For Barangay Affairs
    requisitioner: z.string().optional(),
    remarks: z.string().optional(),
    province: z.string().optional(),
    // Images handled separately or as any for now since File list is browser specific
    images: z.any().optional(),
    new_remark: z.string().optional(),
});


export type DocumentFormData = z.infer<typeof DocumentSchema>;

export interface RemarkHistoryItem {
    id: number;
    remark: string;
    created_at: string;
    user: {
        name: string;
        department: string;
    };
}

export interface DocumentRecord extends Partial<DocumentFormData> {
    id: string;
    code?: string;
    barangay?: string;
    municipality?: string;
    requitioner?: string;
    contactNumber?: string;
    remarksHistory?: RemarkHistoryItem[];
    [key: string]: unknown; // Allow loose typing for now to match backend flexibility, but specialized enough for UI
}

export const SmsSchema = z.object({
    contact_number: z.string().min(11, "Contact number must be at least 11 digits").max(13, "Contact number is too long"),
    recipient_name: z.string().min(1, "Recipient name is required"),
    message: z.string().min(1, "Message is required"),
});
